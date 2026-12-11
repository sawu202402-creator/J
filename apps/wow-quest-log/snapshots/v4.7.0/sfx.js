/**
 * sfx.js - 《艾泽拉斯·闪金镇委托录》魔兽世界（World of Warcraft）恢弘交响史诗背景配乐 & 音效引擎
 *
 * 史诗交响编制（100% 原生 WebAudio 实时合成 + 2.8 秒暴风城大教堂立体声卷积混响 + 零外部音频依赖）：
 * 1. 低音提琴与大提琴群（Contrabass & Cello Ensemble）浑厚连奏和声底座；
 * 2. 皇家圆号与长号铜管齐奏（Stormwind French Horns & Trombones）五度/八度英雄主题旋律；
 * 3. 暴风城圣光大教堂混声合唱团（Cathedral Mixed Choir Formant Pad "Ahhh / Ohhh"）恢弘圣咏；
 * 4. 战鼓与定音鼓（Orchestral Timpani & War-Drums）史诗行军脉搏与高潮滚奏；
 * 5. 第一小提琴高八度副歌（Soaring 1st Violins）与铜钹渐强（Bronze Cymbal Swell）。
 */
export class CozyForestAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.dryBus = null;
        this.reverbBus = null;
        this.compressor = null;

        this.muted = false;
        this.bgmPlaying = false;
        this.wantBgm = true;
        this.currentScene = "yard";
        this._bgmTimer = null;
        this._stepIndex = 0;
        this._nextStepTime = 0;
        this._activeBgmNodes = new Set();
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
        const unlock = (ev) => {
            if (ev?.target?.closest?.("#bgmToggleBtn, #stageBgmQuickBtn, #muteToggleBtn")) {
                return;
            }
            if (!this.muted && this.wantBgm && !this.bgmPlaying) {
                this.startBgm();
            }
            if (this.ctx && this.ctx.state !== "running" && !this.muted) {
                this.ctx.resume().catch(() => {});
            }
        };
        window.addEventListener("pointerdown", unlock, { passive: true });
        window.addEventListener("pointerup", unlock, { passive: true });
        window.addEventListener("touchend", unlock, { passive: true });
        window.addEventListener("click", unlock, { passive: true });
        window.addEventListener("keydown", unlock, { passive: true });
    }

    _ensureCtx() {
        if (this.muted) return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            this.ctx = new AudioCtx();
            this._setupConcertHallBus(this.ctx);
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    _setupConcertHallBus(ctx) {
        // Master limiter/compressor + 2.8s Stereo Stormwind Cathedral Hall Convolution Reverb
        this.compressor = ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-13, ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, ctx.currentTime);
        this.compressor.ratio.setValueAtTime(4.2, ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.006, ctx.currentTime);
        this.compressor.release.setValueAtTime(0.26, ctx.currentTime);

        this.masterGain = ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.92, ctx.currentTime);

        this.dryBus = ctx.createGain();
        this.dryBus.gain.setValueAtTime(0.84, ctx.currentTime);

        this.reverbBus = ctx.createGain();
        this.reverbBus.gain.setValueAtTime(0.56, ctx.currentTime);

        const convolver = ctx.createConvolver();
        const irDuration = 2.75;
        const irLen = Math.floor(ctx.sampleRate * irDuration);
        const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const data = irBuf.getChannelData(ch);
            let lp = 0;
            for (let i = 0; i < irLen; i++) {
                const t = i / irLen;
                const preDelay = i < ctx.sampleRate * 0.022 ? (i / (ctx.sampleRate * 0.022)) : 1.0;
                const env = Math.pow(1 - t, 2.55) * preDelay;
                const white = Math.random() * 2 - 1;
                lp = lp * 0.72 + white * 0.28;
                data[i] = lp * env * 0.55;
            }
        }
        convolver.buffer = irBuf;

        const reverbTone = ctx.createBiquadFilter();
        reverbTone.type = "lowpass";
        reverbTone.frequency.setValueAtTime(3100, ctx.currentTime);

        this.dryBus.connect(this.compressor);
        this.reverbBus.connect(convolver);
        convolver.connect(reverbTone);
        reverbTone.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(ctx.destination);
    }

    _connectToHall(node, { wet = 0.5, dry = 0.85 } = {}) {
        if (!this.ctx || !this.dryBus || !this.reverbBus) return;
        const dryG = this.ctx.createGain();
        const wetG = this.ctx.createGain();
        dryG.gain.value = dry;
        wetG.gain.value = wet;
        node.connect(dryG);
        node.connect(wetG);
        dryG.connect(this.dryBus);
        wetG.connect(this.reverbBus);
    }

    _trackBgmNode(node) {
        this._activeBgmNodes.add(node);
        node.onended = () => {
            this._activeBgmNodes.delete(node);
        };
    }

    setSceneAmbience(scene) {
        this.currentScene = (scene === "cabin" || scene === "home") ? scene : "yard";
        if (this._ambienceGain && this.ctx) {
            const target = (this.bgmPlaying && !this.muted)
                ? (this.currentScene === "yard" ? 0.008 : 0.006)
                : 0.0005;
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

    /* ================= Epic World of Warcraft Symphonic Score ("Legends of Azeroth & Gates of Stormwind") ================= */

    startBgm() {
        if (this.muted || this.bgmPlaying) return;
        const ctx = this._ensureCtx();
        if (!ctx) return;

        this.bgmPlaying = true;
        this._startTavernAmbience(ctx);

        // 75 BPM Grand Heroic 4/4 Symphonic March (1 eighth-note step = 0.40s, 8 steps per bar, 16 bars = 128 steps full cycle!)
        const STEP_SEC = 0.40;
        this._stepIndex = 0;
        this._nextStepTime = ctx.currentTime + 0.06;

        // 16-Bar Epic Warcraft Harmonic Progression:
        // Bars 0..3:  Dm  | Bb  | C   | Dm   (Heroic Brass Call & War-Drums)
        // Bars 4..7:  Bb  | F/A | Gm  | A    (Stormwind Cathedral Choir Ascension)
        // Bars 8..11: Dm  | Bb  | F   | C    (Full Tutti Symphony Climax — High Violins + Brass + Choir)
        // Bars 12..15:Gm  | Dm/F| C   | A -> Dm (Noble Alliance Cadence)
        const bars = [
            // Movement I: The Gates of Azeroth
            { bass: 73.42, fifth: 110.00, chord: [146.83, 220.00, 293.66, 349.23], choir: null, vowel: "ah", dynamics: 0.86 }, // Bar 0: Dm
            { bass: 58.27, fifth: 87.31,  chord: [116.54, 174.61, 233.08, 293.66], choir: null, vowel: "ah", dynamics: 0.88 }, // Bar 1: Bb
            { bass: 65.41, fifth: 98.00,  chord: [130.81, 196.00, 261.63, 329.63], choir: null, vowel: "oh", dynamics: 0.92 }, // Bar 2: C
            { bass: 73.42, fifth: 110.00, chord: [146.83, 220.00, 293.66, 349.23], choir: [293.66, 349.23, 440.00], vowel: "oh", dynamics: 0.94 }, // Bar 3: Dm

            // Movement II: Stormwind Cathedral Choir Ascension
            { bass: 58.27, fifth: 87.31,  chord: [116.54, 233.08, 293.66, 349.23], choir: [233.08, 293.66, 349.23, 466.16], vowel: "ah", dynamics: 0.96 }, // Bar 4: Bb
            { bass: 87.31, fifth: 130.81, chord: [174.61, 261.63, 349.23, 440.00], choir: [261.63, 349.23, 440.00, 523.25], vowel: "ah", dynamics: 0.98 }, // Bar 5: F
            { bass: 49.00, fifth: 73.42,  chord: [146.83, 196.00, 293.66, 392.00], choir: [293.66, 392.00, 466.16], vowel: "oh", dynamics: 1.00 }, // Bar 6: Gm
            { bass: 55.00, fifth: 82.41,  chord: [164.81, 220.00, 329.63, 415.30], choir: [277.18, 329.63, 440.00, 554.37], vowel: "ah", dynamics: 1.06 }, // Bar 7: A Major Dominant!

            // Movement III: Legends of the Alliance (Full Symphony Climax!)
            { bass: 73.42, fifth: 110.00, chord: [146.83, 220.00, 293.66, 440.00], choir: [293.66, 349.23, 440.00, 587.33], vowel: "ah", dynamics: 1.12, cymbal: true }, // Bar 8: Dm Tutti!
            { bass: 58.27, fifth: 87.31,  chord: [116.54, 174.61, 293.66, 466.16], choir: [233.08, 349.23, 466.16, 587.33], vowel: "ah", dynamics: 1.10 }, // Bar 9: Bb
            { bass: 87.31, fifth: 130.81, chord: [174.61, 261.63, 349.23, 523.25], choir: [261.63, 349.23, 440.00, 523.25], vowel: "oh", dynamics: 1.10 }, // Bar 10: F
            { bass: 65.41, fifth: 98.00,  chord: [130.81, 196.00, 261.63, 392.00], choir: [261.63, 329.63, 392.00, 523.25], vowel: "ah", dynamics: 1.08 }, // Bar 11: C

            // Movement IV: Noble Resolution & Eternal Watch
            { bass: 49.00, fifth: 98.00,  chord: [146.83, 196.00, 293.66, 392.00], choir: [293.66, 392.00, 466.16], vowel: "oh", dynamics: 0.98 }, // Bar 12: Gm
            { bass: 87.31, fifth: 110.00, chord: [146.83, 220.00, 293.66, 349.23], choir: [293.66, 349.23, 440.00], vowel: "oh", dynamics: 0.96 }, // Bar 13: Dm/F
            { bass: 65.41, fifth: 98.00,  chord: [130.81, 196.00, 261.63, 329.63], choir: [261.63, 329.63, 392.00], vowel: "ah", dynamics: 1.00 }, // Bar 14: C
            { bass: 55.00, fifth: 82.41,  chord: [164.81, 220.00, 277.18, 329.63], choir: [277.18, 329.63, 440.00], vowel: "ah", dynamics: 1.04 }  // Bar 15: A7 -> resolves to Bar 0 Dm!
        ];

        // Heroic French Horn & Soaring Violin Melodic Phrases ([stepInBar 0..7, freqHz, durationSec, highViolinOctave])
        const melodies = [
            // Bar 0 (Dm): Heroic rising fifth D4 -> A4 -> G4 -> A4
            [[0, 293.66, 1.15, false], [3, 440.00, 1.15, false], [6, 392.00, 0.42, false], [7, 440.00, 0.45, false]],
            // Bar 1 (Bb): Soaring Bb4 -> F4 -> D4 -> F4
            [[0, 466.16, 1.45, false], [4, 349.23, 0.82, false], [6, 293.66, 0.78, false]],
            // Bar 2 (C): Noble C4 -> G4 -> A4 -> G4 -> E4
            [[0, 261.63, 0.78, false], [2, 392.00, 1.15, false], [5, 440.00, 0.42, false], [6, 392.00, 0.78, false]],
            // Bar 3 (Dm): Resolution D4 -> F4 -> A4 hold
            [[0, 293.66, 0.80, false], [2, 349.23, 0.80, false], [4, 440.00, 1.55, false]],

            // Bar 4 (Bb): Cathedral Anthem D5 -> C5 -> Bb4 -> F4
            [[0, 587.33, 1.15, true], [3, 523.25, 0.45, true], [4, 466.16, 1.15, false], [7, 349.23, 0.42, false]],
            // Bar 5 (F): C5 -> A4 -> F4 -> G4 -> A4
            [[0, 523.25, 1.15, true], [3, 440.00, 0.82, false], [5, 349.23, 0.42, false], [6, 392.00, 0.42, false], [7, 440.00, 0.45, false]],
            // Bar 6 (Gm): Bb4 -> A4 -> G4 -> D5
            [[0, 466.16, 1.15, false], [3, 440.00, 0.42, false], [4, 392.00, 0.78, false], [6, 587.33, 0.82, true]],
            // Bar 7 (A Major): Dominant Triumph E5 -> C#5 -> A4!
            [[0, 659.25, 1.45, true], [4, 554.37, 0.80, true], [6, 440.00, 0.82, false]],

            // Bar 8 (Dm Climax!): High Octave Heroic Theme D5 -> A5 -> G5 -> F5 -> E5 -> D5
            [[0, 587.33, 1.15, true], [3, 880.00, 1.15, true], [6, 783.99, 0.42, true], [7, 698.46, 0.45, true]],
            // Bar 9 (Bb): F5 -> D5 -> Bb4 -> D5 -> F5
            [[0, 698.46, 1.15, true], [3, 587.33, 0.82, true], [5, 466.16, 0.42, false], [6, 587.33, 0.82, true]],
            // Bar 10 (F): C5 -> F5 -> E5 -> C5 -> A4
            [[0, 523.25, 0.80, true], [2, 698.46, 1.15, true], [5, 659.25, 0.42, true], [6, 523.25, 0.82, true]],
            // Bar 11 (C): G5 -> E5 -> C5 -> G4
            [[0, 783.99, 1.45, true], [4, 659.25, 0.80, true], [6, 523.25, 0.82, true]],

            // Bar 12 (Gm): D5 -> Bb4 -> G4 -> A4 -> Bb4
            [[0, 587.33, 1.15, true], [3, 466.16, 0.80, false], [5, 392.00, 0.42, false], [6, 466.16, 0.80, false]],
            // Bar 13 (Dm/F): A4 -> F4 -> D4 -> F4 -> A4
            [[0, 440.00, 1.15, false], [3, 349.23, 0.80, false], [5, 293.66, 0.42, false], [6, 440.00, 0.80, false]],
            // Bar 14 (C): G4 -> C5 -> B4 -> C5 -> D5
            [[0, 392.00, 0.80, false], [2, 523.25, 1.15, true], [5, 493.88, 0.42, false], [6, 523.25, 0.80, true]],
            // Bar 15 (A7): E5 -> C#5 -> A4 leading back into Dm!
            [[0, 659.25, 1.15, true], [3, 554.37, 0.85, true], [5, 440.00, 1.15, false]]
        ];

        const scheduleStep = (step, when) => {
            const barIdx = Math.floor(step / 8) % bars.length;
            const stepInBar = step % 8;
            const bar = bars[barIdx];
            const dyn = (this.currentScene === "yard" ? 1.0 : 0.84) * bar.dynamics;

            // 1. Bar Downbeat: Deep Contrabass + Cello Ensemble + Cathedral Choir Swell!
            if (stepInBar === 0) {
                const barDur = STEP_SEC * 8.15;
                this._playOrchestralStrings(bar.bass, when, barDur, 0.095 * dyn);
                this._playOrchestralStrings(bar.fifth, when, barDur, 0.062 * dyn);
                for (const cFreq of bar.chord) {
                    this._playOrchestralStrings(cFreq, when, barDur, 0.036 * dyn);
                }
                if (bar.choir) {
                    for (const vFreq of bar.choir) {
                        this._playEpicChoirPad(vFreq, when, barDur, 0.042 * dyn, bar.vowel);
                    }
                }
                if (bar.cymbal) {
                    this._playCymbalSwell(when, 2.4, 0.045 * dyn);
                }
            }

            // Mid-bar low cello pulse on beat 3 (step 4) for sweeping symphonic motion
            if (stepInBar === 4) {
                this._playOrchestralStrings(bar.bass * 2, when, STEP_SEC * 4.0, 0.045 * dyn);
            }

            // 2. Iconic Warcraft Orchestral Timpani & War-Drums March Pattern!
            if (stepInBar === 0) {
                this._playTimpaniHit(bar.bass, when, 0.16 * dyn);
            } else if (stepInBar === 4) {
                this._playTimpaniHit(bar.fifth, when, 0.11 * dyn);
            } else if (stepInBar === 6) {
                this._playTimpaniHit(bar.bass, when, 0.085 * dyn);
            } else if (stepInBar === 7 && (barIdx % 4 === 3)) {
                // Dramatic pickup drum roll into the next 4-bar movement!
                this._playTimpaniHit(bar.bass * 1.12, when, 0.105 * dyn);
                this._playTimpaniHit(bar.bass * 1.25, when + STEP_SEC * 0.5, 0.125 * dyn);
            }

            // 3. Heroic French Horn Choir & Soaring 1st Violins Theme!
            const barMelody = melodies[barIdx] || [];
            for (const [mStep, freq, dur, withViolins] of barMelody) {
                if (mStep === stepInBar) {
                    // French Horn section (melody + warm lower horn harmony on strong beats)
                    this._playFrenchHornSection(freq, when, dur, 0.078 * dyn);
                    if (stepInBar === 0) {
                        this._playFrenchHornSection(freq * 0.5, when, dur * 1.05, 0.048 * dyn);
                    }
                    if (withViolins) {
                        this._playHighViolins(freq, when, dur * 1.12, 0.044 * dyn);
                    }
                }
            }
        };

        const schedulerTick = () => {
            if (!this.bgmPlaying || this.muted || !this.ctx) return;
            const lookAhead = 0.28;
            if (this._nextStepTime < this.ctx.currentTime - 0.1) {
                this._nextStepTime = this.ctx.currentTime + 0.04;
            }
            while (this._nextStepTime < this.ctx.currentTime + lookAhead) {
                scheduleStep(this._stepIndex++, this._nextStepTime);
                this._nextStepTime += STEP_SEC;
            }
        };

        schedulerTick();
        this._bgmTimer = setInterval(schedulerTick, 110);
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this._bgmTimer) {
            clearInterval(this._bgmTimer);
            this._bgmTimer = null;
        }
        for (const node of Array.from(this._activeBgmNodes)) {
            try { node.stop(); } catch (_) {}
        }
        this._activeBgmNodes.clear();
        if (this._ambienceNode) {
            try { this._ambienceNode.stop(); } catch (_) {}
            this._ambienceNode = null;
            this._ambienceGain = null;
        }
    }

    _playOrchestralStrings(freq, when, duration, gain = 0.05) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc1.type = "sawtooth";
        osc2.type = "sawtooth";
        osc1.frequency.setValueAtTime(freq, when);
        osc2.frequency.setValueAtTime(freq, when);
        osc1.detune.setValueAtTime(-8, when);
        osc2.detune.setValueAtTime(8, when);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, when);
        filter.frequency.exponentialRampToValueAtTime(Math.min(2200, freq * 5.2), when + duration * 0.42);
        filter.frequency.exponentialRampToValueAtTime(460, when + duration);

        const attack = Math.min(0.52, duration * 0.28);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(gain, when + attack);
        env.gain.setValueAtTime(gain * 0.86, when + duration * 0.72);
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.15);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(env);
        this._connectToHall(env, { dry: 0.72, wet: 0.68 });

        this._trackBgmNode(osc1);
        this._trackBgmNode(osc2);
        osc1.start(when);
        osc2.start(when);
        osc1.stop(when + duration + 0.18);
        osc2.stop(when + duration + 0.18);
    }

    _playFrenchHornSection(freq, when, duration, gain = 0.08) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const oscSaw = ctx.createOscillator();
        const oscTri = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        oscSaw.type = "sawtooth";
        oscTri.type = "triangle";
        oscSaw.frequency.setValueAtTime(freq, when);
        oscTri.frequency.setValueAtTime(freq, when);
        oscSaw.detune.setValueAtTime(4.5, when);
        oscTri.detune.setValueAtTime(-4.5, when);

        // Noble French Horn expressive vibrato
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(5.1, when);
        lfoGain.gain.setValueAtTime(0.01, when);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.007, when + Math.min(0.35, duration * 0.5));
        lfo.connect(lfoGain);
        lfoGain.connect(oscSaw.frequency);
        lfoGain.connect(oscTri.frequency);

        // Warm brass bell formant swell
        filter.type = "lowpass";
        filter.Q.setValueAtTime(1.4, when);
        filter.frequency.setValueAtTime(Math.max(360, freq * 1.5), when);
        filter.frequency.exponentialRampToValueAtTime(Math.min(2600, freq * 5.8), when + Math.min(0.24, duration * 0.35));
        filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.1), when + duration + 0.08);

        const atk = Math.min(0.11, duration * 0.24);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(gain, when + atk);
        env.gain.setValueAtTime(gain * 0.88, when + duration * 0.72);
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.14);

        oscSaw.connect(filter);
        oscTri.connect(filter);
        filter.connect(env);
        this._connectToHall(env, { dry: 0.78, wet: 0.74 });

        this._trackBgmNode(oscSaw);
        this._trackBgmNode(oscTri);
        this._trackBgmNode(lfo);
        lfo.start(when);
        oscSaw.start(when);
        oscTri.start(when);
        lfo.stop(when + duration + 0.18);
        oscSaw.stop(when + duration + 0.18);
        oscTri.stop(when + duration + 0.18);
    }

    _playEpicChoirPad(freq, when, duration, gain = 0.04, vowel = "ah") {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sawtooth";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(freq, when);
        osc2.frequency.setValueAtTime(freq, when);
        osc1.detune.setValueAtTime(-11, when);
        osc2.detune.setValueAtTime(11, when);

        // Dual Human Choir Vowel Formant Resonators ("Ahhh" vs "Ohhh")
        const f1 = ctx.createBiquadFilter();
        const f2 = ctx.createBiquadFilter();
        f1.type = "bandpass";
        f2.type = "bandpass";
        if (vowel === "oh") {
            f1.frequency.setValueAtTime(460, when);
            f2.frequency.setValueAtTime(880, when);
        } else {
            f1.frequency.setValueAtTime(740, when);
            f2.frequency.setValueAtTime(1140, when);
        }
        f1.Q.setValueAtTime(4.2, when);
        f2.Q.setValueAtTime(5.0, when);

        const env = ctx.createGain();
        const atk = Math.min(0.68, duration * 0.34);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(gain, when + atk);
        env.gain.setValueAtTime(gain * 0.90, when + duration * 0.70);
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.22);

        osc1.connect(f1);
        osc2.connect(f1);
        osc1.connect(f2);
        osc2.connect(f2);
        f1.connect(env);
        f2.connect(env);
        this._connectToHall(env, { dry: 0.45, wet: 0.95 });

        this._trackBgmNode(osc1);
        this._trackBgmNode(osc2);
        osc1.start(when);
        osc2.start(when);
        osc1.stop(when + duration + 0.26);
        osc2.stop(when + duration + 0.26);
    }

    _playHighViolins(freq, when, duration, gain = 0.04) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc1.type = "sawtooth";
        osc2.type = "sawtooth";
        osc1.frequency.setValueAtTime(freq, when);
        osc2.frequency.setValueAtTime(freq, when);
        osc1.detune.setValueAtTime(-10, when);
        osc2.detune.setValueAtTime(10, when);

        lfo.type = "sine";
        lfo.frequency.setValueAtTime(5.8, when);
        lfoG.gain.setValueAtTime(freq * 0.008, when);
        lfo.connect(lfoG);
        lfoG.connect(osc1.frequency);
        lfoG.connect(osc2.frequency);

        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2800, when);

        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(gain, when + Math.min(0.18, duration * 0.3));
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.16);

        osc1.connect(lp);
        osc2.connect(lp);
        lp.connect(env);
        this._connectToHall(env, { dry: 0.55, wet: 0.85 });

        this._trackBgmNode(osc1);
        this._trackBgmNode(osc2);
        this._trackBgmNode(lfo);
        lfo.start(when);
        osc1.start(when);
        osc2.start(when);
        lfo.stop(when + duration + 0.2);
        osc1.stop(when + duration + 0.2);
        osc2.stop(when + duration + 0.2);
    }

    _playTimpaniHit(freq, when, gain = 0.15) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const drumOsc = ctx.createOscillator();
        const subOsc = ctx.createOscillator();
        const env = ctx.createGain();

        const pitch = Math.max(48, Math.min(130, freq));
        drumOsc.type = "sine";
        subOsc.type = "triangle";
        drumOsc.frequency.setValueAtTime(pitch * 1.52, when);
        drumOsc.frequency.exponentialRampToValueAtTime(pitch, when + 0.09);
        drumOsc.frequency.exponentialRampToValueAtTime(pitch * 0.92, when + 0.75);

        subOsc.frequency.setValueAtTime(pitch * 0.76, when);
        subOsc.frequency.exponentialRampToValueAtTime(pitch * 0.5, when + 0.55);

        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(gain, when + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, when + 0.82);

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(340, when);

        drumOsc.connect(lp);
        subOsc.connect(lp);
        lp.connect(env);
        this._connectToHall(env, { dry: 0.88, wet: 0.52 });

        this._trackBgmNode(drumOsc);
        this._trackBgmNode(subOsc);
        drumOsc.start(when);
        subOsc.start(when);
        drumOsc.stop(when + 0.86);
        subOsc.stop(when + 0.86);
    }

    _playCymbalSwell(when, duration = 2.2, gain = 0.04) {
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const len = Math.floor(ctx.sampleRate * duration);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            d[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const hp = ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.setValueAtTime(4800, when);
        hp.Q.setValueAtTime(0.9, when);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, when);
        env.gain.exponentialRampToValueAtTime(gain, when + duration * 0.36);
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration);

        src.connect(hp);
        hp.connect(env);
        this._connectToHall(env, { dry: 0.4, wet: 0.9 });
        this._trackBgmNode(src);
        src.start(when);
        src.stop(when + duration + 0.05);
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
