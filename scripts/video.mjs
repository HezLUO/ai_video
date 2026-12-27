import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function validate({format, streams}) {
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
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) throw Error('Usage: npm run video -- FILE.mp4 ...');
  for (const file of files) {
    const raw = execFileSync('ffprobe', ['-v','error','-show_streams','-show_format','-of','json',resolve(file)]);
    const errors = validate(JSON.parse(raw));
    console.log(file, errors.join(', ') || 'MP4 metadata passed');
    if (errors.length) process.exitCode = 1;
  }
}
