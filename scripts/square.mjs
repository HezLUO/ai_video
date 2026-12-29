import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import cut from '../examples/square-cut.js';

export function verifyDecision(body) {
  const decisions = body.split(/^## Decisions so far\s*$/m)[1]?.split(/^## /m)[0];
  const rows = decisions?.split('\n').filter(line => line.includes('/issues/26#')) || [];
  const expected = `簡中及英文採用 ${cut.duration} 秒 ${cut.version} 版，略過慢放`;
  if (rows.length !== 1 || !rows[0].includes('(' + cut.decision + ')') || !rows[0].includes(expected))
    throw Error('Reconcile the current #14 picture decision with examples/square-cut.js before continuing');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const body = execFileSync('gh', ['issue', 'view', '14', '--json', 'body', '--jq', '.body'],
                            {encoding: 'utf8', timeout: 30000});
  console.log(body);
  verifyDecision(body);
  console.log('Matched #26. Review newer decisions for superseding instructions.', cut.version, cut.duration, cut.cues);
}
