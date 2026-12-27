import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './video.mjs';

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
