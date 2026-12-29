"""Optional macOS local voice preview. Keep the generated HTML out of Git."""
import base64,json,subprocess,tempfile
from pathlib import Path
src=Path(__file__).with_name('timing-prototype.html')
lines=json.loads(src.read_text().split("const cues=")[1].split("const clips=")[0])
with tempfile.TemporaryDirectory() as d:
    clips={}
    for i,(t,en,cn) in enumerate(lines):
        for lang,voice,line in [('en','Samantha',en),('cn','Tingting',cn)]:
            path=d+'/voice.aiff'
            subprocess.run(['say','-v',voice,'-r','185','-o',path,line],check=True)
            duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',path]))
            print(t,lang,round(duration,2))
            assert t+duration < (lines[i+1][0] if i+1<len(lines) else 35)
            data=subprocess.check_output(['ffmpeg','-loglevel','error','-i',path,'-f','mp3','-'])
            clips[lang+str(t)]='data:audio/mpeg;base64,'+base64.b64encode(data).decode()
    out=Path('/private/tmp/square-timing-preview.html')
    out.write_text(src.read_text().replace('const clips={}', 'const clips='+json.dumps(clips)))
    print(out)
