/**
 * sfx.js - 《云端开悟》魔兽世界（World of Warcraft）全套原版音效 & 闪金镇狮王之傲酒馆原版背景音乐引擎
 *
 * - 背景音乐：采用《魔兽世界》艾尔文森林闪金镇【狮王之傲旅店 (Lion's Pride Inn)】原版酒馆配乐 (`/apps/wow-quest-log/assets/goldshire-tavern-bgm.mp3`)
 * - 全部交互与环境音效：100% 实装《魔兽世界》原版音频采样 (`/apps/wow-quest-log/assets/sfx/*.mp3`)：
 *   - 点击任务条 / 卷轴翻页：`iAbilitiesTurnPageA/B/C` 经典魔兽羊皮纸翻书声
 *   - 打开 / 关闭任务日志：`iQuestLogOpenA` / `iQuestLogCloseA`
 *   - 接取 / 派发任务、勾选目标、完成交付：`iQuestActivate`、`iQuestUpdate`、`iQuestComplete`
 *   - 角色升级、拾取/消费金币、界面按键、选择目标、推开木门、召唤装甲战虎、跳跃：`LevelUp`、`LootCoinLarge`、`iUiInterfaceButtonA`、`iSelectTarget`、`WoodenDoorsOpen`、`mTigerAggroA`、`MainJump`
 *   - 角色实时走路脚步声（按地形自动切换）：草地 (`mFootSmallGrass`)、土路 (`mFootSmallDirt`)、石板广场与石拱桥 (`mFootMediumLargeStone`)、酒馆与家园橡木地板 (`mFootSmallWood`) 及骑乘装甲战虎奔跑虎爪声 (`CatStep`)
 */
const GOLDSHIRE_TAVERN_BGM_URL = "/apps/wow-quest-log/assets/goldshire-tavern-bgm.mp3";
const ELWYNN_FOREST_BGM_URL = "/apps/wow-quest-log/assets/elwynn-forest-bgm.mp3";
const ELWYNN_NATURE_AMBIENCE_URL = "/apps/wow-quest-log/assets/elwynn-nature-ambience.mp3";
const WOW_SFX_BASE = "/apps/wow-quest-log/assets/sfx";

