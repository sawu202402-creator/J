/**
 * sfx.js - 《艾泽拉斯·闪金镇委托录》魔兽世界（World of Warcraft）闪金镇狮王之傲旅馆中世纪鲁特琴/竖琴与长笛温馨酒馆配乐 + 史诗铜管交响升级音效引擎
 */
export class CozyForestAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.bgmPlaying = false;
        this.wantBgm = true;
        this.currentScene = "yard"; // "yard" (闪金镇外·艾尔文溪畔) | "cabin" (狮王之傲旅馆大厅)
        this._bgmTimer = null;
        this._stepIndex = 0;
        this._ambienceNode = null;
        this._ambienceGain = null;

        try {
            this.muted = localStorage.getItem("wow_goldshire_muted") === "1";
            const savedBgm = localStorage.getItem("wow_goldshire_bgm");
            if (savedBgm === "0") this.wantBgm = false;
        } catch (_) {}

        this._bindAutoUnlock();
    }

    _bindAutoUnlock() {
        const unlock = () => {
            if (!this.muted && this.wantBgm && !this.bgmPlaying) {
                this.startBgm();
            } else if (this.ctx && this.ctx.state === "suspended" && !this.muted) {
                this.ctx.resume().catch(() => {});
            }
        };
        window.addEventListener("pointerdown", unlock, { passive: true });
        window.addEventListener("keydown", unlock, { passive: true });
    }

    _ensureCtx() {
        if (this.muted) return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    setSceneAmbience(scene) {
        this.currentScene = scene === "cabin" ? "cabin" : "yard";
        if (this._ambienceGain && this.ctx) {
            // Outdoors: Elwynn brook breeze; Indoors: warm tavern hearth crackle murmur
            const target = (this.bgmPlaying && !this.muted)
                ? (this.currentScene === "yard" ? 0.015 : 0.010)
                : 0.001;
            this._ambienceGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
        }
    }

    toggleBgm() {
        if (this.bgmPlaying) {
            this.wantBgm = false;
            this.stopBgm();
        } else {
            this.muted = false;
            this.wantBgm = true;
            try { localStorage.setItem("wow_goldshire_muted", "0"); } catch (_) {}
            this.startBgm();
        }
        try {
            localStorage.setItem("wow_goldshire_bgm", this.wantBgm ? "1" : "0");
        } catch (_) {}
        return this.bgmPlaying;
    }

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem("wow_goldshire_muted", this.muted ? "1" : "0");
        } catch (_) {}
        if (this.muted) {
            this.stopBgm();
        } else if (this.wantBgm) {
            this.startBgm();
        }
        return this.muted;
    }

    startBgm() {
        if (this.muted || this.bgmPlaying) return;
        const ctx = this._ensureCtx();
        if (!ctx) return;

        this.bgmPlaying = true;
        this._startTavernAmbience(ctx);

        // Classic Goldshire Lion's Pride Inn Medieval Bard Lute & Flute Progression (D Dorian: Dm -> C -> G/B -> Dm -> F -> C -> Am -> Dm)
        const chords = [
            [146.83, 220.00, 293.66, 349.23], // Dm
            [130.81, 196.00, 261.63, 329.63], // C
            [123.47, 196.00, 246.94, 293.66], // G/B
            [146.83, 220.00, 293.66, 440.00], // Dm
            [174.61, 261.63, 349.23, 440.00], // F
            [130.81, 196.00, 261.63, 392.00], // C
            [110.00, 220.00, 261.63, 329.63], // Am
            [146.83, 220.00, 293.66, 349.23]  // Dm
        ];

        // Dorian Wooden Flute / Harp Melody Notes (D5, E5, F5, G5, A5, C6)
        const fluteNotes = [587.33, 659.25, 698.46, 783.99, 880.00, 698.46, 659.25, 587.33];

        const tickStep = () => {
            if (!this.bgmPlaying || this.muted) return;
            const step = this._stepIndex++;
            const chord = chords[Math.floor(step / 6) % chords.length];
            const beatIn6 = step % 6; // 6/8 medieval tavern jig/ballad meter!

            // Plucked Medieval Lute & Celtic Harp Arpeggio
            const pattern = [0, 1, 2, 3, 2, 1];
            const noteFreq = chord[pattern[beatIn6]];
            this._playLutePluck(noteFreq, 0, 0.82, { gain: 0.044 });

            if (beatIn6 === 0) {
                // Warm low lute bass string
                this._playLutePluck(chord[0] * 0.5, 0, 1.55, { gain: 0.05 });
            }

            // Wooden Tavern Flute breathy melody on beats 0 & 3
            if (beatIn6 === 0 || (beatIn6 === 3 && step % 12 === 3)) {
                const fNote = fluteNotes[Math.floor(step / 3) % fluteNotes.length];
                this._playFluteNote(fNote, 0.08, 0.92, 0.026);
            }
        };

        tickStep();
        this._bgmTimer = setInterval(tickStep, 430);
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this._bgmTimer) {
            clearInterval(this._bgmTimer);
            this._bgmTimer = null;
        }
        if (this._ambienceNode) {
            try { this._ambienceNode.stop(); } catch (_) {}
            this._ambienceNode = null;
            this._ambienceGain = null;
        }
    }

    _startTavernAmbience(ctx) {
        if (this._ambienceNode) return;
        try {
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.997 * b0 + white * 0.028;
                b1 = 0.985 * b1 + white * 0.031;
                b2 = 0.950 * b2 + white * 0.045;
                data[i] = (b0 + b1 + b2) * 0.24;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(520, ctx.currentTime);
            filter.Q.setValueAtTime(0.8, ctx.currentTime);

            const g = ctx.createGain();
            g.gain.setValueAtTime(this.currentScene === "yard" ? 0.015 : 0.010, ctx.currentTime);

            noise.connect(filter);
            filter.connect(g);
            g.connect(ctx.destination);
            noise.start();
            this._ambienceNode = noise;
            this._ambienceGain = g;
        } catch (_) {}
    }

    _playLutePluck(freq, startOffset, duration, { gain = 0.06 } = {}) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1950, now);
        filter.frequency.exponentialRampToValueAtTime(620, now + duration);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
    }

    _playFluteNote(freq, startOffset, duration, gain = 0.026) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
    }

    _playBrassHorn(freq, startOffset, duration, gain = 0.12) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1550, now);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.05);
    }

    playQuestOpen() {
        this._playLutePluck(392.00, 0, 0.22, { gain: 0.09 });
        this._playLutePluck(587.33, 0.06, 0.28, { gain: 0.09 });
    }

    playQuestAccept() {
        // Classic WoW Parchment Seal & War-Drum Thump
        this._playBrassHorn(146.83, 0.00, 0.26, 0.11);
        this._playBrassHorn(220.00, 0.11, 0.28, 0.12);
        this._playBrassHorn(293.66, 0.22, 0.55, 0.14);
    }

    playObjectiveTick() {
        this._playLutePluck(659.25, 0, 0.14, { gain: 0.09 });
        this._playLutePluck(880.00, 0.05, 0.20, { gain: 0.09 });
    }

    playQuestTurnIn() {
        // Iconic WoW Quest Completed Stormwind Brass Horn Fanfare!
        const horns = [
            [293.66, 0.00, 0.20, 0.13],
            [440.00, 0.13, 0.20, 0.13],
            [587.33, 0.26, 0.22, 0.14],
            [739.99, 0.40, 0.95, 0.16],
            [440.00, 0.40, 0.95, 0.12],
            [293.66, 0.40, 0.95, 0.13]
        ];
        for (const [f, t, d, g] of horns) {
            this._playBrassHorn(f, t, d, g);
        }
        [1174.66, 1479.98, 1760.0].forEach((f, i) => {
            this._playFluteNote(f, 0.42 + i * 0.07, 0.5, 0.06);
        });
    }

    playLevelUp() {
        // Grand WoW Golden Pillar Level-Up Orchestral Brass Ascension!
        const brass = [
            [220.00, 0.00, 0.22, 0.14],
            [329.63, 0.14, 0.22, 0.14],
            [440.00, 0.28, 0.24, 0.15],
            [554.37, 0.44, 1.25, 0.16],
            [659.25, 0.45, 1.25, 0.14],
            [880.00, 0.46, 1.25, 0.16],
            [220.00, 0.44, 1.25, 0.15]
        ];
        for (const [f, t, d, g] of brass) {
            this._playBrassHorn(f, t, d, g);
        }
        [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
            this._playFluteNote(f, 0.48 + i * 0.06, 0.7, 0.07);
        });
    }

    playRedeemLoot() {
        this._playLutePluck(880.0, 0.0, 0.18, { gain: 0.11 });
        this._playLutePluck(1174.66, 0.08, 0.20, { gain: 0.11 });
        this._playBrassHorn(587.33, 0.16, 0.52, 0.11);
    }
}
