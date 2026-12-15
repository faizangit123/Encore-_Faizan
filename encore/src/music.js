// "The House Breathes", an original miniature in 6/8. Piano by Alexander Holm.
const pitches = [36, 45, 48, 57, 60, 69, 72, 81];
const harmony = [
  [38, 50, 53, 57, 64, 69, 77, 76, 72],
  [34, 46, 53, 57, 62, 65, 74, 72, 69],
  [41, 48, 53, 57, 60, 67, 69, 72, 76],
  [36, 48, 55, 58, 64, 67, 76, 79, 77],
  [31, 43, 50, 53, 58, 62, 74, 69, 70],
  [34, 46, 53, 57, 60, 65, 72, 76, 77],
  [33, 45, 52, 55, 61, 64, 76, 73, 69],
  [38, 45, 50, 53, 57, 64, 65, 69, 74],
];
export async function score() {
  const c = new AudioContext();
  try {
    await c.resume();
    return await prepare(c);
  } catch (error) {
    await c.close();
    throw error;
  }
}
async function prepare(c) {
  const mix = c.createGain(),
    limiter = c.createDynamicsCompressor();
  const out = c.createGain(),
    reverb = c.createConvolver();
  const hall = c.createBuffer(2, c.sampleRate * 3, c.sampleRate);
  for (let h = 0; h < 2; h++) {
    let v = hall.getChannelData(h),
      x = 0;
    for (let i = 0; i < v.length; i++) {
      x = x * 0.68 + (Math.random() - 0.5) * 0.32;
      v[i] = x * (1 - i / v.length) ** 3 * Math.min(1, i / 1203);
    }
  }
  reverb.buffer = hall;
  out.gain.value = 0.29;
  mix.connect(limiter);
  mix.connect(reverb).connect(out).connect(limiter);
  limiter.connect(c.destination);
  mix.gain.value = 0;
  const buffers = await Promise.all(
    pitches.map(async (midi) => {
      let file = (midi % 12 ? "A" : "C") + (Math.floor(midi / 12) - 1);
      const response = await fetch("./piano/" + file + ".mp3");
      if (!response.ok) throw new Error("Could not load sample " + file);
      return c.decodeAudioData(await response.arrayBuffer());
    }),
  );
  let state = { p: 0, x: 0, active: false, beat: 0, volume: 0.7 };
  function note(key, at, vol, pan) {
    let k = pitches.reduce(
      (a, b, i) => (Math.abs(key - b) < Math.abs(key - pitches[a]) ? i : a),
      0,
    );
    let src = c.createBufferSource(),
      g = c.createGain(),
      s = c.createStereoPanner();
    src.buffer = buffers[k];
    src.playbackRate.value = 2 ** ((key - pitches[k]) / 12);
    g.gain.value = vol;
    s.pan.value = pan;
    src.connect(g).connect(s).connect(mix);
    src.start(at);
    g.gain.setTargetAtTime(0.0001, at + 1.72, 0.48);
    src.stop(at + 5);
  }
  let next = 0,
    index = 0,
    prior = -1,
    last = 0;
  function schedule() {
    if (!state.active || document.hidden) return;
    if (next < c.currentTime) next = c.currentTime + 0.043;
    while (next < c.currentTime + 0.19) {
      let bar = Math.floor(index / 12) % 8,
        beat = index % 12;
      let chord = harmony[bar],
        r = state.p;
      const interval = 0.326 - 0.087 * Math.sin(r * 3.14159);
      let arp = [0, 2, 4, 5, 4, 3, 1, 2, 3, 4, 2, 3];
      let left = chord[arp[beat]];
      note(
        left,
        next,
        (beat % 6 === 0 ? 0.48 : 0.22) * (1 + 0.17 * Math.cos(index * 3.86)),
        -0.25 + 0.19 * state.x,
      );
      if ([0, 5, 8].includes(beat))
        note(
          chord[beat === 0 ? 6 : beat === 5 ? 7 : 8],
          next + 0.027,
          0.37,
          0.24 + state.x * 0.26,
        );
      if (r > 0.513 && r < 0.82 && beat % 2 === 0)
        note(left + 12, next + interval * 0.48, 0.115, 0.52);
      next += interval;
      state.beat = index++;
    }
  }
  const noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  let a = noise.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  let gust = c.createBufferSource(),
    wind = c.createGain(),
    low = c.createBiquadFilter(),
    spatial = c.createStereoPanner();
  gust.buffer = noise;
  gust.loop = true;
  low.frequency.value = 210;
  wind.gain.value = 0;
  gust.connect(low).connect(wind).connect(spatial).connect(mix);
  gust.start();
  const timer = setInterval(schedule, 73);
  function sync() {
    const audible = state.active && !document.hidden;
    mix.gain.setTargetAtTime(audible ? state.volume : 0, c.currentTime, 0.06);
  }
  function play(on) {
    state.active = on;
    if (on) c.resume();
    sync();
  }
  document.addEventListener("visibilitychange", sync);
  return {
    play,
    volume(v) {
      state.volume = v;
      sync();
    },
    update(p, x, speed, hold) {
      state.p = p;
      state.x = x;
      if (!state.active) return;
      wind.gain.setTargetAtTime(
        0.059 * speed + 0.042 * hold,
        c.currentTime,
        0.14,
      );
      low.frequency.setTargetAtTime(
        130 + speed * 430 + hold * 740,
        c.currentTime,
        0.14,
      );
      spatial.pan.setTargetAtTime(x * 0.8, c.currentTime, 0.2);
      const id = Math.round((x + 1) * 6);
      if (p > 0.51 && p < 0.81 && id !== prior && c.currentTime - last > 0.32) {
        note(
          [57, 60, 62, 64, 65, 69, 72, 74, 76, 77, 81, 84, 86][id] || 69,
          c.currentTime,
          0.22,
          x * 0.74,
        );
        prior = id;
        last = c.currentTime;
      }
      return state.beat;
    },
    dispose() {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      c.close();
    },
  };
}
