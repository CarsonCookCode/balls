// Builds the announcer's voice for the daily video: sfx/voice.mp3 (every line end to end) and sfx/voice.json (where each
// line starts and how long it is). brawl-video.js plays them: "Gunner", "versus", "Ninja", "Round one".
//
//   node tools/voice-build.js [--voice "Microsoft David Desktop"] [--rate -1] [--style deep] [--out sfx]
//   node tools/voice-build.js --try "Gunner|versus|Ninja|Round one" --out some/folder     one short file per voice and style, to listen to
//   node tools/voice-build.js --pack kenney [--style gritty]      the round calls from Kenney's Voiceover Pack: Fighter (a person, CC0):
//                                                                 round1, round2, decider ("Final round"), fight, winner; no fighter names
//   node tools/voice-build.js --mix out.mp3 --style gritty a.wav b.ogg ...   a few clips end to end in one file, to listen to
//
// The lines: every fighter's name (by its key), "versus", "Round one", "Round two", "Decider".
// The voice is one of the speech voices installed with Windows (System.Speech), reshaped with ffmpeg by --style:
//   plain   as Windows speaks it
//   deep    lower (11%) and a touch slower: an older, heavier voice
//   deeper  lower still (17%)
//   gritty  a little lower, driven into soft distortion, with a short slap of echo: a rougher, arena sound
// Claude cannot hear, so which of these sounds right is the user's call. Any other source of clips works too: put a
// 44.1 kHz mono WAV per line in a folder, named <id>.wav, and pass --from that/folder.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const RATE = 44100, GAP = .14;
const STYLES = {
  plain: '',
  deep: 'asetrate=' + RATE + '*0.89,aresample=' + RATE + ',atempo=1.05,bass=g=3:f=110',
  deeper: 'asetrate=' + RATE + '*0.83,aresample=' + RATE + ',atempo=1.1,bass=g=3:f=110',
  gritty: 'asetrate=' + RATE + '*0.92,aresample=' + RATE + ',atempo=1.04,bass=g=5:f=130,highpass=f=70,volume=9dB,asoftclip=type=tanh,treble=g=3:f=2800,apad=pad_dur=0.16,aecho=0.85:0.55:42|88:0.26|0.13',
};
function lines() {
  const { load } = require('./loadbrawl');
  const S = new Function(load('sim') + ';return {FIGHTERS,ROSTER}')();
  const out = S.ROSTER.map(k => [k, S.FIGHTERS[k].name]);
  out.push(['versus', 'versus'], ['round1', 'Round one!'], ['round2', 'Round two!'], ['decider', 'Decider!']);
  return out;
}
// Windows speaks each line into its own WAV file
function speakAll(list, voice, rate, dir) {
  const job = path.join(dir, 'job.json');
  fs.writeFileSync(job, JSON.stringify(list.map(([id, text]) => ({ file: path.join(dir, id + '.raw.wav'), text }))));
  const ps = [
    'Add-Type -AssemblyName System.Speech',
    '$s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
    '$s.SelectVoice(' + JSON.stringify(voice).replace(/"/g, "'") + ')',
    '$s.Rate = ' + (+rate || 0),
    '$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(' + RATE + ', [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)',
    'foreach ($x in (Get-Content -Raw ' + JSON.stringify(job).replace(/"/g, "'") + ' | ConvertFrom-Json)) { $s.SetOutputToWaveFile($x.file, $fmt); $s.Speak($x.text) }',
    '$s.SetOutputToNull(); $s.Dispose()',
  ].join('\n');
  const r = cp.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '-'], { input: ps, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('Windows could not speak the lines: ' + String(r.stderr || r.error).slice(0, 400));
}
// one clip: silence trimmed from both ends, reshaped, as raw 16-bit samples
function clip(file, style) {
  const trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.01', af = [trim, 'areverse', trim, 'areverse'].concat(STYLES[style] ? [STYLES[style]] : []).join(',');
  const r = cp.spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-af', 'aresample=' + RATE + ',' + af, '-ar', String(RATE), '-ac', '1', '-f', 's16le', '-'], { maxBuffer: 1 << 26 });
  if (r.status !== 0 || !r.stdout.length) throw new Error('ffmpeg failed on ' + file + ': ' + String(r.stderr).slice(0, 300));
  return new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 1);
}
function wav(samples, file) {
  const h = Buffer.alloc(44), n = samples.length * 2;
  h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40);
  fs.writeFileSync(file, Buffer.concat([h, Buffer.from(samples.buffer, samples.byteOffset, n)]));
}
// every clip end to end with a short gap, the loudest moment brought to 90% of full scale
function join(clips, gaps) {
  const gap = Math.round(GAP * RATE), total = clips.reduce((a, c, i) => a + c.length + Math.round((gaps ? gaps[i] : GAP) * RATE), gap), out = new Int16Array(total), at = [];
  let p = gap, peak = 1;
  clips.forEach((c, i) => { out.set(c, p); at.push([+(p / RATE).toFixed(3), +(c.length / RATE).toFixed(3)]); p += c.length + Math.round((gaps ? gaps[i] : GAP) * RATE); for (const v of c) { const a = v < 0 ? -v : v; if (a > peak) peak = a; } });
  const k = 29490 / peak; for (let i = 0; i < out.length; i++) out[i] = Math.max(-32768, Math.min(32767, Math.round(out[i] * k)));
  return { out, at };
}
function mp3(samples, file, tmp) {
  const w = path.join(tmp, 'all.wav'); wav(samples, w);
  const r = cp.spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', file]);
  if (r.status !== 0) throw new Error('ffmpeg could not write ' + file + ': ' + String(r.stderr).slice(0, 300));
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-voice-'));
try {
  const tryLine = arg('try', ''), KENNEY = { round1: 'round_1.ogg', round2: 'round_2.ogg', decider: 'final_round.ogg', fight: 'fight.ogg', winner: 'winner.ogg' };
  if (arg('mix', '')) {
    const files = process.argv.slice(process.argv.indexOf('--mix') + 2).filter((f, i, a) => !f.startsWith('--') && !(i && a[i - 1].startsWith('--'))), style = arg('style', 'plain');
    const j = join(files.map(f => clip(f, style)), files.map(() => .32)); mp3(j.out, path.resolve(arg('mix', '')), tmp); console.log(path.basename(arg('mix', '')) + '  ' + (j.out.length / RATE).toFixed(1) + ' s  (' + style + ')');
  } else if (arg('pack', '') === 'kenney') {
    const dir = arg('dir', 'C:/repos/balls-audio-library/kenney/voiceover-pack-fighter/Audio'), out = path.resolve(arg('out', path.join(ROOT, 'sfx'))), style = arg('style', 'plain'), ids = Object.keys(KENNEY);
    const j = join(ids.map(id => clip(path.join(dir, KENNEY[id]), style))), v = {}; ids.forEach((id, i) => { v[id] = j.at[i]; });
    mp3(j.out, path.join(out, 'voice.mp3'), tmp);
    fs.writeFileSync(path.join(out, 'voice.json'), JSON.stringify({ made: new Date().toISOString().slice(0, 10), source: 'Kenney Voiceover Pack: Fighter (CC0), ' + style, v }));
    console.log(ids.map(id => id + ' ' + v[id][1] + 's').join(', ') + ' -> ' + path.join(out, 'voice.mp3') + ' (' + style + ')');
  } else if (tryLine) {
    // a few voices and styles saying one line, paced like the video's intro
    const out = path.resolve(arg('out', '.')), words = tryLine.split('|').map((t, i) => ['w' + i, t.trim()]); fs.mkdirSync(out, { recursive: true });
    for (const voice of (arg('voices', 'Microsoft David Desktop,Microsoft Mark')).split(',')) {
      const d = fs.mkdtempSync(path.join(tmp, 'v-'));
      try { speakAll(words, voice, +arg('rate', -1), d); } catch (e) { console.log('skipped ' + voice + ': ' + e.message.split('\n')[0]); continue; }
      for (const style of Object.keys(STYLES)) {
        const j = join(words.map(([id]) => clip(path.join(d, id + '.raw.wav'), style)), words.map((w, i) => i === 2 ? .5 : .12)), name = voice.replace(/Microsoft | Desktop/g, '').toLowerCase() + '-' + style + '.mp3';
        mp3(j.out, path.join(out, name), d); console.log(name + '  ' + (j.out.length / RATE).toFixed(1) + ' s');
      }
    }
  } else {
    const out = path.resolve(arg('out', path.join(ROOT, 'sfx'))), from = arg('from', ''), style = arg('style', 'deep'), voice = arg('voice', 'Microsoft David Desktop'), list = lines();
    if (!(style in STYLES)) throw new Error('no such style: ' + style);
    if (!from) speakAll(list, voice, +arg('rate', -1), tmp);
    const clips = list.map(([id]) => from ? clip(path.join(from, id + '.wav'), 'plain') : clip(path.join(tmp, id + '.raw.wav'), style)), j = join(clips), v = {};
    list.forEach(([id], i) => { v[id] = j.at[i]; });
    mp3(j.out, path.join(out, 'voice.mp3'), tmp);
    fs.writeFileSync(path.join(out, 'voice.json'), JSON.stringify({ made: new Date().toISOString().slice(0, 10), source: from ? 'clips from ' + path.basename(from) : voice + ', ' + style, v }));
    const longest = list.map(([id, t], i) => [t, j.at[i][1]]).sort((a, b) => b[1] - a[1])[0];
    console.log(list.length + ' lines, ' + (j.out.length / RATE).toFixed(1) + ' s, ' + Math.round(fs.statSync(path.join(out, 'voice.mp3')).size / 1024) + ' KB -> ' + path.join(out, 'voice.mp3') + '   (longest: "' + longest[0] + '" ' + longest[1] + ' s; ' + (from ? 'your clips' : voice + ', ' + style) + ')');
  }
} finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {} }
