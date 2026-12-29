import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './video.mjs';
import square from '../examples/square-cut.js';
import {verifyDecision} from './square.mjs';

const format = {format_name:'mov,mp4,m4a,3gp,3g2,mj2', tags:{major_brand:'isom'}, duration:'12'};
const video = {codec_type:'video', width:1080, height:1920, avg_frame_rate:'30/1'};
const audio = {codec_type:'audio'};
test('sample duration is a creative choice', () => {
  assert.deepEqual(validate({format, streams:[video,audio]}), []);
});
test('reject MOV even when ffprobe lists the MP4 demuxer', () => {
  assert.match(validate({format:{...format,tags:{major_brand:'qt  '}},streams:[video,audio]}).join(), /MP4/);
});
test('report size, fps and missing sound together', () => {
  assert.equal(validate({format,streams:[{...video,width:720,avg_frame_rate:'30000/1001'}]}).length, 3);
});
test('reject sideways playback', () => {
  assert.match(validate({format, streams:[{...video,side_data_list:[{rotation:90}]},audio]}).join(), /upright/);
});

test('B skips replay and preserves approved proof and loop cues', () => {
  assert.equal(square.version, 'B');
  assert.equal(square.duration, 28);
  assert.deepEqual(square.cues, {hole:1.7, trace:9, aligned:12.6, proof:16, result:20, loop:24});
  assert.deepEqual([0, 4, ...Object.values(square.cues), 28].map(square.sceneTime),
                   [0, 9, 1.7, 14, 18.5, 23, 27, 31, 35]);
});
test('live decision check rejects changed duration, link or scope', () => {
  const row = '# Title\n## Decisions so far\n- [cut](' + square.decision + ') — 簡中及英文採用 28 秒 B 版，略過慢放';
  verifyDecision(row);
  for (const changed of [row.replace('28 秒','35 秒'), row.replace('8181828020','123'),
                          row.replace('Decisions so far','Notes'), row + '\n' + row.split('\n').at(-1)])
    assert.throws(() => verifyDecision(changed), /Reconcile/);
});
test('selected cut checks actual picture and audio even if container matches', () => {
  const check = (total, picture, sound) => validate({
    format:{...format,duration:total}, streams:[{...video,duration:picture},{...audio,duration:sound}]
  }, square);
  assert.deepEqual(check('28.01','28','27.99'), []);
  assert.equal(check(35,35,35).length, 3);
  assert.match(check(28,26,28).join(), /picture/);
  assert.match(check(28,28,undefined).join(), /audio/);
});
