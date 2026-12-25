/**
 * apps/jinming-homeward-43yr/app.js
 * 金鸣 43 年 ·《回家的路》口述纪实成片与 16 幕分镜工作台
 */
function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class HomewardDocumentaryApp {
    constructor() {
        this.video = document.getElementById("homewardVideo");
        this.viewport = document.getElementById("videoViewport");
        this.overlay = document.getElementById("playOverlay");
        this.playPillLabel = document.getElementById("playPillLabel");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.heroMetaBadge = document.getElementById("heroMetaBadge");
        this.copyBtn = document.getElementById("copyPolishedScriptBtn");
        this.speedGroup = document.getElementById("speedGroup");
        this.scenesGrid = document.getElementById("scenesGrid");
        this.canvas = document.getElementById("waveCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.durationSec = 390;
        this.rate = 1.0;
        this.peaks = [];
        this.scenes = [];

        this._init();
    }

    async _init() {
        try {
            const resp = await fetch("/apps/jinming-homeward-43yr/assets/homeward43_story.json");
            if (resp.ok) {
                const data = await resp.json();
                this.durationSec = Number(data.durationSec) || 390;
                this.peaks = Array.isArray(data.peaks) ? data.peaks : [];
                this.scenes = Array.isArray(data.scenes) ? data.scenes : [];
            }
        } catch (_) {}

        const durLabel = fmtTime(Math.round(this.durationSec));
        this.timeReadout.textContent = `00:00 / ${durLabel}`;
        if (this.heroMetaBadge) {
            this.heroMetaBadge.textContent = `1920×1080 Full HD · 全长 ${durLabel} · 16 幕分镜与丁天惠原声同步`;
        }
        if (this.playPillLabel) {
            this.playPillLabel.textContent = `点击有声播放 · 金鸣 43 年《回家的路》纪实大片（${durLabel}）`;
        }

        this._renderScenes();
        this._bindEvents();
        this._drawWaveform(0);
    }

    _renderScenes() {
        const frag = document.createDocumentFragment();
        for (const sc of this.scenes) {
            const card = document.createElement("article");
            card.className = "scene-card";
            card.dataset.sid = String(sc.sceneIndex);

            const notesHtml = Array.isArray(sc.notes) && sc.notes.length
                ? `<div class="scene-polish-note">✨ 润色说明：${sc.notes.join("；")}</div>`
                : "";

            const padId = String(sc.sceneIndex).padStart(2, "0");
            card.innerHTML = `
                <div class="scene-thumb-wrap">
                    <img src="${sc.posterUrl}" alt="${sc.chapter}" loading="lazy" decoding="async" />
                    <span class="scene-time-badge">第 ${padId} 幕 · ${fmtTime(sc.startSec)} – ${fmtTime(sc.endSec)}</span>
                    <span class="scene-cue-badge">原稿分镜：${sc.cues}</span>
                </div>
                <div class="scene-body">
                    <div class="scene-head-row">
                        <h3 class="scene-title">${sc.chapter}</h3>
                        <a class="scene-dl-link" href="${sc.posterUrl}" download="金鸣43年_第${padId}幕_${sc.chapter}.webp">⬇ 分镜图</a>
                    </div>
                    <p class="scene-script">${sc.text}</p>
                    ${notesHtml}
                </div>
            `;

            card.addEventListener("click", (ev) => {
                if (ev.target && ev.target.closest(".scene-dl-link")) return;
                this.video.preload = "auto";
                this.video.currentTime = sc.startSec;
                this.video.playbackRate = this.rate;
                this.video.play().catch(() => {});
            });
            frag.appendChild(card);
        }
        this.scenesGrid.replaceChildren(frag);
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

        if (this.copyBtn) {
            this.copyBtn.addEventListener("click", async () => {
                const fullTxt = this.scenes.map((s) => `【${s.chapter}】\n${s.text}`).join("\n\n");
                try {
                    await navigator.clipboard.writeText(fullTxt);
                    const orig = this.copyBtn.textContent;
                    this.copyBtn.textContent = "✅ 已复制润色后全文";
                    setTimeout(() => {
                        this.copyBtn.textContent = orig;
                    }, 2200);
                } catch (_) {}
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
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放全片";

        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : this.durationSec;
        const cur = this.video.currentTime || 0;
        const ratio = Math.max(0, Math.min(1, cur / Math.max(1, dur)));
        this.timeReadout.textContent = `${fmtTime(cur)} / ${fmtTime(Math.round(dur))}`;

        this._drawWaveform(ratio);

        let activeSid = null;
        for (const sc of this.scenes) {
            if (cur >= sc.startSec && cur <= sc.endSec) {
                activeSid = sc.sceneIndex;
            }
        }
        this.scenesGrid.querySelectorAll(".scene-card").forEach((c) => {
            c.classList.toggle("is-active", activeSid !== null && Number(c.dataset.sid) === activeSid);
        });
    }

    _drawWaveform(progressRatio) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(260, Math.floor(this.canvas.clientWidth || 900));
        const cssH = Math.max(44, Math.floor(this.canvas.clientHeight || 56));
        if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
            this.canvas.width = cssW * dpr;
            this.canvas.height = cssH * dpr;
        }
        const ctx = this.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const bars = this.peaks.length ? this.peaks : Array.from({ length: 160 }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(i * 0.21)));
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
            ctx.fillStyle = i <= cutIdx ? "#ecd094" : "rgba(228, 191, 120, 0.23)";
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
    window.__HOMEWARD_DOC_APP__ = new HomewardDocumentaryApp();
});
