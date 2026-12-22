export function createBullitsAudio(settings = {}) {
  let context = null;
  let master = null;
  let noiseBuffer = null;

  let skatingClock = 0;

  function unlock() {
    if (
      settings.sound === false ||
      settings.sound === 0
    ) {
      return;
    }

    try {
      if (!context) {
        const AudioContext =
          window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        context = new AudioContext();

        master = context.createGain();

        let volume = Number(settings.volume ?? 70);

        if (!Number.isFinite(volume)) volume = 70;

        if (volume > 1) volume /= 100;

        master.gain.value =
          Math.max(0, Math.min(1, volume)) * 0.65;

        master.connect(context.destination);

        noiseBuffer = context.createBuffer(
          1,
          context.sampleRate * 3,
          context.sampleRate
        );

        const data = noiseBuffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }

      if (context.state === "suspended") {
        context.resume().catch(() => {});
      }
    } catch {
      context = null;
    }
  }

  function tone(
    frequency,
    duration,
    volume,
    endFrequency = frequency,
    type = "sine",
    delay = 0
  ) {
    if (!context || !master) return;

    const now = context.currentTime + delay;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(frequency, now);

    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      now + duration
    );

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, volume),
      now + 0.009
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration
    );

    oscillator.connect(gain);
    gain.connect(master);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function noise(duration, volume, frequency, delay = 0) {
    if (!context || !noiseBuffer || !master) return;

    const now = context.currentTime + delay;

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    source.buffer = noiseBuffer;

    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 0.75;

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
      volume,
      now + Math.min(duration * 0.2, 0.12)
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    source.start(now);
    source.stop(now + duration);
  }

  function play(type, value) {
    if (!context) return;

    switch (type) {
      case "whistle":
        tone(1850, 0.35, 0.12, 2550);
        tone(2310, 0.29, 0.055, 2670);
        break;

      case "shot":
        noise(0.15, 0.52, 1900);
        tone(230, 0.11, 0.27, 65, "triangle");
        break;

      case "save":
        noise(0.23, 0.33, 760);
        tone(125, 0.19, 0.18, 55, "triangle");
        break;

      case "saveAction":
        noise(0.24, 0.14, 1250);
        break;

      case "post":
        tone(1380, 0.65, 0.19, 1300);
        tone(2010, 0.48, 0.1, 1950);
        break;

      case "board":
        noise(0.21, 0.32, 560);
        tone(115, 0.18, 0.19, 56);
        break;

      case "loosePuck":
        noise(0.12, 0.2, 1500);
        break;

      case "goal":
        if (value?.player) {
          noise(2.6, 0.28, 730);
          noise(2.2, 0.2, 1600, 0.1);

          tone(164, 1.45, 0.14, 164, "sawtooth");
          tone(246, 1.4, 0.09, 246, "sawtooth");

          tone(164, 1.1, 0.11, 164, "sawtooth", 1.4);
        } else {
          noise(0.85, 0.09, 620);
        }

        break;

      case "outcome":
        tone(2050, 0.18, 0.065, 2450, "sine", 0.22);
        break;
    }
  }

  return {
    unlock,
    play,

    update(dt, speed) {
      skatingClock -= dt;

      if (speed > 1.1 && skatingClock <= 0) {
        noise(
          0.22,
          Math.min(0.1, speed * 0.009),
          2600
        );

        skatingClock = Math.max(
          0.22,
          0.6 - speed * 0.042
        );
      }
    },

    destroy() {
      if (context) {
        context.close().catch(() => {});
      }

      context = null;
      master = null;
      noiseBuffer = null;
    }
  };
}
