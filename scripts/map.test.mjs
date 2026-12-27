import test from 'node:test';
import assert from 'node:assert/strict';
import { audit } from './map.mjs';

function fixture() {
  const repo = 'example/video';
  const issue = (number, type) => ({
    number, html_url: 'https://github.com/' + repo + '/issues/' + number,
    labels: [{ name: 'wayfinder:' + type }], state: 'open', assignees: []
  });
  const child = issue(2, 'prototype');
  const url = child.html_url + '#issuecomment-42';
  Object.assign(child, { state: 'closed', state_reason: 'completed', blockers: [], comments: 1,
    resolutions: [{ id: 42, html_url: url, body: 'Approved' }] });
  const map = issue(1, 'map');
  map.sub_issues_summary = {total: 1};
  map.body = `## Destination
Compare workflows
## Decisions so far
- [Prototype](${url}) example
## Not yet specified
<!-- questions -->
## Out of scope
`;
  return { repo, map, children: [child] };
}

test('complete map and legacy single-comment pointer', () => {
  const data = fixture();
  assert.deepEqual(audit(data), []);
  data.map.body = data.map.body.replace('#issuecomment-42', '');
  assert.deepEqual(audit(data), []);
  data.children[0].comments++;
  assert.match(audit(data).join(), /ambiguous resolution/);
});

for (const [message, change] of [
  ['still open', (_, c) => c.state = 'open'],
  ['Unresolved fog', m => m.body = m.body.replace('<!-- questions -->', 'Reuse?')],
  ['duplicate decision', (m,c) => m.body = m.body.replace('## Not', '[Other](' + c.html_url + ')\n## Not')],
  ['ambiguous resolution', m => m.body = m.body.replace('42','43')],
  ['unchecked acceptance', (_,c) => c.body = '## 驗收標準\n- [ ] rerender'],
  ['Incomplete', m => m.sub_issues_summary.total++],
  ['outside native', m => m.body = m.body.replace('/2#','/3#')],
  ['ticket type', (_,c) => c.labels = []],
  ['blocked by', (m,c) => c.blockers = [m]],
  ['not completed', (_,c) => c.state_reason = 'not_planned']
]) test('review rejects ' + message, () => {
  const data = fixture();
  change(data.map, data.children[0]);
  assert.ok(audit(data).some(error => error.includes(message)));
});

test('only a linked, explicitly excluded ticket can be skipped', () => {
  const data = fixture();
  const child = data.children[0];
  child.state_reason = 'not_planned';
  data.map.body = data.map.body.replace(/^- .+$/m, '') + '[Later](' + child.html_url + ') outside scope';
  assert.deepEqual(audit(data), []);
});

test('claim checks native membership, assignment and dependencies', () => {
  const data = fixture();
  const child = data.children[0];
  child.state = 'open';
  assert.deepEqual(audit(data, 2), []);
  assert.match(audit(data, 3).join(), /native child/);
  child.assignees.push({login:'someone'});
  child.blockers.push(data.map);
  assert.match(audit(data, 2).join(), /blocked by.*already assigned/);
});

test('spec claims keep readiness checks without Wayfinder labels', () => {
  const data = fixture();
  const child = data.children[0];
  child.state = 'open';
  child.labels = [];
  data.map.labels = [{name: 'spec'}];
  const errors = (number = 2) => audit(data, number, 'spec').join();
  assert.equal(errors(), '');
  assert.match(audit(data, 2).join(), /wayfinder:map.*ticket type/);
  assert.throws(() => audit(data, undefined, 'spec'), /Invalid audit mode/);
  assert.match(errors(3), /native child/);
  child.blockers = [data.map];
  child.assignees.push({login:'someone'});
  assert.match(errors(), /blocked by.*already assigned/);
  child.assignees = [];
  child.state = 'closed';
  data.map.state = 'closed';
  assert.match(errors(), /Parent closed.*closed or already assigned/);
});

test('spec mode cannot bypass Wayfinder checks on a map or typed child', () => {
  const data = fixture();
  data.children[0].state = 'open';
  assert.match(audit(data, 2, 'spec').join(), /Wayfinder/);
  data.map.labels = [];
  assert.match(audit(data, 2, 'spec').join(), /Wayfinder/);
});
