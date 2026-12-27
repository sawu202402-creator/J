/**
 * apps/jinming-dior-opening/app.js
 * 金鸣 43 年开场序章 · 迪奥工坊回忆叙事 4K 精修工作台
 */
const EDITIONS = {
    master: "/apps/jinming-dior-opening/assets/jinming_dior_opening_4k_master.mp4",
    clean: "/apps/jinming-dior-opening/assets/jinming_dior_opening_clean_hd.mp4",
};

function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class DiorOpeningStudio {
    constructor() {
        this.video = document.getElementById("openVideo");
        this.viewport = document.getElementById("videoViewport");
        this.overlay = document.getElementById("playOverlay");
        this.playPillText = document.getElementById("playPillText");
        this.tabMasterBtn = document.getElementById("tabMasterBtn");
        this.tabCleanBtn = document.getElementById("tabCleanBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.headerMetaBadge = document.getElementById("headerMetaBadge");
        this.speedGroup = document.getElementById("speedGroup");
        this.chaptersGrid = document.getElementById("chaptersGrid");
        this.canvas = document.getElementById("waveCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.mode = "master";
        this.rate = 1.0;
        this.durationSec = 54.0;
        this.peaks = [];
        this.chapters = [];

        this._init();
    }

    async _init() {
        try {
            const resp = await fetch("/apps/jinming-dior-opening/assets/opening_meta.json");
            if (resp.ok) {
                const data = await resp.json();
                this.durationSec = Number(data.durationSec) || 54.0;
                this.peaks = Array.isArray(data.peaks) ? data.peaks : [];
                this.chapters = Array.isArray(data.chapters) ? data.chapters : [];
            }
        } catch (_) {}

        const durLabel = fmtTime(Math.round(this.durationSec));
        this.timeReadout.textContent = `00:00 / ${durLabel}`;
        if (this.headerMetaBadge) {
            this.headerMetaBadge.textContent = `温润女性融合声线 · 180 字/分钟沉静语速 · 全长 ${durLabel}`;
        }
        if (this.playPillText) {
            this.playPillText.textContent = `点击有声播放 · 迪奥工坊回忆叙事 4K 开场大片（${durLabel}）`;
        }

        this._renderChapters();
        this._bindEvents();
        this._drawWaveform(0);
    }

    _renderChapters() {
        const frag = document.createDocumentFragment();
        for (const ch of this.chapters) {
            const card = document.createElement("article");
            card.className = "chap-card";
            card.dataset.idx = String(ch.index);
            card.innerHTML = `
                <div class="chap-meta">
                    <span>第 ${ch.index} 幕</span>
                    <span>${fmtTime(ch.startSec)} – ${fmtTime(ch.endSec)}</span>
                </div>
                <h3 class="chap-title">${ch.title}</h3>
                <p class="chap-vo">“${ch.vo}”</p>
                <p class="chap-trans">🎞 转场叙事：${ch.transition}</p>
            `;
            card.addEventListener("click", () => {
                this.video.preload = "auto";
                this.video.currentTime = ch.startSec;
                this.video.playbackRate = this.rate;
                this.video.play().catch(() => {});
            });
            frag.appendChild(card);
        }
        this.chaptersGrid.replaceChildren(frag);
    }

    _switchEdition(nextMode) {
        if (this.mode === nextMode) return;
        const wasPlaying = !this.video.paused && !this.video.ended;
        const curT = this.video.currentTime || 0;
        this.mode = nextMode;
        this.tabMasterBtn.classList.toggle("is-active", nextMode === "master");
        this.tabCleanBtn.classList.toggle("is-active", nextMode === "clean");

        this.video.preload = "auto";
        this.video.src = EDITIONS[nextMode];
        this.video.addEventListener(
            "loadedmetadata",
            () => {
                this.video.currentTime = Math.min(curT, Math.max(0, (this.video.duration || this.durationSec) - 0.1));
                this.video.playbackRate = this.rate;
                if (wasPlaying) {
                    this.video.play().catch(() => {});
                }
            },
            { once: true }
        );
        this.video.load();
    }

    _togglePlay() {
        if (this.video.paused) {
            this.video.preload = "auto";
            this.video.playbackRate = this.rate;
            this.video.play().catch(() => {});
        } else {
            this.video.pause();
        }
    }

    _bindEvents() {
        this.tabMasterBtn.addEventListener("click", () => this._switchEdition("master"));
        this.tabCleanBtn.addEventListener("click", () => this._switchEdition("clean"));

        this.playPauseBtn.addEventListener("click", () => this._togglePlay());
        this.overlay.addEventListener("click", () => this._togglePlay());
        this.video.addEventListener("click", () => this._togglePlay());

        this.restartBtn.addEventListener("click", () => {
            this.video.preload = "auto";
            this.video.currentTime = 0;
            this.video.playbackRate = this.rate;
            this.video.play().catch(() => {});
        });

        this.fullscreenBtn.addEventListener("click", () => {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            } else if (this.viewport.requestFullscreen) {
                this.viewport.requestFullscreen().catch(() => {});
            } else if (this.video.webkitEnterFullscreen) {
                this.video.webkitEnterFullscreen();
            }
        });

        this.speedGroup.querySelectorAll(".speed-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.rate = Number(btn.dataset.rate) || 1.0;
                if ("preservesPitch" in this.video) this.video.preservesPitch = true;
                if ("webkitPreservesPitch" in this.video) this.video.webkitPreservesPitch = true;
                this.video.playbackRate = this.rate;
                this.speedGroup.querySelectorAll(".speed-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
            });
        });

        this.canvas.addEventListener("click", (ev) => {
            const rect = this.canvas.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : this.durationSec;
            this.video.preload = "auto";
            this.video.currentTime = ratio * dur;
            this._syncUI();
        });

        this.video.addEventListener("play", () => this._syncUI());
        this.video.addEventListener("pause", () => this._syncUI());
        this.video.addEventListener("ended", () => this._syncUI());
        this.video.addEventListener("timeupdate", () => this._syncUI());
        this.video.addEventListener("loadedmetadata", () => this._syncUI());
        window.addEventListener("resize", () => this._syncUI());
    }

    _syncUI() {
        const playing = !this.video.paused && !this.video.ended;
        this.overlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放开场";

        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : this.durationSec;
        const cur = this.video.currentTime || 0;
        const ratio = Math.max(0, Math.min(1, cur / Math.max(1, dur)));
        this.timeReadout.textContent = `${fmtTime(cur)} / ${fmtTime(Math.round(dur))}`;

        this._drawWaveform(ratio);

        let activeIdx = null;
        for (const ch of this.chapters) {
            if (cur >= ch.startSec && cur <= ch.endSec) {
                activeIdx = ch.index;
            }
        }
        this.chaptersGrid.querySelectorAll(".chap-card").forEach((c) => {
            c.classList.toggle("is-active", activeIdx !== null && Number(c.dataset.idx) === activeIdx);
        });
    }

    _drawWaveform(progressRatio) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(260, Math.floor(this.canvas.clientWidth || 900));
        const cssH = Math.max(44, Math.floor(this.canvas.clientHeight || 54));
        if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
            this.canvas.width = cssW * dpr;
            this.canvas.height = cssH * dpr;
        }
        const ctx = this.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const bars = this.peaks.length ? this.peaks : Array.from({ length: 150 }, (_, i) => 0.22 + 0.55 * Math.abs(Math.sin(i * 0.22)));
        const n = bars.length;
        const step = cssW / n;
        const barW = Math.max(2, step * 0.62);
        const midY = cssH * 0.5;
        const cutIdx = progressRatio * n;

        for (let i = 0; i < n; i++) {
            const amp = Math.max(0.08, Math.min(1, bars[i]));
            const h = Math.max(4, amp * cssH * 0.84);
            const x = i * step + (step - barW) * 0.5;
            const y = midY - h * 0.5;
            ctx.fillStyle = i <= cutIdx ? "#ecd094" : "rgba(228, 191, 122, 0.23)";
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(x, y, barW, h, 2);
            } else {
                ctx.rect(x, y, barW, h);
            }
            ctx.fill();
        }
        ctx.restore();
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__DIOR_OPENING_STUDIO__ = new DiorOpeningStudio();
});