const WOW_SFX_FILES = {
    pageTurnA: `${WOW_SFX_BASE}/page-turn-a.mp3`,
    pageTurnB: `${WOW_SFX_BASE}/page-turn-b.mp3`,
    pageTurnC: `${WOW_SFX_BASE}/page-turn-c.mp3`,
    questLogOpen: `${WOW_SFX_BASE}/quest-log-open.mp3`,
    questLogClose: `${WOW_SFX_BASE}/quest-log-close.mp3`,
    questActivate: `${WOW_SFX_BASE}/quest-activate.mp3`,
    questUpdate: `${WOW_SFX_BASE}/quest-update.mp3`,
    questComplete: `${WOW_SFX_BASE}/quest-complete.mp3`,
    levelUp: `${WOW_SFX_BASE}/level-up.mp3`,
    lootCoin: `${WOW_SFX_BASE}/loot-coin.mp3`,
    uiButton: `${WOW_SFX_BASE}/ui-button.mp3`,
    selectTarget: `${WOW_SFX_BASE}/select-target.mp3`,
    doorWoodOpen: `${WOW_SFX_BASE}/door-wood-open.mp3`,
    tigerRoar: `${WOW_SFX_BASE}/tiger-roar.mp3`,
    tigerStepA: `${WOW_SFX_BASE}/tiger-step-a.mp3`,
    tigerStepB: `${WOW_SFX_BASE}/tiger-step-b.mp3`,
    stepGrassA: `${WOW_SFX_BASE}/step-grass-a.mp3`,
    stepGrassB: `${WOW_SFX_BASE}/step-grass-b.mp3`,
    stepDirtA: `${WOW_SFX_BASE}/step-dirt-a.mp3`,
    stepDirtB: `${WOW_SFX_BASE}/step-dirt-b.mp3`,
    stepStoneA: `${WOW_SFX_BASE}/step-stone-a.mp3`,
    stepStoneB: `${WOW_SFX_BASE}/step-stone-b.mp3`,
    stepWoodA: `${WOW_SFX_BASE}/step-wood-a.mp3`,
    stepWoodB: `${WOW_SFX_BASE}/step-wood-b.mp3`,
    bangalashRoarA: `${WOW_SFX_BASE}/bangalash-roar-a.mp3?v=7.1.1`,
    bangalashRoarB: `${WOW_SFX_BASE}/bangalash-roar-b.mp3?v=7.1.1`,
    druidShapeshift: `${WOW_SFX_BASE}/druid-shapeshift.mp3?v=7.1.1`,
    swimSplash: `${WOW_SFX_BASE}/swim-splash.mp3?v=7.1.1`,
    swimStroke: `${WOW_SFX_BASE}/swim-stroke.mp3?v=7.1.1`
};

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
        this.currentZone = "nature"; // "nature" (艾尔文森林原版户外配乐 + 鸟鸣风声环境音) | "tavern" (闪金镇狮王之傲酒馆原版配乐)
        this._bgmTimer = null;
        this._stepIndex = 0;
        this._nextStepTime = 0;
        this._activeBgmNodes = new Set();
        this._ambienceNode = null;
        this._ambienceGain = null;

        // Dual-Zone Seamless Crossfade WebAudio Decks (Elwynn Forest Nature vs Lion's Pride Tavern)
        this._rawBgmPromise = null;
        this._rawForestBgmPromise = null;
        this._rawNatureAmbPromise = null;
        this._decodedTavernBuffer = null;
        this._decodedForestBuffer = null;
        this._decodedNatureAmbBuffer = null;

        this._bgmSourceNode = null;
        this._bgmGainNode = null;
        this._forestSourceNode = null;
        this._forestGainNode = null;
        this._natureAmbSourceNode = null;
        this._natureAmbGainNode = null;

        this._fallbackAudioEl = null;
        this._fallbackForestEl = null;
        this._fallbackNatureAmbEl = null;
        this._startingBgm = false;

        // Authentic WoW SFX preloaded raw bytes & decoded WebAudio AudioBuffers
        this._rawSfxPromises = new Map();
        this._decodedSfxBuffers = new Map();
        this._decodingSfxPromises = new Map();
        this._pageTurnIdx = 0;
        this._footstepToggle = 0;
        this._lastFootstepAt = 0;
        this._lastSwimSplashAt = 0;
        this._lastPlayedSfxKey = "";

        try {
            this.muted = localStorage.getItem("wow_goldshire_muted") === "1";
            const savedBgm = localStorage.getItem("wow_goldshire_bgm");
            if (savedBgm === "0") this.wantBgm = false;
        } catch (_) {}

        // Defer all audio downloads out of initial page-load critical path so 3D models & UI load with zero network contention!
        this._bindAutoUnlock();
        this._scheduleIdleCoreSfxWarmup();
    }

    _scheduleIdleCoreSfxWarmup() {
        if (typeof window === "undefined" || typeof fetch !== "function") return;
        const warmCore = () => {
            if (this.muted) return;
            // Warm only tiny (<40KB) immediate UI/footstep samples during idle; BGM & heavy SFX load lazily on demand
            for (const key of ["uiClick", "stepGrassA", "questOpen"]) {
                const url = WOW_SFX_FILES[key];
                if (url && !this._rawSfxPromises.has(key)) {
                    this._rawSfxPromises.set(
                        key,
                        fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
                    );
                }
            }
        };
        setTimeout(() => {
            if (typeof window.requestIdleCallback === "function") {
                window.requestIdleCallback(warmCore, { timeout: 3000 });
            } else {
                warmCore();
            }
        }, 4200);
    }

    _preloadAllWowSfxBytes() {
        if (typeof fetch !== "function") return;
        for (const [key, url] of Object.entries(WOW_SFX_FILES)) {
            if (!this._rawSfxPromises.has(key)) {
                const p = fetch(url)
                    .then((r) => (r.ok ? r.arrayBuffer() : null))
                    .catch(() => null);
                this._rawSfxPromises.set(key, p);
            }
        }
    }

    async _playWowSample(key, { volume = 0.80, rate = 1.0, lowpassHz = 0 } = {}) {
        if (this.muted) return false;
        const url = WOW_SFX_FILES[key];
        if (!url) return false;
        this._lastPlayedSfxKey = key;

        const ctx = this._ensureCtx();
        if (!ctx) {
            this._playHtmlSfxFallback(url, volume, rate);
            return true;
        }

        try {
            let audioBuf = this._decodedSfxBuffers.get(key);
            if (!audioBuf) {
                let decPromise = this._decodingSfxPromises.get(key);
                if (!decPromise) {
                    decPromise = (async () => {
                        let raw = await (this._rawSfxPromises.get(key) || fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
                        if (!raw) return null;
                        const buf = await ctx.decodeAudioData(raw.slice(0));
                        this._decodedSfxBuffers.set(key, buf);
                        return buf;
                    })();
                    this._decodingSfxPromises.set(key, decPromise);
                }
                audioBuf = await decPromise;
            }
            if (this.muted) return false;
            if (audioBuf) {
                const src = ctx.createBufferSource();
                src.buffer = audioBuf;
                if (rate !== 1.0) {
                    src.playbackRate.setValueAtTime(rate, ctx.currentTime);
                }
                const g = ctx.createGain();
                g.gain.setValueAtTime(volume, ctx.currentTime);
                if (lowpassHz > 0) {
                    const lp = ctx.createBiquadFilter();
                    lp.type = "lowpass";
                    lp.frequency.setValueAtTime(lowpassHz, ctx.currentTime);
                    lp.Q.setValueAtTime(0.65, ctx.currentTime);
                    src.connect(lp);
                    lp.connect(g);
                } else {
                    src.connect(g);
                }
                g.connect(ctx.destination);
                src.start(0);
                return true;
            }
        } catch (_) {}

        this._playHtmlSfxFallback(url, volume, rate);
        return true;
    }

    _playHtmlSfxFallback(url, volume = 0.80, rate = 1.0) {
        if (this.muted) return;
        try {
            const a = new Audio(url);
            a.volume = Math.max(0, Math.min(1, volume));
            a.playbackRate = rate;
            const p = a.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
    }

    _preloadTavernBgmBytes(zoneOnly = "") {
        if (typeof fetch !== "function") return null;
        const wantTavern = !zoneOnly || zoneOnly === "tavern";
        const wantForest = !zoneOnly || zoneOnly !== "tavern";
        if (wantTavern && !this._rawBgmPromise) {
            this._rawBgmPromise = fetch(GOLDSHIRE_TAVERN_BGM_URL)
                .then((r) => (r.ok ? r.arrayBuffer() : null))
                .catch(() => null);
        }
        if (wantForest && !this._rawForestBgmPromise) {
            this._rawForestBgmPromise = fetch(ELWYNN_FOREST_BGM_URL)
                .then((r) => (r.ok ? r.arrayBuffer() : null))
                .catch(() => null);
        }
        if (wantForest && !this._rawNatureAmbPromise) {
            this._rawNatureAmbPromise = fetch(ELWYNN_NATURE_AMBIENCE_URL)
                .then((r) => (r.ok ? r.arrayBuffer() : null))
                .catch(() => null);
        }
        return wantTavern ? this._rawBgmPromise : this._rawForestBgmPromise;
    }

    _bindAutoUnlock() {
        const unlock = (ev) => {
            if (ev?.target?.closest?.("#bgmToggleBtn, #stageBgmQuickBtn, #muteToggleBtn, #hudMusicSwitchBtn, #wowMinimapMusicBtn")) {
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

    getActiveMusicLabel() {
        const musicOn = !this.muted && (this.bgmPlaying || this.wantBgm);
        const zoneName = this.currentZone === "tavern" ? "闪金酒馆" : "艾尔文森林";
        return `${zoneName}: ${musicOn ? "开" : "停"}`;
    }

    setZoneMusic(zoneName) {
        const isTavern = zoneName === "tavern" || zoneName === "inn" || zoneName === "cabin";
        const nextZone = isTavern ? "tavern" : "nature";
        const changed = this.currentZone !== nextZone;
        this.currentZone = nextZone;
        this.currentScene = isTavern ? "cabin" : "yard";

        const tavernVol = isTavern ? 0.38 : 0.0001;
        const forestVol = isTavern ? 0.0001 : 0.36;
        const ambVol = isTavern ? 0.0001 : 0.20;
        const fadeDur = changed ? 2.4 : 1.2;

        if (this.ctx && this.bgmPlaying && !this.muted) {
            const now = this.ctx.currentTime;
            const rampGain = (gNode, target) => {
                if (!gNode) return;
                const cur = Math.max(0.0001, gNode.gain.value || 0.0001);
                gNode.gain.cancelScheduledValues(now);
                gNode.gain.setValueAtTime(cur, now);
                gNode.gain.linearRampToValueAtTime(target, now + fadeDur);
            };
            rampGain(this._bgmGainNode, tavernVol);
            rampGain(this._forestGainNode, forestVol);
            rampGain(this._natureAmbGainNode, ambVol);
        }
        if (this.bgmPlaying && !this.muted) {
            this._smoothFadeHtmlAudio({
                tavern: isTavern ? 0.38 : 0.0,
                forest: isTavern ? 0.0 : 0.36,
                amb: isTavern ? 0.0 : 0.20,
                durationMs: fadeDur * 1000
            });
        }
        return nextZone;
    }

    _smoothFadeHtmlAudio({ tavern = 0, forest = 0, amb = 0, durationMs = 2400 } = {}) {
        if (this._htmlFadeTimer) {
            clearInterval(this._htmlFadeTimer);
            this._htmlFadeTimer = null;
        }
        const entries = [
            [this._fallbackAudioEl, tavern],
            [this._fallbackForestEl, forest],
            [this._fallbackNatureAmbEl, amb]
        ].filter(([el]) => Boolean(el));
        if (entries.length === 0) return;

        const starts = entries.map(([el]) => Number(el.volume) || 0);
        const t0 = performance.now();
        this._htmlFadeTimer = setInterval(() => {
            const u = Math.min(1, (performance.now() - t0) / Math.max(120, durationMs));
            // Smooth cosine S-curve fade-in / fade-out
            const s = 0.5 - 0.5 * Math.cos(u * Math.PI);
            entries.forEach(([el, target], i) => {
                try {
                    el.volume = Math.max(0, Math.min(1, starts[i] + (target - starts[i]) * s));
                } catch (_) {}
            });
            if (u >= 1) {
                clearInterval(this._htmlFadeTimer);
                this._htmlFadeTimer = null;
            }
        }, 45);
    }

    setSceneAmbience(scene) {
        return this.setZoneMusic(scene);
    }

    toggleBgm() {
        if (this.bgmPlaying || this._startingBgm || this.wantBgm) {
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
        return this.wantBgm;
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

    /* ================= Dual-Zone Seamless Crossfade: Elwynn Forest Nature vs Lion's Pride Inn Tavern ================= */

    async startBgm() {
        if (this.muted || this.bgmPlaying || this._startingBgm) return;
        const ctx = this._ensureCtx();
        const isTavern = this.currentZone === "tavern";

        if (!ctx) {
            this._startHtmlAudioFallback();
            return;
        }

        this._startingBgm = true;
        try {
            if (ctx.state === "suspended") {
                await ctx.resume().catch(() => {});
            }
            this._preloadTavernBgmBytes();

            const decodeOnce = async (existing, rawPromise) => {
                if (existing) return existing;
                const raw = await rawPromise;
                if (!raw) return null;
                return ctx.decodeAudioData(raw.slice(0)).catch(() => null);
            };

            const [tavBuf, forBuf, ambBuf] = await Promise.all([
                decodeOnce(this._decodedTavernBuffer, this._rawBgmPromise),
                decodeOnce(this._decodedForestBuffer, this._rawForestBgmPromise),
                decodeOnce(this._decodedNatureAmbBuffer, this._rawNatureAmbPromise)
            ]);
            this._decodedTavernBuffer = tavBuf;
            this._decodedForestBuffer = forBuf;
            this._decodedNatureAmbBuffer = ambBuf;

            if (this.muted || !this.wantBgm) {
                this._startingBgm = false;
                return;
            }

            if (tavBuf || forBuf) {
                this._stopWebAudioDeckNodes();
                const now = ctx.currentTime;

                if (tavBuf) {
                    const src = ctx.createBufferSource();
                    src.buffer = tavBuf;
                    src.loop = true;
                    const g = ctx.createGain();
                    const tv = isTavern ? 0.38 : 0.0001;
                    g.gain.setValueAtTime(0.0001, now);
                    g.gain.linearRampToValueAtTime(tv, now + 2.2);
                    src.connect(g);
                    g.connect(ctx.destination);
                    src.start(0);
                    this._bgmSourceNode = src;
                    this._bgmGainNode = g;
                }

                if (forBuf) {
                    const src = ctx.createBufferSource();
                    src.buffer = forBuf;
                    src.loop = true;
                    const g = ctx.createGain();
                    const fv = isTavern ? 0.0001 : 0.36;
                    g.gain.setValueAtTime(0.0001, now);
                    g.gain.linearRampToValueAtTime(fv, now + 2.2);
                    src.connect(g);
                    g.connect(ctx.destination);
                    src.start(0);
                    this._forestSourceNode = src;
                    this._forestGainNode = g;
                }

                if (ambBuf) {
                    const src = ctx.createBufferSource();
                    src.buffer = ambBuf;
                    src.loop = true;
                    const g = ctx.createGain();
                    const av = isTavern ? 0.0001 : 0.20;
                    g.gain.setValueAtTime(0.0001, now);
                    g.gain.linearRampToValueAtTime(av, now + 2.2);
                    src.connect(g);
                    g.connect(ctx.destination);
                    src.start(0);
                    this._natureAmbSourceNode = src;
                    this._natureAmbGainNode = g;
                }

                this.bgmPlaying = true;
            } else {
                this._startHtmlAudioFallback();
            }
        } catch (_) {
            this._startHtmlAudioFallback();
        } finally {
            this._startingBgm = false;
        }
    }

    _stopWebAudioDeckNodes() {
        for (const key of ["_bgmSourceNode", "_forestSourceNode", "_natureAmbSourceNode"]) {
            if (this[key]) {
                try { this[key].stop(); } catch (_) {}
                try { this[key].disconnect(); } catch (_) {}
                this[key] = null;
            }
        }
        for (const gKey of ["_bgmGainNode", "_forestGainNode", "_natureAmbGainNode"]) {
            if (this[gKey]) {
                try { this[gKey].disconnect(); } catch (_) {}
                this[gKey] = null;
            }
        }
    }

    _startHtmlAudioFallback() {
        if (this.muted || !this.wantBgm) return;
        const isTavern = this.currentZone === "tavern";
        try {
            if (!this._fallbackAudioEl) {
                const a = new Audio(GOLDSHIRE_TAVERN_BGM_URL);
                a.loop = true;
                a.preload = "auto";
                this._fallbackAudioEl = a;
            }
            if (!this._fallbackForestEl) {
                const f = new Audio(ELWYNN_FOREST_BGM_URL);
                f.loop = true;
                f.preload = "auto";
                this._fallbackForestEl = f;
            }
            if (!this._fallbackNatureAmbEl) {
                const n = new Audio(ELWYNN_NATURE_AMBIENCE_URL);
                n.loop = true;
                n.preload = "auto";
                this._fallbackNatureAmbEl = n;
            }
            this._fallbackAudioEl.volume = isTavern ? 0.38 : 0.0;
            this._fallbackForestEl.volume = isTavern ? 0.0 : 0.36;
            this._fallbackNatureAmbEl.volume = isTavern ? 0.0 : 0.20;
            this.bgmPlaying = true;
            for (const el of [this._fallbackAudioEl, this._fallbackForestEl, this._fallbackNatureAmbEl]) {
                const p = el.play();
                if (p && typeof p.catch === "function") {
                    p.catch(() => { this.bgmPlaying = false; });
                }
            }
        } catch (_) {}
    }

    stopBgm() {
        this.bgmPlaying = false;
        this._startingBgm = false;
        this._stopWebAudioDeckNodes();
        for (const el of [this._fallbackAudioEl, this._fallbackForestEl, this._fallbackNatureAmbEl]) {
            if (el) {
                try { el.pause(); } catch (_) {}
            }
        }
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

    /* ================= Authentic World of Warcraft UI, Quest Book Page-Turn & World Footstep SFX ================= */

    playPageTurn() {
        // Authentic WoW Spellbook / Quest Log Parchment Page Flip (`iAbilitiesTurnPageA/B/C`)
        const variants = ["pageTurnA", "pageTurnB", "pageTurnC"];
        const key = variants[this._pageTurnIdx % variants.length];
        this._pageTurnIdx += 1;
        const rate = 0.98 + (this._pageTurnIdx % 3) * 0.02;
        this._playWowSample(key, { volume: 0.88, rate });
    }

    playQuestOpen() {
        // Authentic WoW Quest Log Open (`iQuestLogOpenA`)
        this._playWowSample("questLogOpen", { volume: 0.82 });
    }

    playQuestClose() {
        // Authentic WoW Quest Log Close (`iQuestLogCloseA`)
        this._playWowSample("questLogClose", { volume: 0.76 });
    }

    playQuestAccept() {
        // Authentic WoW Quest Accepted Parchment & War-Drum (`iQuestActivate`)
        this._playWowSample("questActivate", { volume: 0.88 });
    }

    playObjectiveTick() {
        // Authentic WoW Quest Objective Progress Update (`iQuestUpdate`)
        this._playWowSample("questUpdate", { volume: 0.84 });
    }

    playQuestTurnIn() {
        // Authentic WoW Quest Completed Brass Horn Fanfare (`iQuestComplete`) + Coin Clink!
        this._playWowSample("questComplete", { volume: 0.90 });
        setTimeout(() => {
            if (!this.muted) this._playWowSample("lootCoin", { volume: 0.72 });
        }, 280);
    }

    playLevelUp() {
        // Authentic WoW Golden Pillar Level-Up Thunderous Fanfare (`LevelUp`)!
        this._playWowSample("levelUp", { volume: 0.92 });
    }

    playRedeemLoot() {
        // Authentic WoW Gold Coin Pouch Clink (`LootCoinLarge`)
        this._playWowSample("lootCoin", { volume: 0.88 });
    }

    playUiClick() {
        // Authentic WoW Stone/Brass Interface Button Click (`iUiInterfaceButtonA`)
        this._playWowSample("uiButton", { volume: 0.68 });
    }

    playSelectTarget() {
        // Authentic WoW Target / NPC Selection Click (`iSelectTarget`)
        this._playWowSample("selectTarget", { volume: 0.72 });
    }

    playDoorOpen() {
        // Authentic WoW Wooden Tavern / Homestead Door Creak & Latch (`Karazahn_WoodenDoors_Open_B`)
        this._playWowSample("doorWoodOpen", { volume: 0.74 });
    }

    playTigerRoar() {
        // Authentic WoW Saber-Tooth Tiger Mount Roar (`mTigerAggroA`)!
        this._playWowSample("tigerRoar", { volume: 0.84 });
    }

    playChairRelax(isLyingDown = true) {
        this._playWowSample(isLyingDown ? "stepWoodA" : "stepWoodB", { volume: 0.65, rate: isLyingDown ? 0.88 : 1.04 });
    }

    playHeroJump() {
        // Silent vocal-free jump per user requirement (2f946: 人物跳起来不要发出人声)
        return false;
    }

    playDruidShapeshift() {
        // Authentic WoW Druid Shapeshift Sound (`druidmorph_impact_base`)
        this._playWowSample("druidShapeshift", { volume: 0.82 });
    }

    playSwimSplash() {
        // Soft, soothing water entry ripple (ysan0: reduced ~80% in loudness + warm lowpass + anti-spam cooldown)
        if (this.muted) return;
        const nowMs = performance.now();
        if (nowMs - this._lastSwimSplashAt < 1400) return;
        this._lastSwimSplashAt = nowMs;
        this._playWowSample("swimSplash", { volume: 0.16, rate: 0.92, lowpassHz: 1100 });
    }

    playFootstep(surface = "grass", isMounted = false) {
        if (this.muted) return;
        const nowMs = performance.now();
        const minGapMs = surface === "water" ? 1150 : (isMounted ? 135 : 155);
        if (nowMs - this._lastFootstepAt < minGapMs) return;
        this._lastFootstepAt = nowMs;

        this._footstepToggle = (this._footstepToggle + 1) % 2;
        const isA = this._footstepToggle === 0;
        let key;
        let vol = 0.56;
        let lowpassHz = 0;
        if (surface === "water") {
            key = "swimStroke";
            vol = 0.10;
            lowpassHz = 860;
        } else if (isMounted) {
            key = isA ? "tigerStepA" : "tigerStepB";
            vol = 0.62;
        } else if (surface === "wood") {
            key = isA ? "stepWoodA" : "stepWoodB";
            vol = 0.60;
        } else if (surface === "stone") {
            key = isA ? "stepStoneA" : "stepStoneB";
            vol = 0.58;
        } else if (surface === "dirt") {
            key = isA ? "stepDirtA" : "stepDirtB";
            vol = 0.58;
        } else {
            key = isA ? "stepGrassA" : "stepGrassB";
            vol = 0.54;
        }
        const jitterRate = surface === "water"
            ? (0.86 + ((this._footstepToggle * 5 + Math.floor(nowMs) % 7) / 140))
            : (0.95 + ((this._footstepToggle * 7 + Math.floor(nowMs) % 11) / 110));
        this._playWowSample(key, { volume: vol, rate: jitterRate, lowpassHz });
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
    /**
     * Rolls and plays authentic World of Warcraft Tiger Roars for King Bangalash (虎王邦加拉什):
     * - 8% Rare Royal Stranglethorn King Roar (dual layered deep resonant WoW tiger roar!)
     * - 46% Authentic WoW mTigerAggroA Roar
     * - 46% Authentic WoW mTigerAttackA Roar
     */
    rollAndPlayCatMeow() {
        const roll = Math.random();
        if (roll < 0.08) {
            this._playWowSample("bangalashRoarA", { volume: 0.92, rate: 0.88 });
            setTimeout(() => {
                if (!this.muted) this._playWowSample("bangalashRoarB", { volume: 0.82, rate: 0.94 });
            }, 220);
            return {
                variant: "rare_royal",
                isRare: true,
                label: "【稀有王者虎啸！】虎王邦加拉什仰天发出荆棘谷百兽之王的震天咆哮！！",
                bubble: "✦ 吼嗷——！！👑 (王者虎啸!)"
            };
        }
        if (roll < 0.54) {
            this._playWowSample("bangalashRoarA", { volume: 0.86, rate: 1.0 });
            return {
                variant: "roar_aggro",
                isRare: false,
                label: "虎王邦加拉什威风凛凛地甩动虎尾，发出一声浑厚的魔兽虎啸！",
                bubble: "吼嗷——！！🐅"
            };
        }
        this._playWowSample("bangalashRoarB", { volume: 0.86, rate: 0.98 });
        return {
            variant: "roar_attack",
            isRare: false,
            label: "白虎之王邦加拉什低伏前爪，发出震彻庄园的威严虎啸！",
            bubble: "嗷呜——！！⚡"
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

    playGatlingPeaBurst(shots = 4) {
        if (this.muted) return;
        const ctx = this._ensureCtx();
        if (!ctx) return;
        const baseNow = ctx.currentTime;
        for (let i = 0; i < shots; i++) {
            const t0 = baseNow + i * 0.085;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(340, t0);
            osc.frequency.exponentialRampToValueAtTime(115, t0 + 0.068);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(0.16, t0 + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.072);
            osc.connect(gain);
            this._connectToHall(gain, { dry: 0.90, wet: 0.14 });
            osc.start(t0);
            osc.stop(t0 + 0.075);
        }
    }
}
