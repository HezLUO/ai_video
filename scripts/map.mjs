import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

// Adapted from tracker-snapshot (native membership, readiness, closeout)
// and tracker-decision (section-scoped duplicate detection). Read-only.
function section(body, name) {
  const matches = body.replace(/<!--[\s\S]*?-->/g, '').split(/^##[ \t]+/m)
    .slice(1).filter(part => part.split('\n')[0].trim() === name);
  if (matches.length !== 1) throw Error('Expected one ## ' + name);
  return matches[0].split('\n').slice(1).join('\n').trim();
}

function acceptance(body) {
  const part = (body || '').split(/^##[ \t]+/m).slice(1)
    .find(s => /^(Acceptance criteria|验收条件|验收标准|驗收條件|驗收標準)\s*$/i.test(s.split('\n')[0]));
  return /^[ \t]*[-*+] +\[ \][ \t]+\S/m.test(part || '');
}

export function audit({ repo, map, children }, claim, mode = 'wayfinder') {
  const spec = mode === 'spec';
  if ((spec && !claim) || (!spec && mode !== 'wayfinder')) throw Error('Invalid audit mode');
  const base = 'https://github.com/' + repo + '/issues/';
  const errors = [];
  function identity(issue) {
    if (!Number.isSafeInteger(issue.number) || issue.number < 1 ||
        issue.html_url !== base + issue.number || !['closed','open'].includes(issue.state))
      throw Error('Issue identity or state mismatch');
  }
  identity(map);
  if (claim && map.state !== 'open') errors.push('Parent closed');
  if (spec) {
    if ([map, ...children].some(issue => issue.labels.some(l => l.name.startsWith('wayfinder:'))))
      errors.push('Wayfinder labels require the Wayfinder claim check');
  } else if (!map.labels.some(l => l.name === 'wayfinder:map')) errors.push('Expected wayfinder:map');
  const ids = new Set(children.map(c => c.number));
  if (ids.size !== children.length || !ids.size || ids.has(map.number) ||
      ids.size !== map.sub_issues_summary.total) errors.push('Incomplete or duplicate native children');
  if (claim && !ids.has(claim)) errors.push('Not a native child');
  const decisions = claim ? '' : section(map.body, 'Decisions so far');
  const excluded = claim ? '' : section(map.body, 'Out of scope');
  if (!claim) {
    if (!section(map.body, 'Destination')) errors.push('Empty destination');
    if (section(map.body, 'Not yet specified')) errors.push('Unresolved fog');
    for (const link of decisions.matchAll(/\]\(([^)]+)\)/g)) {
      if (link[1].startsWith(base) && !ids.has(Number(link[1].slice(base.length).split('#')[0])))
        errors.push('Decision outside native children: ' + link[1]);
    }
  }
  for (const child of children) {
    identity(child);
    if (claim && child.number !== claim) continue;
    const fail = message => errors.push('#' + child.number + ' ' + message);
    const types = child.labels.map(l => l.name).filter(name => name.startsWith('wayfinder:'));
    if (!spec && (types.length !== 1 || !/^wayfinder:(task|research|prototype|grilling)$/.test(types[0])))
      fail('missing or ambiguous ticket type');
    for (const blocker of child.blockers) {
      identity(blocker);
      if (blocker.state !== 'closed') fail('blocked by #' + blocker.number);
    }
    if (claim) {
      if (child.state !== 'open' || child.assignees.length) fail('closed or already assigned');
      continue;
    }
    if (child.state !== 'closed') { fail('still open'); continue; }
    const links = text => [...text.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1])
      .filter(url => url.split('#')[0] === child.html_url);
    const entries = links(decisions);
    if (child.state_reason === 'not_planned' && links(excluded).length === 1 && !entries.length) continue;
    if (child.state_reason !== 'completed') fail('not completed or explicitly excluded');
    if (links(excluded).length || entries.length !== 1) fail('missing, conflicting or duplicate decision');
    if (acceptance(child.body)) fail('unchecked acceptance criteria');
    const comments = child.resolutions;
    if (comments.length !== child.comments || !comments.some(c =>
      c.body?.trim() && c.html_url === child.html_url + '#issuecomment-' + c.id &&
      (c.html_url === entries[0] || (entries[0] === child.html_url && comments.length === 1))))
      fail('missing or ambiguous resolution comment');
  }
  return errors;
}

function gh(...args) {
  return execFileSync('gh', args, { encoding: 'utf8', timeout: 30000, maxBuffer: 16e6 }).trim();
}

function load(number, claim) {
  const repo = gh('repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner');
  const root = 'repos/' + repo + '/issues/';
  const read = path => JSON.parse(gh('api', root + path));
  const list = path => JSON.parse(gh('api', '--paginate', '--slurp', root + path + '?per_page=100')).flat();
  const map = read(number);
  if (map.number !== number) throw Error('Wrong map');
  const children = list(number + '/sub_issues');
  for (const child of children) {
    if (claim && child.number !== claim) continue;
    child.blockers = list(child.number + '/dependencies/blocked_by');
    if (!claim && child.state === 'closed') child.resolutions = list(child.number + '/comments');
  }
  const comments = claim ? [] : list(number + '/comments');
  if ((!claim && comments.length !== map.comments) || read(number).updated_at !== map.updated_at)
    throw Error('Map changed during fetch. Refresh.');
  return {repo, map, children, comments};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode, parent, ticket, ...rest] = process.argv.slice(2);
    const valid = s => /^[1-9]\d*$/.test(s) && Number.isSafeInteger(Number(s));
    if (!valid(parent) || rest.length || !(mode === 'review' && ticket === undefined ||
        ['claimable', 'spec-claimable'].includes(mode) && valid(ticket))) throw Error('Usage: npm run map -- review MAP | claimable MAP CHILD | spec-claimable SPEC CHILD');
    const claim = ticket && Number(ticket);
    const snapshot = load(Number(parent), claim);
    const errors = audit(snapshot, claim, mode === 'spec-claimable' ? 'spec' : 'wayfinder');
    console.log(snapshot.map.html_url, snapshot.map.state);
    for (const child of snapshot.children) console.log('#' + child.number, child.state, child.title);
    const ticketInfo = snapshot.children.find(child => child.number === claim);
    if (ticketInfo) {
      console.log('Labels:', ticketInfo.labels.map(label => label.name).join(', '));
      console.log('Blockers:', ticketInfo.blockers.map(b => '#' + b.number + ' ' + b.state).join(', ') || 'none');
    }
    if (errors.length) throw Error(errors.join('\n'));
    if (claim) console.log('#' + claim + ' claimable');
    else {
      console.log('Structure passed. Independent evidence review required.');
      console.log('Snapshot:', createHash('sha256').update(JSON.stringify(snapshot, [
        'repo','map','children','comments','resolutions','blockers','number','state','state_reason',
        'html_url','title','body','labels','name','assignees','login','updated_at'
      ])).digest('hex'));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
