/*
 * Julemusik syntetiseret i browseren med Web Audio.
 * Kun gamle, ophavsretsfrie melodier. Ingen lydfiler.
 * Noder skrives som "NODE/slag", fx "E5/1" eller "R/2" (pause).
 */
window.Music = (() => {
  const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const freq = (n) => {
    const m = /^([A-G][#b]?)(\d)$/.exec(n);
    if (!m) return 440;
    const midi = (parseInt(m[2], 10) + 1) * 12 + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  };
  const parse = (str) =>
    str.trim().split(/\s+/).map((tok) => {
      const [n, d] = tok.split('/');
      return { n, d: d ? parseFloat(d) : 1 };
    });

  const SONGS = {
    // Jingle Bells (James Lord Pierpont, 1857)
    jingle: `
      E5/1 E5/1 E5/2 E5/1 E5/1 E5/2 E5/1 G5/1 C5/1.5 D5/0.5 E5/4
      F5/1 F5/1 F5/1.5 F5/0.5 F5/1 E5/1 E5/1 E5/0.5 E5/0.5 E5/1 D5/1 D5/1 E5/1 D5/2 G5/2
      E5/1 E5/1 E5/2 E5/1 E5/1 E5/2 E5/1 G5/1 C5/1.5 D5/0.5 E5/4
      F5/1 F5/1 F5/1.5 F5/0.5 F5/1 E5/1 E5/1 E5/0.5 E5/0.5 G5/1 G5/1 F5/1 D5/1 C5/4`,
    // Deck the Halls (traditionel walisisk)
    deck: `
      G5/1.5 F5/0.5 E5/1 D5/1 C5/1 D5/1 E5/1 C5/1 D5/0.5 E5/0.5 F5/0.5 D5/0.5 E5/1.5 D5/0.5 C5/1 B4/1 C5/2 R/2
      G5/1.5 F5/0.5 E5/1 D5/1 C5/1 D5/1 E5/1 C5/1 D5/0.5 E5/0.5 F5/0.5 D5/0.5 E5/1.5 D5/0.5 C5/1 B4/1 C5/2 R/2
      D5/1.5 E5/0.5 F5/1 D5/1 E5/1.5 F5/0.5 G5/1 D5/1 E5/0.5 F#5/0.5 G5/1 A5/0.5 B5/0.5 C6/1 B5/1 A5/1 G5/2 R/2
      G5/1.5 F5/0.5 E5/1 D5/1 C5/1 D5/1 E5/1 C5/1 A5/0.5 A5/0.5 A5/0.5 A5/0.5 G5/1.5 F5/0.5 E5/1 D5/1 C5/2`,
    // We Wish You a Merry Christmas (traditionel engelsk)
    wish: `
      G4/1 C5/1 C5/0.5 D5/0.5 C5/0.5 B4/0.5 A4/1 A4/1 A4/1 D5/1 D5/0.5 E5/0.5 D5/0.5 C5/0.5 B4/1 G4/1 G4/1
      E5/1 E5/0.5 F5/0.5 E5/0.5 D5/0.5 C5/1 A4/1 G4/0.5 G4/0.5 A4/1 D5/1 B4/1 C5/2
      G4/1 C5/1 C5/1 C5/1 B4/2 B4/1 C5/1 B4/1 A4/1 G4/2 D5/1 E5/1 D5/1 C5/1 G5/1 G4/1 G4/0.5 G4/0.5 A4/1 D5/1 B4/1 C5/3`,
    // Glade jul / Stille nat (Franz Xaver Gruber, 1818)
    silent: `
      G4/1.5 A4/0.5 G4/1 E4/3 G4/1.5 A4/0.5 G4/1 E4/3 D5/2 D5/1 B4/3 C5/2 C5/1 G4/3
      A4/2 A4/1 C5/1.5 B4/0.5 A4/1 G4/1.5 A4/0.5 G4/1 E4/3 A4/2 A4/1 C5/1.5 B4/0.5 A4/1 G4/1.5 A4/0.5 G4/1 E4/3
      D5/2 D5/1 F5/1.5 D5/0.5 B4/1 C5/3 E5/3 C5/1 G4/1 E4/1 G4/1.5 F4/0.5 D4/1 C4/6`,
    // Original, uhyggelig AI-melodi
    ai: `
      A3/0.5 C4/0.5 E4/0.5 A4/0.5 G#4/0.5 E4/0.5 B3/0.5 E4/0.5
      F3/0.5 A3/0.5 C4/0.5 F4/0.5 E4/0.5 C4/0.5 B3/0.5 G#3/0.5`,
  };

  const TRACKS = {
    jingle: { song: 'jingle', bpm: 180, voice: 'bell', bells: true, bar: 4 },
    jingleFast: { song: 'jingle', bpm: 236, voice: 'bell', bells: true, bar: 4 },
    deck: { song: 'deck', bpm: 140, voice: 'bell', bells: false, bar: 4 },
    wish: { song: 'wish', bpm: 168, voice: 'bell', bells: true, bar: 3 },
    silent: { song: 'silent', bpm: 84, voice: 'box', bells: false, bar: 3 },
    ai: { song: 'ai', bpm: 104, voice: 'synth', bells: false, bar: 4 },
  };

  let ctx = null, master, musicBus, sfxBus, noiseBuf;
  let wanted = null, playing = null, timer = null, trackGain = null;
  let muted = false, volume = 0.6;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.32;
    musicBus.connect(master);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.7;
    sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolume();
    if (wanted) start(wanted);
  }

  function applyVolume() {
    if (!master) return;
    master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.05);
  }

  // ---------- lydkilder ----------
  function tone(f, t, { type = 'sine', gain = 0.3, attack = 0.005, decay = 0.8, dest, filter, slideTo } = {}) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + attack + decay);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    if (filter) {
      const fl = ctx.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = filter;
      o.connect(fl);
      fl.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(dest || sfxBus);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  function bell(f, t, dur, dest, gain = 0.5) {
    const decay = Math.min(1.6, Math.max(0.45, dur * 1.8));
    [[1, 1], [2, 0.35], [3, 0.12], [4.2, 0.06]].forEach(([mult, amp], k) => {
      tone(f * mult, t, { gain: gain * amp, decay: decay / (1 + k * 0.8), dest });
    });
  }

  function voice(kind, f, t, dur, dest) {
    if (kind === 'bell') bell(f, t, dur, dest, 0.45);
    else if (kind === 'box') {
      tone(f, t, { gain: 0.4, decay: Math.max(1.2, dur * 1.2), dest });
      tone(f * 2, t, { gain: 0.08, decay: 0.6, dest });
      tone(f * 5.4, t, { gain: 0.02, decay: 0.25, dest });
    } else if (kind === 'synth') {
      tone(f, t, { type: 'square', gain: 0.07, attack: 0.02, decay: dur * 1.4, filter: 900, dest });
      tone(f / 2, t, { type: 'sine', gain: 0.18, attack: 0.02, decay: dur * 1.6, dest });
    }
  }

  function noise(t, { gain = 0.1, decay = 0.07, hp = 6000, lp, dest } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    let node = src;
    if (hp) {
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = hp;
      node.connect(f);
      node = f;
    }
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      node.connect(f);
      node = f;
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    node.connect(g);
    g.connect(dest || sfxBus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + decay + 0.05);
  }

  // ---------- musik-sequencer ----------
  function play(name) {
    wanted = name || null;
    if (!ctx) return;
    if (playing === wanted) return;
    stopTrack();
    if (wanted) start(wanted);
  }

  function stopTrack() {
    if (timer) clearInterval(timer);
    timer = null;
    if (trackGain) {
      const g = trackGain;
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      setTimeout(() => g.disconnect(), 1500);
    }
    trackGain = null;
    playing = null;
  }

  function stop() {
    wanted = null;
    if (ctx) stopTrack();
  }

  function start(name) {
    const tr = TRACKS[name];
    if (!tr) return;
    playing = name;
    const notes = parse(SONGS[tr.song]);
    const g = ctx.createGain();
    g.connect(musicBus);
    trackGain = g;
    const spb = 60 / tr.bpm;
    let idx = 0, beat = 0;
    let t = ctx.currentTime + 0.15;
    let beatT = t;
    timer = setInterval(() => {
      if (ctx.state !== 'running') return;
      // Hvis fanen har været i baggrunden, spring frem i stedet for at spille alt på én gang
      if (t < ctx.currentTime - 0.05) {
        t = ctx.currentTime + 0.05;
        beatT = t;
      }
      while (t < ctx.currentTime + 0.3) {
        const nt = notes[idx];
        const dur = nt.d * spb;
        if (nt.n !== 'R') voice(tr.voice, freq(nt.n), t, dur, g);
        if (tr.bells) {
          while (beatT < t + dur - 1e-6) {
            const accent = beat % tr.bar === 0;
            noise(beatT, { gain: accent ? 0.09 : 0.045, decay: 0.08, dest: g });
            beatT += spb;
            beat++;
          }
        }
        t += dur;
        idx++;
        if (idx >= notes.length) {
          idx = 0;
          beat = 0;
          t += spb * 2;
          beatT = t;
        }
      }
    }, 30);
  }

  // ---------- lydeffekter ----------
  function sfx(name) {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.01;
    switch (name) {
      case 'ding':
        bell(freq('E6'), t, 0.3, sfxBus, 0.5);
        bell(freq('B6'), t + 0.12, 0.5, sfxBus, 0.45);
        break;
      case 'pop':
        tone(660, t, { gain: 0.2, decay: 0.1, slideTo: 990 });
        break;
      case 'unpop':
        tone(660, t, { gain: 0.15, decay: 0.1, slideTo: 440 });
        break;
      case 'tick':
        tone(1200, t, { type: 'square', gain: 0.05, decay: 0.03, filter: 3000 });
        break;
      case 'go':
        bell(freq('C6'), t, 0.2, sfxBus, 0.4);
        bell(freq('G6'), t + 0.08, 0.3, sfxBus, 0.4);
        break;
      case 'timeup':
        ['G5', 'E5', 'C5'].forEach((n, k) => bell(freq(n), t + k * 0.15, 0.4, sfxBus, 0.5));
        break;
      case 'hallucinate':
        sfx('glitch');
        tone(320, t + 0.35, { type: 'sawtooth', gain: 0.18, attack: 0.01, decay: 0.35, filter: 1400, slideTo: 260 });
        tone(260, t + 0.75, { type: 'sawtooth', gain: 0.18, attack: 0.01, decay: 0.7, filter: 1400, slideTo: 150 });
        break;
      case 'glitch':
        for (let k = 0; k < 10; k++) {
          tone(200 + Math.random() * 2200, t + k * 0.035, { type: 'square', gain: 0.06, attack: 0.002, decay: 0.03 });
        }
        break;
      case 'fanfareSmall':
        ['G5', 'C6', 'E6'].forEach((n, k) => bell(freq(n), t + k * 0.12, 0.5, sfxBus, 0.5));
        break;
      case 'fanfare':
        ['C5', 'E5', 'G5', 'C6'].forEach((n, k) => bell(freq(n), t + k * 0.13, 0.4, sfxBus, 0.5));
        ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n) => bell(freq(n), t + 0.65, 1.2, sfxBus, 0.35));
        for (let k = 0; k < 8; k++) noise(t + 0.65 + k * 0.11, { gain: 0.08, decay: 0.09 });
        break;
      case 'drumroll':
        for (let k = 0; k < 66; k++) {
          noise(t + k * 0.045, { gain: 0.03 + (k / 66) * 0.2, decay: 0.05, hp: 200, lp: 1800 });
        }
        noise(t + 3.0, { gain: 0.35, decay: 1.4, hp: 2500 });
        break;
      default:
        break;
    }
  }

  return {
    unlock,
    play,
    stop,
    sfx,
    setMuted(m) { muted = !!m; applyVolume(); },
    setVolume(v) { volume = Math.max(0, Math.min(1, Number(v))); applyVolume(); },
  };
})();
