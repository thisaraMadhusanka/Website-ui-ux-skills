---
name: audio-reactive
description: "Drive a hero visual live from sound \u2014 WebAudio AnalyserNode taps a file, microphone or synth, log-frequency bands (bass/mid/treble) with attack-release envelopes and beat detection feed shader uniforms, DOM bars or CSS variables so type, particles or a shader breathe with the music. Gesture-started only, never autoplay, labelled mic permission with visual-only fallback, beat pulse capped for photosensitivity. One driven visual system per page; sound is an input driver, not decoration to stack."
---

# Audio-Reactive Visuals (WebAudio Driver Layer)

An `AnalyserNode` taps an audio graph and JavaScript distils each frame
into a handful of control signals — bass, mid, treble, level, beat pulse —
that a shader, particle field or headline consumes. The craft detail AI
usually skips: **conditioning**. Raw bins jitter; log-frequency banding,
fast-attack/slow-release envelopes and a rolling-average beat detector are
what make the visual breathe musically instead of twitching. Second craft
detail: the permission/autoplay contract — context created and resumed
inside the gesture, mic asked from a labelled button, denial recovered
with a working visual-only mode, content never gated behind sound.

## When to use

- Music, podcast, radio, event, instrument and audio-product heroes where
  sound is the subject.
- As a driver layer feeding an existing hero visual (fluid-sim splats,
  metaball radius, text-pressure weight, particle emission).
- Live/installation pages: mic-reactive type or visuals with a visible
  "mic live" state.

## When NOT to use

- As ambient decoration on a content page — if the visitor didn't come for
  sound, a pulsing hero is noise.
- Autoplay anything. No gesture, no audio, no exceptions.
- Driving every parameter at once; one visual system, 2–4 mapped signals.
- Behind dense copy: beat-scaled type destroys reading. Hero-scoped only.

## Reference examples

