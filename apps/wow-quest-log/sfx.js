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
        this.currentScene = (scene === "cabin" || scene === "home") ? scene : "yard";
        if (this._ambienceGain && this.ctx) {
            // Outdoors: Elwynn brook breeze; Cabin/Home: warm hearth crackle murmur
            const target = (this.bgmPlaying && !this.muted)
                ? (this.currentScene === "yard" ? 0.015 : 0.009)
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

    playTigerRoar() {
        // Majestic Night Elf Saber-Tooth Tiger low growl-roar + Elune silver chime!
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = "sawtooth";
        sub.type = "triangle";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(72, now + 0.62);
        sub.frequency.setValueAtTime(72, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.62);

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(360, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + 0.62);
        filter.Q.setValueAtTime(1.8, now);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.68);
        sub.stop(now + 0.68);

        this._playLutePluck(880.0, 0.10, 0.35, { gain: 0.06 });
        this._playLutePluck(1318.5, 0.18, 0.42, { gain: 0.06 });
    }

    playChairRelax(isLyingDown = true) {
        if (isLyingDown) {
            this._playLutePluck(349.23, 0.0, 0.38, { gain: 0.08 });
            this._playLutePluck(440.00, 0.08, 0.45, { gain: 0.08 });
            this._playFluteNote(523.25, 0.14, 0.55, 0.035);
        } else {
            this._playLutePluck(440.00, 0.0, 0.20, { gain: 0.08 });
            this._playLutePluck(587.33, 0.06, 0.24, { gain: 0.08 });
        }
    }

    playHeroJump() {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.065, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
    }

    /* ================= 3 Distinct Cat Vocalizations (2 Common + 1 Rare 5% Secret Sound!) ================= */

    _playCatVocalSyllable({
        fStart = 520,
        fPeak = 860,
        fEnd = 510,
        peakRatio = 0.36,
        startOffset = 0,
        duration = 0.52,
        vibratoHz = 6.5,
        vibratoDepth = 16,
        gain = 0.16
    } = {}) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const peakTime = now + duration * peakRatio;
        const endTime = now + duration;

        // Glottal cat voice carrier (sawtooth + triangle blend)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sawtooth";
        osc2.type = "triangle";

        for (const osc of [osc1, osc2]) {
            osc.frequency.setValueAtTime(fStart, now);
            osc.frequency.exponentialRampToValueAtTime(fPeak, peakTime);
            osc.frequency.exponentialRampToValueAtTime(fEnd, endTime);
        }
        osc2.detune.setValueAtTime(6, now);

        // Expressive feline vocal vibrato / trill LFO
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(vibratoHz, now);
        lfoGain.gain.setValueAtTime(vibratoDepth, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfoGain.connect(osc2.frequency);

        // Dual vocal tract formants ("M-ee-aa-ow" mouth opening & closing)
        const f1 = ctx.createBiquadFilter();
        f1.type = "bandpass";
        f1.Q.setValueAtTime(2.6, now);
        f1.frequency.setValueAtTime(540, now);
        f1.frequency.exponentialRampToValueAtTime(1180, peakTime);
        f1.frequency.exponentialRampToValueAtTime(640, endTime);

        const f2 = ctx.createBiquadFilter();
        f2.type = "peaking";
        f2.Q.setValueAtTime(3.2, now);
        f2.gain.setValueAtTime(9, now);
        f2.frequency.setValueAtTime(1450, now);
        f2.frequency.exponentialRampToValueAtTime(2350, peakTime);
        f2.frequency.exponentialRampToValueAtTime(1550, endTime);

        const mix = ctx.createGain();
        const g1 = ctx.createGain();
        const g2 = ctx.createGain();
        g1.gain.setValueAtTime(0.62, now);
        g2.gain.setValueAtTime(0.55, now);

        mix.gain.setValueAtTime(0.0001, now);
        mix.gain.linearRampToValueAtTime(gain, now + Math.min(0.055, duration * 0.22));
        mix.gain.setValueAtTime(gain * 0.92, peakTime);
        mix.gain.exponentialRampToValueAtTime(0.0001, endTime);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(f1);
        g2.connect(f1);
        f1.connect(f2);
        f2.connect(mix);
        mix.connect(ctx.destination);

        lfo.start(now);
        osc1.start(now);
        osc2.start(now);
        lfo.stop(endTime + 0.04);
        osc1.stop(endTime + 0.04);
        osc2.stop(endTime + 0.04);
    }

    _playCatPurrRumble(startOffset = 0, duration = 0.72, gain = 0.11) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime + startOffset;
        const endTime = now + duration;

        const carrier = ctx.createOscillator();
        carrier.type = "sawtooth";
        carrier.frequency.setValueAtTime(54, now);

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(240, now);

        // 25 Hz feline purr flutter modulation
        const purrLfo = ctx.createOscillator();
        purrLfo.type = "sine";
        purrLfo.frequency.setValueAtTime(25, now);
        const modGain = ctx.createGain();
        modGain.gain.setValueAtTime(gain * 0.55, now);

        const amp = ctx.createGain();
        amp.gain.setValueAtTime(gain * 0.55, now);
        purrLfo.connect(modGain);
        modGain.connect(amp.gain);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(1.0, now + 0.08);
        env.gain.exponentialRampToValueAtTime(0.01, endTime);

        carrier.connect(lp);
        lp.connect(amp);
        amp.connect(env);
        env.connect(ctx.destination);

        purrLfo.start(now);
        carrier.start(now);
        purrLfo.stop(endTime + 0.04);
        carrier.stop(endTime + 0.04);
    }

    /**
     * Rolls and plays one of the 3 distinct cat meow sounds:
     * - 5% probability (r < 0.05): Variant 3 "rare_royal" (稀有 5% · 太阳之井奥术颤音三连喵歌)
     * - 47.5% probability (0.05 <= r < 0.525): Variant 1 "sweet_meow" (软萌撒娇上扬喵呜～)
     * - 47.5% probability (0.525 <= r < 1.0): Variant 2 "purr_chirp" (慵懒呼噜双音咪嗷～)
     */
    rollAndPlayCatMeow() {
        const roll = Math.random();
        if (roll < 0.05) {
            this.playCatMeowByVariant("rare_royal");
            return {
                variant: "rare_royal",
                isRare: true,
                label: "【5% 稀有彩蛋叫声！】咪咪唱出了传说级奥术呼噜三连颤音喵歌：喵呜噜～咪啪～喵♪✨",
                bubble: "✨ 喵呜噜～咪啪～喵♪ (5%稀有!)"
            };
        }
        if (roll < 0.525) {
            this.playCatMeowByVariant("sweet_meow");
            return {
                variant: "sweet_meow",
                isRare: false,
                label: "咪咪蹭了蹭你的手心，发出软萌撒娇的长音：喵呜～",
                bubble: "喵呜～ ♥"
            };
        }
        this.playCatMeowByVariant("purr_chirp");
        return {
            variant: "purr_chirp",
            isRare: false,
            label: "咪咪翻出肚皮打着小呼噜，发出俏皮短促双音：咕噜～咪嗷♪",
            bubble: "咕噜～咪嗷♪"
        };
    }

    playCatMeowByVariant(variant) {
        if (variant === "rare_royal") {
            // Sound 3 (5% Rare!): Joyful multi-syllable feline trill melody + warm purr + arcane harp chime!
            this._playCatPurrRumble(0.0, 1.35, 0.13);
            this._playCatVocalSyllable({
                fStart: 580, fPeak: 980, fEnd: 740,
                peakRatio: 0.45, startOffset: 0.0, duration: 0.24,
                vibratoHz: 11.5, vibratoDepth: 28, gain: 0.18
            });
            this._playCatVocalSyllable({
                fStart: 690, fPeak: 1140, fEnd: 820,
                peakRatio: 0.45, startOffset: 0.27, duration: 0.24,
                vibratoHz: 12.0, vibratoDepth: 30, gain: 0.19
            });
            this._playCatVocalSyllable({
                fStart: 760, fPeak: 1320, fEnd: 660,
                peakRatio: 0.38, startOffset: 0.55, duration: 0.68,
                vibratoHz: 9.5, vibratoDepth: 26, gain: 0.21
            });
            [1046.50, 1318.51, 1567.98, 2093.00].forEach((freq, idx) => {
                this._playLutePluck(freq, 0.18 + idx * 0.14, 0.65, { gain: 0.065 });
            });
            return;
        }

        if (variant === "purr_chirp") {
            // Sound 2 (Common B): Rhythmic throat purr + short playful double "Mrrp-miaow!" chirp
            this._playCatPurrRumble(0.0, 0.78, 0.13);
            this._playCatVocalSyllable({
                fStart: 360, fPeak: 620, fEnd: 490,
                peakRatio: 0.55, startOffset: 0.04, duration: 0.17,
                vibratoHz: 14.0, vibratoDepth: 22, gain: 0.16
            });
            this._playCatVocalSyllable({
                fStart: 640, fPeak: 580, fEnd: 370,
                peakRatio: 0.25, startOffset: 0.25, duration: 0.34,
                vibratoHz: 5.5, vibratoDepth: 12, gain: 0.17
            });
            return;
        }

        // Sound 1 (Common A "sweet_meow"): Classic bright affectionate rising-then-curling kitten "Mee-oww~"
        this._playCatVocalSyllable({
            fStart: 490, fPeak: 880, fEnd: 520,
            peakRatio: 0.35, startOffset: 0.0, duration: 0.56,
            vibratoHz: 6.2, vibratoDepth: 15, gain: 0.18
        });
    }
}
