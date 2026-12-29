import { execFileSync } from 'node:child_process';
import squareCut from '../examples/square-cut.js';
import { resolve, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export function validate({format, streams}, cut) {
  const video = streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
  const audio = streams.find(s => s.codec_type === 'audio');
  const errors = [];
  if (!format.format_name.split(',').includes('mp4') || !format.tags?.major_brand ||
      /^(qt|3g|mj2|M4A)/i.test(format.tags.major_brand)) errors.push('Expected MP4');
  if (!(Number(format.duration) > 0)) errors.push('Missing duration');
  if (video?.width !== 1080 || video?.height !== 1920 ||
      video?.side_data_list?.some(s => s.rotation % 360))
    errors.push('Expected upright 1080 × 1920 video');
  const [num, den] = (video?.avg_frame_rate || '').split('/').map(Number);
  if (!(den > 0 && num / den === 30)) errors.push('Expected 30 fps average');
  if (!audio || Number(audio.duration) === 0) errors.push('Missing audio track');
  if (cut) {
    // Permit one frame for muxer rounding. A longer audio track can mask a short picture.
    for (const [name, stream] of [['container', format], ['picture', video], ['audio', audio]]) {
      const duration = Number(stream?.duration);
      if (!Number.isFinite(duration) || Math.abs(duration - cut.duration) > 1/30 + 1e-6)
        errors.push(`Expected ${cut.version} ${name} duration ${cut.duration}s, got ${stream?.duration}`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  const square = files[0] === '--square';
  if (square) files.shift();
  if (!files.length) throw Error('Usage: npm run video -- [--square] FILE.mp4 ...');
  for (const file of files) {
    const raw = execFileSync('ffprobe', ['-v','error','-show_streams','-show_format','-of','json',resolve(file)]);
    const inSquare = relative('exports/square', resolve(file)).split(sep)[0] !== '..';
    const errors = validate(JSON.parse(raw), square || inSquare ? squareCut : undefined);
    console.log(file, errors.join(', ') || 'MP4 metadata passed');
    if (errors.length) process.exitCode = 1;
  }
}
