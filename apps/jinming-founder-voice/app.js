/**
 * apps/jinming-founder-voice/app.js
 * 金鸣 43 年致辞 · 丁天惠原声文字图像视频工作台 (v1.1.0)
 */
const VIDEO_EDITIONS = {
    bgm: "/apps/jinming-founder-voice/assets/ding_tianhui_43yr_text_video_bgm.mp4",
    dry: "/apps/jinming-founder-voice/assets/ding_tianhui_43yr_text_video_dry.mp4",
};

function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class FounderTextVideoStudio {
    constructor() {
        this.video = document.getElementById("mainTextVideo");
        this.viewport = document.getElementById("videoViewport");
        this.overlay = document.getElementById("videoPlayOverlay");
        this.refVideo = document.getElementById("refVideo");
        this.canvas = document.getElementById("waveCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.tabBgmVideoBtn = document.getElementById("tabBgmVideoBtn");
        this.tabDryVideoBtn = document.getElementById("tabDryVideoBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.segmentsGrid = document.getElementById("segmentsGrid");
        this.speedGroup = document.getElementById("speedGroup");
        this.specDurationText = document.getElementById("specDurationText");
        this.headerMetaBadge = document.getElementById("headerMetaBadge");

        this.mode = "bgm";
        this.rate = 1.0;
        this.durationSec = 122.49;
        this.peaks = [];
        this.segments = [];

        this._init();
    }

    async _init() {
        try {
            const resp = await fetch("/apps/jinming-founder-voice/assets/timeline.json");
            if (resp.ok) {
                const data = await resp.json();
                this.durationSec = Number(data.durationSec) || 122.49;
                this.peaks = Array.isArray(data.peaks) ? data.peaks : [];
                this.segments = Array.isArray(data.segments) ? data.segments : [];
            }
        } catch (_) {}

        const durStr = fmtTime(Math.round(this.durationSec));
        this.timeReadout.textContent = `00:00 / ${durStr}`;
        if (this.specDurationText) {
            this.specDurationText.textContent = `${durStr}（460 字全文）`;
        }
        if (this.headerMetaBadge) {
            this.headerMetaBadge.textContent = `全文 460 字 · 时长 ${durStr} · 丁天惠原声音色与语速 1:1 同步`;
        }

        this._renderSegments();
        this._bindEvents();
        this._drawWaveform(0);
    }

    _renderSegments() {
        const frag = document.createDocumentFragment();
        for (const seg of this.segments) {
            const card = document.createElement("article");
            card.className = "seg-card";
            card.dataset.idx = String(seg.index);
            card.innerHTML = `
                <div class="seg-meta">
                    <span>第 ${String(seg.index).padStart(2, "0")} 节</span>
                    <span>${fmtTime(seg.startSec)} – ${fmtTime(seg.endSec)}</span>
                </div>
                <p class="seg-text">${seg.text}</p>
            `;
            card.addEventListener("click", () => {
                if (this.refVideo && !this.refVideo.paused) {
                    this.refVideo.pause();
                }
                this.video.preload = "auto";
                this.video.currentTime = seg.startSec;
                this.video.playbackRate = this.rate;
                this.video.play().catch(() => {});
            });
            frag.appendChild(card);
        }
        this.segmentsGrid.replaceChildren(frag);
    }

    _switchMode(nextMode) {
        if (this.mode === nextMode) return;
        const wasPlaying = !this.video.paused && !this.video.ended;
        const curT = this.video.currentTime || 0;
        this.mode = nextMode;
        this.tabBgmVideoBtn.classList.toggle("is-active", nextMode === "bgm");
        this.tabDryVideoBtn.classList.toggle("is-active", nextMode === "dry");

        this.video.preload = "auto";
        this.video.src = VIDEO_EDITIONS[nextMode];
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
            if (this.refVideo && !this.refVideo.paused) {
                this.refVideo.pause();
            }
            this.video.preload = "auto";
            this.video.playbackRate = this.rate;
            this.video.play().catch(() => {});
        } else {
            this.video.pause();
        }
    }

    _bindEvents() {
        this.tabBgmVideoBtn.addEventListener("click", () => this._switchMode("bgm"));
        this.tabDryVideoBtn.addEventListener("click", () => this._switchMode("dry"));

        this.playPauseBtn.addEventListener("click", () => this._togglePlay());
        this.overlay.addEventListener("click", () => this._togglePlay());
        this.video.addEventListener("click", () => this._togglePlay());

        this.restartBtn.addEventListener("click", () => {
            if (this.refVideo && !this.refVideo.paused) {
                this.refVideo.pause();
            }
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

        if (this.refVideo) {
            this.refVideo.addEventListener("play", () => {
                if (!this.video.paused) {
                    this.video.pause();
                }
            });
        }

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
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放视频";

        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : this.durationSec;
        const cur = this.video.currentTime || 0;
        const ratio = Math.max(0, Math.min(1, cur / Math.max(1, dur)));
        this.timeReadout.textContent = `${fmtTime(cur)} / ${fmtTime(Math.round(dur))}`;

        this._drawWaveform(ratio);

        let activeSeg = null;
        for (const seg of this.segments) {
            if (cur >= seg.startSec - 0.08 && cur <= seg.endSec + 0.45) {
                activeSeg = seg;
            }
        }
        this.segmentsGrid.querySelectorAll(".seg-card").forEach((c) => {
            c.classList.toggle("is-active", activeSeg && Number(c.dataset.idx) === activeSeg.index);
        });
    }

    _drawWaveform(progressRatio) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(260, Math.floor(this.canvas.clientWidth || 860));
        const cssH = Math.max(44, Math.floor(this.canvas.clientHeight || 54));
        if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
            this.canvas.width = cssW * dpr;
            this.canvas.height = cssH * dpr;
        }
        const ctx = this.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const bars = this.peaks.length ? this.peaks : Array.from({ length: 140 }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(i * 0.23)));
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
            ctx.fillStyle = i <= cutIdx ? "#ebd094" : "rgba(229, 193, 123, 0.24)";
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
    window.__FOUNDER_TEXT_VIDEO_STUDIO__ = new FounderTextVideoStudio();
});
