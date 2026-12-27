// Original non-musical effects: a springy pop and a short wooden tap.
import {mkdirSync, writeFileSync} from 'node:fs';

mkdirSync('public', {recursive: true});
const rate = 48000;
for (const [name, [frequency, decay]] of Object.entries({pop: [320, 24], tap: [950, 65]})) {
  const samples = rate / 4;
  const wav = Buffer.alloc(44 + 2 * samples);
  wav.write('RIFF');
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(2 * rate, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(2 * samples, 40);
  for (let i = 0; i < samples; i++) {
    const t = i / rate;
    const phase = 2 * Math.PI * frequency * (t + 0.012 * (1 - Math.exp(-80*t)));
    const envelope = Math.min(1, 900*t) * Math.exp(-decay*t);
    wav.writeInt16LE(18000 * envelope * (Math.sin(phase) + 0.3*Math.sin(2.7*phase)), 44 + 2*i);
  }
  writeFileSync('public/' + name + '.wav', wav);
}
