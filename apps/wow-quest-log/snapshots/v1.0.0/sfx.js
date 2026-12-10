/**
 * sfx.js - 魔兽世界风格史诗交响铜管、定音鼓、竖琴泛音与金币音效引擎（WebAudio 实时合成）
 */
export class WowSoundEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            this.muted = localStorage.getItem("wow_quest_muted") === "1";
        } catch (_) {}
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

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem("wow_quest_muted", this.muted ? "1" : "0");
        } catch (_) {}
        if (!this.muted) this.playObjectiveTick();
        return this.muted;
    }

    _playVoice(freq, startOffset, duration, { type = "sawtooth", gain = 0.12, attack = 0.02, filterFreq = 2400 } = {}) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(filterFreq, now);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
    }

    _playDrumBoom(startOffset = 0, gain = 0.32) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.55);
    }

    playQuestOpen() {
        this._playVoice(392.0, 0, 0.16, { type: "triangle", gain: 0.08 });
        this._playVoice(523.25, 0.06, 0.22, { type: "sine", gain: 0.08 });
    }

    playQuestAccept() {
        this._playDrumBoom(0, 0.26);
        this._playVoice(293.66, 0.03, 0.24, { type: "sawtooth", gain: 0.10, filterFreq: 1800 });
        this._playVoice(392.00, 0.15, 0.48, { type: "sawtooth", gain: 0.13, filterFreq: 2100 });
        this._playVoice(587.33, 0.17, 0.46, { type: "triangle", gain: 0.08 });
    }

    playObjectiveTick() {
        this._playVoice(659.25, 0, 0.11, { type: "triangle", gain: 0.09, attack: 0.005 });
        this._playVoice(880.0, 0.05, 0.16, { type: "sine", gain: 0.08, attack: 0.005 });
    }

    playQuestTurnIn() {
        // Epic WoW Quest Turn-In Fanfare: Timpani + French Horn Fifths + Heroic Brass Major Chord + Harp Shimmer + Coins
        this._playDrumBoom(0.0, 0.34);
        this._playDrumBoom(0.32, 0.38);

        // Brass fanfare motif (C4 -> G4 -> C5 + E5 + G5 glorious sustain)
        const brass = [
            [261.63, 0.00, 0.18, 0.12],
            [392.00, 0.14, 0.18, 0.13],
            [523.25, 0.30, 0.95, 0.15],
            [659.25, 0.32, 0.92, 0.12],
            [783.99, 0.34, 0.90, 0.11],
            [261.63, 0.30, 0.95, 0.14]
        ];
        for (const [f, t, d, g] of brass) {
            this._playVoice(f, t, d, { type: "sawtooth", gain: g, attack: 0.025, filterFreq: 2600 });
        }

        // Golden light harp shimmer arpeggio
        const harp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        harp.forEach((f, idx) => {
            this._playVoice(f, 0.34 + idx * 0.055, 0.55, { type: "sine", gain: 0.055, attack: 0.008, filterFreq: 4500 });
        });

        // Gold coins clink at the tail
        this._playVoice(1760, 0.72, 0.12, { type: "sine", gain: 0.06, attack: 0.003, filterFreq: 5000 });
        this._playVoice(2093, 0.79, 0.16, { type: "sine", gain: 0.06, attack: 0.003, filterFreq: 5000 });
    }

    playLevelUp() {
        // Iconic WoW Level-Up Thunderous Golden Ascension Chord!
        this._playDrumBoom(0.0, 0.42);
        this._playDrumBoom(0.24, 0.36);
        this._playDrumBoom(0.48, 0.45);

        // Rising heroic fanfare D4 -> A4 -> D5 -> F#5 -> A5
        const fanfare = [
            [293.66, 0.00, 0.22, 0.14],
            [440.00, 0.16, 0.22, 0.15],
            [587.33, 0.32, 0.24, 0.16],
            [739.99, 0.48, 1.25, 0.15],
            [880.00, 0.50, 1.25, 0.14],
            [587.33, 0.48, 1.25, 0.16],
            [293.66, 0.48, 1.25, 0.16]
        ];
        for (const [f, t, d, g] of fanfare) {
            this._playVoice(f, t, d, { type: "sawtooth", gain: g, attack: 0.03, filterFreq: 3000 });
        }

        // Celestial golden chime cascade
        const chimes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0, 2349.32];
        chimes.forEach((f, i) => {
            this._playVoice(f, 0.50 + i * 0.05, 0.75, { type: "triangle", gain: 0.065, attack: 0.006, filterFreq: 6000 });
        });
    }

    playRedeemLoot() {
        this._playVoice(1046.5, 0.0, 0.12, { type: "sine", gain: 0.1, attack: 0.004, filterFreq: 4800 });
        this._playVoice(1318.5, 0.07, 0.14, { type: "sine", gain: 0.1, attack: 0.004, filterFreq: 4800 });
        this._playVoice(1567.98, 0.15, 0.42, { type: "triangle", gain: 0.12, attack: 0.01, filterFreq: 4800 });
    }
}