Spotted in prompt-library free previews (AnimatedWebs set, pack #9);
mechanism rebuilt from canonical sources, no prompts/code copied.
All references snippet-level (search extracts), checked 2026-12-14.

- MDN — AnalyserNode, developer.mozilla.org/en-US/docs/Web/API/AnalyserNode [snippet]
- MDN — smoothingTimeConstant (default 0.8) [snippet]
- Under the Hood — Analysis and the FFT, fftSize tradeoffs [snippet]
- MicDrop — getUserMedia + AudioContext gesture traps, micdrop.dev [snippet]
- HackerNoon — browser recording, permission UX, iOS traps [snippet]

## Design tokens

| Token | Value |
|---|---|
| fftSize | 512 beat/DOM bars · 1024 shader hero · 2048 spectrum display |
| smoothingTimeConstant | 0.8 default; 0.75 snappy, 0.88 smooth |
| min/maxDecibels | −90 / −10 (byte-data contrast) |
| Bands (log-averaged) | bass 20–150 Hz · mid 150–2000 · treble 2000–12000 |
| Envelope | instant attack, release ×0.92–0.97/frame at 60fps (dt-normalised) |
| Beat | bass > 1.25–1.4× rolling average, refractory 250 ms, pulse decays ~300 ms |
| Normalisation | slow peak tracking per band, outputs clamped 0–1 |
| Mic constraints (music) | echoCancellation/noiseSuppression/autoGainControl OFF |
| Update | analyser read once per rAF, typed arrays reused, zero alloc/frame |

## Build recipe

Editorial hero: mono micro-labels, serif display headline whose weight/
scale rides the bass envelope, canvas spectrum floor, three source
controls (synth pad / microphone / visual-only demo signal). The synth
source means the recipe works with no file and no permission; swap in an
`<audio>` element via `MediaElementAudioSourceNode` for real tracks
(same-origin or CORS-enabled, else analysis reads silence).

```html
<section class="hero">
  <canvas id="viz" aria-hidden="true"></canvas>
  <div class="hero-copy">
    <p class="micro">Live signal · WebAudio analyser</p>
    <h1 id="headline">Sound,<br>made visible.</h1>
    <p class="lede">Bass, mid and treble distilled into envelopes —
      the headline breathes, the floor dances, nothing strobes.</p>
    <div class="controls">
      <button id="btnSynth" aria-pressed="false">Play synth pad</button>
      <button id="btnMic" aria-pressed="false">Use microphone</button>
      <button id="btnDemo" aria-pressed="false">Visual only</button>
    </div>
    <p class="status" id="status" role="status">Idle — pick a source. Audio is analysed locally, never recorded.</p>
  </div>
</section>
<style>
  .hero{position:relative;min-height:100svh;background:#0b0e13;color:#eef2f6;overflow:hidden;
    font-family:Georgia,'Times New Roman',serif}
  #viz{position:absolute;inset:auto 0 0 0;width:100%;height:46svh}
  .hero-copy{position:relative;z-index:1;padding:12svh 6vw;max-width:60rem}
  .micro{font:600 .72rem/1.4 ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase;color:#8fd8c7}
  h1{font-size:clamp(3rem,9vw,7.5rem);line-height:.98;font-weight:400;margin:.2em 0;
     transform:scale(calc(1 + var(--bass,0)*.035));transform-origin:left bottom}
  .lede{font-size:1.15rem;color:#b9c4d0;max-width:34rem}
  .controls{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:2rem}
  button{font:600 .8rem ui-monospace,monospace;letter-spacing:.08em;padding:.8rem 1.2rem;border-radius:999px;
    border:1px solid #3a4656;background:transparent;color:#eef2f6;cursor:pointer}
  button[aria-pressed="true"]{background:#8fd8c7;color:#0b0e13;border-color:#8fd8c7}
  .status{font:400 .8rem ui-monospace,monospace;color:#7d8a99;margin-top:1rem}
  @media (prefers-reduced-motion:reduce){h1{transform:none}}
</style>
<script>
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('viz'), ctx2d = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let actx, analyser, freq, sourceNode, micStream, mode = 'idle', raf = 0;
const bands = { bass:0, mid:0, treble:0, level:0, beat:0 };
const peaks = { bass:.001, mid:.001, treble:.001 };
let bassAvg = 0, lastBeat = 0, demoT = 0;

function ensureContext(){
  if (!actx){
    actx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = actx.createAnalyser();
    analyser.fftSize = innerWidth < 700 ? 512 : 1024;
    analyser.smoothingTimeConstant = 0.82;
    analyser.minDecibels = -90; analyser.maxDecibels = -10;
    freq = new Uint8Array(analyser.frequencyBinCount);
  }
  if (actx.state === 'suspended') actx.resume(); // inside gesture handler
}
function stopSource(){
  if (sourceNode){ try{ sourceNode.disconnect(); }catch(e){} sourceNode = null; }
  if (micStream){ micStream.getTracks().forEach(t=>t.stop()); micStream = null; }
  document.querySelectorAll('.controls button').forEach(b=>b.setAttribute('aria-pressed','false'));
}
function setMode(next, btn, msg){
  stopSource(); mode = next;
  if (btn) btn.setAttribute('aria-pressed','true');
  statusEl.textContent = msg;
  if (!raf) raf = requestAnimationFrame(frame);
}
async function startSynth(btn){
  ensureContext(); setMode('synth', btn, 'Synth pad playing — analysed locally.');
  const gain = actx.createGain(); gain.gain.value = 0.12;
  const filter = actx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value = 900;
  [110, 164.8, 220, 277.2].forEach((f,i)=>{
    const o = actx.createOscillator(); o.type = i%2 ? 'triangle' : 'sine'; o.frequency.value = f;
    const lfo = actx.createOscillator(); lfo.frequency.value = 0.07 + i*0.05;
    const lg = actx.createGain(); lg.gain.value = 6; lfo.connect(lg); lg.connect(o.detune);
    o.connect(filter); o.start(); lfo.start();
  });
  // slow filter sweep gives the bands something to say
  const sweep = actx.createOscillator(); sweep.frequency.value = 0.11;
  const sg = actx.createGain(); sg.gain.value = 650;
  sweep.connect(sg); sg.connect(filter.frequency); sweep.start();
  filter.connect(gain); gain.connect(analyser); analyser.connect(actx.destination);
  sourceNode = gain;
}
async function startMic(btn){
  ensureContext(); // resume synchronously in gesture (Safari trap)
  try{
    micStream = await navigator.mediaDevices.getUserMedia({ audio:{
      echoCancellation:false, noiseSuppression:false, autoGainControl:false }});
  }catch(e){
    statusEl.textContent = 'Microphone denied — allow it in site settings, or use Visual only.';
    return;
  }
  setMode('mic', btn, '● Mic live — analysed locally, nothing recorded or uploaded.');
  sourceNode = actx.createMediaStreamSource(micStream);
  sourceNode.connect(analyser); // NEVER to destination: feedback
}
function bandEnergy(loHz, hiHz){
  const binHz = actx.sampleRate / analyser.fftSize;
  const lo = Math.max(1, Math.floor(loHz/binHz)), hi = Math.min(freq.length-1, Math.ceil(hiHz/binHz));
  let sum = 0; for (let i=lo;i<=hi;i++) sum += freq[i];
  return sum / ((hi-lo+1) * 255);
}
function envelope(name, input, release){
  peaks[name] = Math.max(peaks[name]*0.999, input, 0.001);
  const norm = Math.min(1, input / peaks[name]);
  bands[name] = Math.max(norm, bands[name]*release);
}
function frame(now){
  raf = requestAnimationFrame(frame);
  if (mode === 'demo' || RM){
    demoT += 0.016;
    bands.bass = RM ? 0.25 : 0.45 + 0.4*Math.max(0, Math.sin(demoT*2.2))**3;
    bands.mid  = RM ? 0.2  : 0.35 + 0.3*Math.sin(demoT*1.3+1);
    bands.treble = RM ? 0.15 : 0.3 + 0.3*Math.sin(demoT*3.7);
    bands.beat *= 0.9;
  } else if (analyser && mode !== 'idle'){
    analyser.getByteFrequencyData(freq);
    envelope('bass',   bandEnergy(20,150),    0.94);
    envelope('mid',    bandEnergy(150,2000),  0.93);
    envelope('treble', bandEnergy(2000,12000),0.90);
    bassAvg = bassAvg*0.96 + bands.bass*0.04;
    if (bands.bass > bassAvg*1.32 && now-lastBeat > 250){ bands.beat = 1; lastBeat = now; }
    bands.beat *= 0.92;
  }
  bands.level = (bands.bass + bands.mid + bands.treble) / 3;
  document.documentElement.style.setProperty('--bass', bands.bass.toFixed(3));
  draw();
}
function draw(){
  const dpr = Math.min(devicePixelRatio||1, 1.75);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w*dpr){ canvas.width = w*dpr; canvas.height = h*dpr; }
  ctx2d.setTransform(dpr,0,0,dpr,0,0);
  ctx2d.clearRect(0,0,w,h);
  const bars = w < 700 ? 36 : 64, bw = w/bars;
  for (let i=0;i<bars;i++){
    const t = i/(bars-1);
    const e = t<.33 ? bands.bass : t<.72 ? bands.mid : bands.treble;
    const wobble = 0.55 + 0.45*Math.sin(t*22 + performance.now()*0.002);
    const bh = Math.max(3, e*wobble*h*0.92);
    ctx2d.fillStyle = t<.33 ? '#8fd8c7' : t<.72 ? '#7fb4e8' : '#e8b4d8';
    ctx2d.globalAlpha = 0.35 + 0.65*e;
    ctx2d.fillRect(i*bw+1, h-bh, bw-2, bh);
  }
  ctx2d.globalAlpha = 1;
}
document.getElementById('btnSynth').onclick = e=> mode==='synth'
  ? setMode('idle', null, 'Stopped.') : startSynth(e.currentTarget);
document.getElementById('btnMic').onclick = e=> mode==='mic'
  ? setMode('idle', null, 'Mic stopped.') : startMic(e.currentTarget);
document.getElementById('btnDemo').onclick = e=>
  setMode('demo', e.currentTarget, 'Visual only — synthetic signal, no audio.');
document.addEventListener('visibilitychange', ()=>{
  if (document.hidden){ cancelAnimationFrame(raf); raf = 0; if (actx) actx.suspend(); }
  else if (mode !== 'idle'){ if (actx && mode!=='demo') actx.resume(); raf = requestAnimationFrame(frame); }
});
</script>
```

File source swap: replace synth block with
`const el = new Audio('track.mp3'); el.crossOrigin='anonymous';
sourceNode = actx.createMediaElementSource(el); sourceNode.connect(analyser);
analyser.connect(actx.destination); el.play();` — create the media-element
source exactly once per element.

## Mobile / touch

- iOS Safari strictest: create + resume the context synchronously inside
  the tap handler; hardware silent switch can mute playback — say so in
  status copy if level stays zero.
- fftSize 512, bars 24–48, DPR cap 1.75. Mic permission is per session.
- Hidden tab: suspend context, stop mic tracks, cancel rAF; resume on return.

## Accessibility / reduced motion

- Never autoplay sound; explicit play/enable control, pause/stop and
  mute always reachable. Mic: purpose explained before the prompt,
  live indicator, one-tap stop, local-analysis statement when true.
- Visual-only mode is a first-class source, not an error state: same
  visual, synthetic signal, for denied mic / no-audio visitors.
- `prefers-reduced-motion`: calm static or level-only slow breathing,
  no beat pulse, no type scaling.
- Photosensitivity: beat = gentle scale/glow, never invert/strobe;
  no full-screen luminance flashes above 3/s.
- Visuals are decoration (`aria-hidden` canvas); audio content itself
  still needs captions/transcript as usual.

## Performance

- Analyser is cheap; budget the visual it drives (fullscreen shader =
  the page's one heavy effect).
- Reuse typed arrays; band maths over ≤1024 bins/frame is negligible.
- Pause rAF + suspend off-screen/hidden; stop mic tracks when done.

## Do / Don't

- Do condition the signal: log bands, envelopes, beat refractory.
- Do normalise adaptively so quiet and loud sources both read.
- Do map 2–4 signals to one visual system with a clear hierarchy
  (bass = scale, treble = sparkle, beat = accent).
- Don't connect the mic to destination. Don't prompt mic on load.
- Don't read raw linear bins as bars — highs hog the array.
- Don't gate content, CTA or navigation behind enabling audio.

## Combination notes

Driver layer, not a second hero: it feeds one existing visual
(fluid-sim splats on beat, metaball radius from bass, text-pressure
weight from level, particle emission from treble) and inherits that
effect's heavy budget. Router: *pointer drives it = cursor skills ·
scroll drives it = scroll skills · sound drives it = audio-reactive.*
Never pair with autoplay video audio competing for the same gesture.

## What changed / spotted-source note

Spotted in AnimatedWebs free previews (pack #9, 2026-12-14). No prompts
or code copied; parameters from canonical WebAudio references above,
all snippet-level. Synth-pad source, band colours and editorial layout
are synthesis defaults — brand them per project.
