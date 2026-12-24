"""Record every line of a mission with Kokoro and write js/data/voice-<tag>.js and audio/<tag>/.
Usage: python3 voices.py lines.json game_dir tag      (tag: m6, m7, ... or common)
Cast: the Commander (female hf_alpha / male hm_omega, follows the game's voice setting),
Nudge the gauntlet computer (af_bella, a little faster and higher), Baron Still (am_onyx, slower, lower, with an echo)."""
import json, sys, os, re, hashlib, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

CAST = {
    'cmdr-f': dict(voice='hf_alpha', speed=0.95, lang='en-us', fx=None),
    'cmdr-m': dict(voice='hm_omega', speed=0.95, lang='en-us', fx=None),
    'nudge': dict(voice='af_bella', speed=1.1, lang='en-us', fx='asetrate=24000*1.08,aresample=24000,atempo=0.95'),
    'magneta': dict(voice='bf_isabella', speed=0.92, lang='en-gb', fx='asetrate=24000*0.9,aresample=24000,atempo=1.08,aecho=0.8:0.6:55:0.3'),
    'slick': dict(voice='af_nicole', speed=0.95, lang='en-us', fx='asetrate=24000*1.02,aresample=24000,atempo=0.98,aecho=0.8:0.5:40:0.2'),
    'grinder': dict(voice='bm_george', speed=0.9, lang='en-gb', fx='asetrate=24000*0.86,aresample=24000,atempo=1.1,flanger=delay=2:depth=3:speed=0.4,aecho=0.8:0.6:45:0.25'),
    'hector': dict(voice='am_eric', speed=0.86, lang='en-us', fx='asetrate=24000*0.8,aresample=24000,atempo=1.15,aecho=0.8:0.7:80:0.35'),
    'spike': dict(voice='am_puck', speed=1.02, lang='en-us', fx='asetrate=24000*1.06,aresample=24000,atempo=0.95,aecho=0.8:0.4:25:0.2'),
    'still': dict(voice='am_onyx', speed=0.88, lang='en-us', fx='asetrate=24000*0.84,aresample=24000,atempo=1.12,aecho=0.8:0.6:70:0.3'),
}

def clean(t):
    t = re.sub(r'_{2,}', 'blank', t)
    t = re.sub(r'\b(\d{1,2}),00,000\b', r'\1 lakh', t)
    t = re.sub(r'\bSI\b', 'S I', t); t = re.sub(r'\bCGS\b', 'C G S', t); t = re.sub(r'\bMKS\b', 'M K S', t)
    t = re.sub(r'(\d)\s*N\b', r'\1 newtons', t)
    t = re.sub(r'(\d),(\d{3})\b', r'\1\2', t)
    t = t.replace('"', '').replace('“', '').replace('”', '')
    return t

def main(src, game, tag):
    lines = json.load(open(src))
    k = Kokoro('/home/user/ttswork/models/kokoro-v1.0.onnx', '/home/user/ttswork/models/voices-v1.0.bin')
    outdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clips'); os.makedirs(outdir, exist_ok=True)
    clips = {}
    for ln in lines:
        text, who = ln['text'], ln['who']
        h = hashlib.sha1(text.encode()).hexdigest()[:10]
        variants = ['cmdr-f', 'cmdr-m'] if who == 'cmdr' else [who]
        entry = {'who': who}
        for v in variants:
            c = CAST[v]
            name = f'{v}-{h}.mp3'; path = os.path.join(outdir, name)
            entry.setdefault('_v', [])
            if not os.path.exists(path):
                sp = c['speed'] * (1.06 if who == 'nudge' and text.strip().endswith('!') else 1)
                audio, sr = k.create(clean(text), voice=c['voice'], speed=sp, lang=c['lang'])
                audio = np.concatenate([np.zeros(int(sr * 0.05), np.float32), audio.astype(np.float32), np.zeros(int(sr * 0.12), np.float32)])
                with tempfile.TemporaryDirectory() as d:
                    wav = os.path.join(d, 'a.wav'); sf.write(wav, audio, sr)
                    af = (c['fx'] + ',' if c['fx'] else '') + 'loudnorm=I=-16:TP=-1.5'
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', af, '-ar', '24000', '-ac', '1', '-b:a', '48k', path], check=True)
            entry.setdefault('_v', []).append((v, path))
        clips[text] = entry
    # join each character's clips into one file (an audio sprite), so the game has only a few sound files
    SR = 24000; GAP = 0.25; CHUNK = 90.0
    pcm = {v: [] for v in CAST}; pos = {v: 0.0 for v in CAST}
    for text, e in clips.items():
        for v, path in e.pop('_v'):
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
            a = np.frombuffer(raw, dtype=np.float32)
            dur = len(a) / SR
            if pos[v] + dur > CHUNK and pcm[v] and pcm[v][-1]:  # start a new file every ~90 seconds, so phones decode small pieces
                pcm[v].append([]); pos[v] = 0.0
            if not pcm[v]: pcm[v].append([])
            off = pos[v]; part = len(pcm[v])
            pcm[v][-1].append(a); pcm[v][-1].append(np.zeros(int(SR * GAP), np.float32))
            pos[v] += dur + GAP
            key = 'f' if v == 'cmdr-f' else 'm' if v == 'cmdr-m' else 'a'
            e[key] = [f'audio/{tag}/{v}-{part}.mp3', round(off, 3), round(dur, 3)]
    adir = os.path.join(game, 'audio', tag); os.makedirs(adir, exist_ok=True)
    for f in os.listdir(adir): os.remove(os.path.join(adir, f))
    for v, chunks in pcm.items():
        for i, parts in enumerate(chunks, 1):
            with tempfile.TemporaryDirectory() as d:
                wav = os.path.join(d, 'a.wav'); sf.write(wav, np.concatenate(parts), SR)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ar', str(SR), '-ac', '1', '-b:a', '48k', os.path.join(adir, f'{v}-{i}.mp3')], check=True)
    js = f'// Recorded voice clips ({tag}), made by tools/voices.py with Kokoro.\n// Keyed by the exact line text: [sound file, start in seconds, length in seconds].\nexport const CLIPS = ' + json.dumps(clips, ensure_ascii=False, indent=0) + ';\n'
    open(os.path.join(game, 'js', 'data', f'voice-{tag}.js'), 'w').write(js)
    print(len(clips), 'lines')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'm1')
