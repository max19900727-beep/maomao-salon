// Original, local Web Audio foley. Call unlock() from pointerdown or keydown.
// play() also tries to unlock, so buttons work on the very first interaction.
(() => {
  'use strict';

  let audio, bus, noise, muted = false;
  const playing = new Set();
  const last = new Map();
  const gap = { cut: .109, brush: .174, grow: .14, curl: .18, dye: .13,
    foam: .145, rinse: .117, dry: .14, paint: .115, gem: .15, wipe: .14,
    powder: .176, gloss: .19, twinkle: .26, purr: 1.35,
    pet: .31, clip: .11, photo: .21, reset: .24, done: .57 };

  function unlock() {
    if (muted) return;
    try {
      if (!audio || audio.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        audio = new Context();
        last.clear();
        noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .75), audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; ++i) samples[i] = Math.random() * 2 - 1;
        bus = audio.createGain();
        bus.gain.value = .60;
        // Soft ceiling for overlapping taps and drags. No compressor lookahead.
        const limit = audio.createWaveShaper();
        limit.curve = Float32Array.from({length: 1025}, (_, i) =>
          .41 * Math.tanh((i / 512 - 1) / .41));
        bus.connect(limit);
        limit.connect(audio.destination);
      }
      if (audio.state !== 'running') audio.resume().catch(() => {});
    } catch {
      // A blocked audio device must never block styling.
      audio = null;
    }
  }

  function setMuted(value) {
    muted = !!value;
    if (!muted) unlock();
    if (!audio || audio.state === 'closed') return;
    const now = audio.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(muted ? 0 : .60, now, .004);
    if (muted) {
      last.clear();
      for (const source of playing) source.stop(now + .018);
    }
  }

  // Each voice owns its envelope and nodes. All scheduling is on the audio
  // clock, including the second shutter click and delayed bubbles.
  function voice(t, duration, from, to, volume, attack, type, q) {
    const source = type === 'air' ? audio.createBufferSource() : audio.createOscillator();
    const envelope = audio.createGain();
    let pitch;
    if (type === 'air') {
      source.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q;
      source.connect(filter);
      filter.connect(envelope);
      pitch = filter.frequency;
    } else {
      source.type = type;
      source.connect(envelope);
      pitch = source.frequency;
    }
    pitch.setValueAtTime(from, t);
    pitch.exponentialRampToValueAtTime(to, t + duration * .78);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(volume, t + attack);
    envelope.gain.exponentialRampToValueAtTime(.00005, t + duration);
    envelope.connect(bus);
    playing.add(source);
    source.onended = () => {
      playing.delete(source);
      source.disconnect();
      envelope.disconnect();
    };
    source.start(t, type === 'air' ? Math.random() * .25 : 0);
    source.stop(t + duration);
  }

  function play(name) {
    if (muted || document.hidden) return;
    if (!audio || audio.state !== 'running') unlock();
    if (!audio) return;
    const now = audio.currentTime;
    if (now - last.get(name) < (gap[name] || .07)) return;
    last.set(name, now);
    const variation = .96 + Math.random() * .08;
    const tone = (delay, duration, from, to, level, attack = .005, type = 'sine') =>
      voice(now + delay, duration, from * variation, to * variation, level, attack, type);
    const air = (delay, duration, from, to, level, attack = .01, q = .85) =>
      voice(now + delay, duration, from, to, level, attack, 'air', q);
    const bubble = (delay, hz, level = .19) => {
      tone(delay, .108, hz, hz * 2.6, level);
      tone(delay, .042, hz * 1.5, hz * .65, level * .28);
    };
    const snap = (delay, hz, level) => {
      air(delay, .056, 2650, 980, level * 1.55, .002);
      tone(delay, .075, hz, hz * .57, level, .002, 'triangle');
    };

    switch (name) {
      case 'tap':
        bubble(0, 415);
        break;
      case 'switch':
        air(0, .26, 550, 2800, .29, .055);
        bubble(.016, 278);
        bubble(.082, 556, .15);
        break;
      case 'cut':
        // Shearing fibres followed by the handles meeting and a blade ping.
        air(0, .109, 1700, 4350, .50, .029, 1.1);
        air(.027, .086, 3800, 1900, .26, .011);
        snap(.051, 502, .13);
        tone(.052, .079, 2400, 2310, .037, .002);
        break;
      case 'grow':
        air(0, .22, 680, 1350, .19, .032);
        bubble(0, 315, .16);
        tone(.038, .23, 695, 1820, .078, .031);
        tone(.085, .20, 1560, 2370, .033);
        break;
      case 'brush':
        // Two overlapping strokes of fibres, plus a short uneven rake of teeth.
        air(0, .263, 2420*variation, 1070, .23, .045, 1.25);
        air(.018, .247, 1190*variation, 505, .33, .055, 1.1);
        for(let i=0;i<7;i++){
          const t=i*.016+Math.random()*.006, hz=1590-i*119+Math.random()*180;
          air(t, .045, hz, hz*.61, .155 + Math.random()*.04, .005, 1.8);
        }
        break;
      case 'powder':
        // A velvety brush settling on the cheek.
        air(0, .135, 980, 470, .29, .016, .9);
        air(.01, .196, 2900, 1670, .131, .03, .82);
        air(.076, .181, 1340, 750, .215, .029, 1.15);
        break;
      case 'gloss':
        // A small wet glide, then the brush lifts.
        air(0, .19, 1140, 780, .19, .029);
        tone(.013, .117, 290, 560, .073, .027);
        bubble(.086, 367, .07);
        break;
      case 'twinkle':
        // A single glass shimmer with short inharmonic reflections.
        air(0, .12, 2330, 3900, .074, .016, 1.15);
        tone(.003, .33, 1570, 1584, .057, .006);
        tone(.017, .21, 2785, 2840, .025, .008);
        tone(.069, .31, 2118, 2185, .044, .006);
        break;
      case 'purr':
        // A quiet, breathy exhale after a slow comb through the hair.
        air(0, .43, 870, 520, .19, .074, 2.45);
        air(.018, .44, 1250, 970, .153, .077, 3.3);
        air(.022, .42, 2880, 1850, .067, .082, 2);
        break;
      case 'curl':
        tone(0, .14, 410, 1090, .132, .024);
        tone(.060, .19, 927, 335, .14, .013);
        air(.025, .23, 1300, 3300, .20, .044);
        break;
      case 'dye':
        air(0, .25, 3200, 1600, .29, .025, .97);
        bubble(.005, 340, .145);
        bubble(.06, 620, .087);
        break;
      case 'foam':
        air(0, .29, 1230, 2100, .25, .04);
        for (let i = 0; i < 4; ++i)
          bubble(.042 * i, 250 + Math.random() * 540, .13 - i * .021);
        break;
      case 'rinse':
        air(0, .42, 2270, 1520, .27, .055);
        air(.025, .35, 510, 970, .20, .091);
        for (let i = 0; i < 6; ++i) {
          const hz = 480 + Math.random() * 750;
          tone(.031 * i, .060, hz, hz * 1.8, .036);
        }
        break;
      case 'dry':
        air(0, .48, 690, 880, .38, .087, .56);
        air(0, .44, 1470, 1080, .20, .065);
        tone(0, .39, 190, 220, .041, .070, 'triangle');
        break;
      case 'paint':
        air(0, .18, 880, 1910, .28, .022);
        tone(.012, .13, 305, 515, .094, .014);
        break;
      case 'gem':
        snap(0, 610, .12);
        tone(.008, .38, 1290, 1305, .091);
        tone(.052, .29, 2130, 2160, .034);
        break;
      case 'wipe':
        air(0, .28, 920, 365, .42, .034, .68);
        air(.083, .155, 415, 1630, .28, .018);
        break;
      case 'clip':
        snap(0, 565, .17);
        snap(.032, 788, .105);
        tone(.04, .25, 1470, 1485, .062);
        break;
      case 'undo':
        tone(0, .19, 868, 251, .16, .017);
        air(.005, .22, 1650, 480, .32, .021);
        break;
      case 'reset':
        air(0, .35, 450, 2960, .48, .063);
        bubble(.057, 530);
        bubble(.151, 295);
        break;
      case 'done':
        // A puff of confetti and freely scattered glitter.
        air(0, .40, 790, 3760, .38, .060);
        bubble(.012, 238, .23);
        bubble(.078, 470);
        for (let i = 0; i < 8; ++i) {
          const hz = 950 + 150 * i + Math.random() * 275;
          tone(.10 + Math.random() * .32, .32, hz, hz * 1.055, .057);
        }
        break;
      case 'photo':
        snap(0, 385, .21);
        air(.01, .105, 1140, 4090, .47, .014);
        snap(.103, 250, .18);
        break;
      case 'pet':
        // A soft squeak with a rounded second harmonic.
        for (const n of [1, 2]) {
          tone(0, .183, 404 * n, 754 * n, .143 / (n * n), .043);
          tone(.093, .24, 670 * n, 397 * n, .139 / (n * n), .031);
        }
        break;
    }
  }

  window.SalonSound = Object.freeze({unlock, play, setMuted});
})();
