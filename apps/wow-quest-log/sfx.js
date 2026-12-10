/**
 * sfx.js - 动森风（Animal Crossing）晴日午后温馨原声吉他/木琴背景音乐 + 溪水鸟鸣自然白噪音 + 振奋升级庆典音效引擎
 */
export class CozyForestAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.bgmPlaying = false;
        this.wantBgm = true;
        this.currentScene = "yard"; // "yard" | "cabin"
        this._bgmTimer = null;
        this._stepIndex = 0;
        this._creekNode = null;
        this._creekGain = null;

        try {
            this.muted = localStorage.getItem("cozy_forest_muted") === "1";
            const savedBgm = localStorage.getItem("cozy_forest_bgm");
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
        if (this._creekGain && this.ctx) {
            const target = (this.bgmPlaying && !this.muted && this.currentScene === "yard") ? 0.018 : 0.002;
            this._creekGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
        }
    }

    toggleBgm() {
        if (this.bgmPlaying) {
            this.wantBgm = false;
            this.stopBgm();
        } else {
            this.muted = false;
            this.wantBgm = true;
            try { localStorage.setItem("cozy_forest_muted", "0"); } catch (_) {}
            this.startBgm();
        }
        try {
            localStorage.setItem("cozy_forest_bgm", this.wantBgm ? "1" : "0");
        } catch (_) {}
        return this.bgmPlaying;
    }

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem("cozy_forest_muted", this.muted ? "1" : "0");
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
        this._startCreekAmbience(ctx);

        // Sunny Animal Crossing Afternoon Progression: Fmaj7 -> G6 -> Em7 -> Am7 -> Dm7 -> G7 -> Cmaj9 -> C6
        const chords = [
            [174.61, 220.00, 261.63, 329.63], // Fmaj7
            [196.00, 246.94, 293.66, 329.63], // G6
            [164.81, 196.00, 246.94, 293.66], // Em7
            [220.00, 261.63, 329.63, 392.00], // Am7
            [146.83, 220.00, 261.63, 349.23], // Dm7
            [196.00, 246.94, 349.23, 392.00], // G7
            [130.81, 196.00, 246.94, 293.66], // Cmaj9
            [130.81, 220.00, 261.63, 329.63]  // C6
        ];

        const melodyPool = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

        const tickStep = () => {
            if (!this.bgmPlaying || this.muted) return;
            const step = this._stepIndex++;
            const chord = chords[Math.floor(step / 4) % chords.length];
            const beatInBar = step % 4;

            // Warm acoustic guitar / ukulele plucked arpeggio
            const baseFreq = chord[beatInBar % chord.length];
            this._playPluck(baseFreq, 0, 0.72, { gain: 0.042, type: "triangle" });
            if (beatInBar === 0) {
                this._playPluck(chord[0] * 0.5, 0, 1.35, { gain: 0.045, type: "sine" });
            }

            // Gentle marimba / music-box off-beat melody
            if (beatInBar === 1 || (beatInBar === 3 && step % 8 === 3)) {
                const mNote = melodyPool[(step * 3 + beatInBar) % melodyPool.length];
                this._playPluck(mNote, 0.14, 0.55, { gain: 0.028, type: "sine" });
            }

            // Occasional sweet forest bluebird chirp outdoors in the sunny yard
            if (this.currentScene === "yard" && step % 14 === 5) {
                this._playBirdChirp();
            }
        };

        tickStep();
        this._bgmTimer = setInterval(tickStep, 620);
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this._bgmTimer) {
            clearInterval(this._bgmTimer);
            this._bgmTimer = null;
        }
        if (this._creekNode) {
            try { this._creekNode.stop(); } catch (_) {}
            this._creekNode = null;
            this._creekGain = null;
        }
    }

    _startCreekAmbience(ctx) {
        if (this._creekNode) return;
        try {
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.997 * b0 + white * 0.029;
                b1 = 0.985 * b1 + white * 0.032;
                b2 = 0.950 * b2 + white * 0.048;
                data[i] = (b0 + b1 + b2) * 0.25;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(680, ctx.currentTime);
            filter.Q.setValueAtTime(0.7, ctx.currentTime);

            const g = ctx.createGain();
            g.gain.setValueAtTime(this.currentScene === "yard" ? 0.018 : 0.002, ctx.currentTime);

            noise.connect(filter);
            filter.connect(g);
            g.connect(ctx.destination);
            noise.start();
            this._creekNode = noise;
            this._creekGain = g;
        } catch (_) {}
    }

    _playBirdChirp() {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.05;
        for (const [offset, f1, f2] of [[0, 1950, 2480], [0.14, 2100, 2680]]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(f1, now + offset);
            osc.frequency.exponentialRampToValueAtTime(f2, now + offset + 0.08);
            g.gain.setValueAtTime(0.0001, now + offset);
            g.gain.linearRampToValueAtTime(0.022, now + offset + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.11);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + offset);
            osc.stop(now + offset + 0.12);
        }
    }

    _playPluck(freq, startOffset, duration, { type = "triangle", gain = 0.08, attack = 0.012 } = {}) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2200, now);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
    }

    playQuestOpen() {
        this._playPluck(523.25, 0, 0.18, { type: "sine", gain: 0.09 });
        this._playPluck(659.25, 0.06, 0.24, { type: "triangle", gain: 0.09 });
    }

    playQuestAccept() {
        this._playPluck(392.00, 0.00, 0.22, { type: "triangle", gain: 0.11 });
        this._playPluck(523.25, 0.10, 0.24, { type: "triangle", gain: 0.12 });
        this._playPluck(659.25, 0.20, 0.45, { type: "triangle", gain: 0.13 });
    }

    playObjectiveTick() {
        this._playPluck(783.99, 0, 0.12, { type: "sine", gain: 0.09, attack: 0.005 });
        this._playPluck(1046.50, 0.05, 0.18, { type: "sine", gain: 0.09, attack: 0.005 });
    }

    playQuestTurnIn() {
        // Uplifting Animal Crossing + Golden Celebration Fanfare!
        const notes = [
            [392.00, 0.00, 0.18, 0.14],
            [523.25, 0.11, 0.18, 0.14],
            [659.25, 0.22, 0.20, 0.15],
            [783.99, 0.34, 0.85, 0.16],
            [1046.50, 0.36, 0.88, 0.14],
            [523.25, 0.34, 0.85, 0.14]
        ];
        for (const [f, t, d, g] of notes) {
            this._playPluck(f, t, d, { type: "triangle", gain: g, attack: 0.015 });
        }
        const sparkles = [1046.5, 1318.5, 1567.98, 2093.0];
        sparkles.forEach((f, i) => {
            this._playPluck(f, 0.40 + i * 0.06, 0.45, { type: "sine", gain: 0.07, attack: 0.005 });
        });
    }

    playLevelUp() {
        // Grand Joyful Golden Ascension Fanfare!
        const chordSeq = [
            [440.00, 0.00, 0.20, 0.15],
            [554.37, 0.13, 0.20, 0.15],
            [659.25, 0.26, 0.22, 0.16],
            [880.00, 0.40, 1.15, 0.18],
            [1108.73, 0.42, 1.15, 0.14],
            [1318.51, 0.44, 1.15, 0.13],
            [440.00, 0.40, 1.15, 0.15]
        ];
        for (const [f, t, d, g] of chordSeq) {
            this._playPluck(f, t, d, { type: "triangle", gain: g, attack: 0.02 });
        }
        const chimes = [880, 1108.73, 1318.51, 1760, 2217.46];
        chimes.forEach((f, i) => {
            this._playPluck(f, 0.46 + i * 0.055, 0.65, { type: "sine", gain: 0.075, attack: 0.005 });
        });
    }

    playRedeemLoot() {
        this._playPluck(1046.5, 0.0, 0.14, { type: "sine", gain: 0.11, attack: 0.004 });
        this._playPluck(1318.5, 0.08, 0.16, { type: "sine", gain: 0.11, attack: 0.004 });
        this._playPluck(1567.98, 0.16, 0.48, { type: "triangle", gain: 0.13, attack: 0.008 });
    }
}
