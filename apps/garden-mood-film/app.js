/**
 * apps/garden-mood-film/app.js
 * 秋园雅韵 · 东方电影级情绪短片放映厅
 */
function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
}

class GardenMoodCinema {
    constructor() {
        this.video = document.getElementById("moodVideo");
        this.videoBox = document.getElementById("videoBox");
        this.playOverlay = document.getElementById("playOverlay");
        this.playMasterBtn = document.getElementById("playMasterBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.muteBtn = document.getElementById("muteBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.progressTrack = document.getElementById("progressTrack");
        this.progressFill = document.getElementById("progressFill");
        this.timeLabel = document.getElementById("timeLabel");
        this.ambilight = document.getElementById("ambilightCanvas");
        this.ambiCtx = this.ambilight.getContext("2d");
        this._ambiTimer = null;

        this._bindEvents();
    }

    _bindEvents() {
        const togglePlay = () => {
            if (this.video.paused) {
                this.video.preload = "auto";
                this.video.play().catch(() => {});
            } else {
                this.video.pause();
            }
        };

        this.playOverlay.addEventListener("click", togglePlay);
        this.video.addEventListener("click", togglePlay);
        this.playPauseBtn.addEventListener("click", togglePlay);
        this.playMasterBtn.addEventListener("click", () => {
            this.video.preload = "auto";
            if (this.video.ended) this.video.currentTime = 0;
            this.video.play().catch(() => {});
        });

        this.restartBtn.addEventListener("click", () => {
            this.video.preload = "auto";
            this.video.currentTime = 0;
            this.video.play().catch(() => {});
        });

        this.muteBtn.addEventListener("click", () => {
            this.video.muted = !this.video.muted;
            this._syncUI();
        });

        this.fullscreenBtn.addEventListener("click", () => {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            } else if (this.videoBox.requestFullscreen) {
                this.videoBox.requestFullscreen().catch(() => {});
            } else if (this.video.webkitEnterFullscreen) {
                this.video.webkitEnterFullscreen();
            }
        });

        this.progressTrack.addEventListener("click", (ev) => {
            const rect = this.progressTrack.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            if (Number.isFinite(this.video.duration) && this.video.duration > 0) {
                this.video.currentTime = ratio * this.video.duration;
            }
        });

        document.querySelectorAll("[data-seek]").forEach((card) => {
            card.addEventListener("click", () => {
                const target = Number(card.dataset.seek) || 0;
                this.video.preload = "auto";
                this.video.currentTime = target;
                this.video.play().catch(() => {});
            });
        });

        this.video.addEventListener("play", () => {
            this._syncUI();
            this._syncAmbilight();
        });
        this.video.addEventListener("pause", () => {
            this._syncUI();
            this._syncAmbilight();
        });
        this.video.addEventListener("ended", () => {
            this._syncUI();
            this._syncAmbilight();
        });
        this.video.addEventListener("timeupdate", () => this._updateProgress());
        this.video.addEventListener("loadedmetadata", () => this._updateProgress());
    }

    _updateProgress() {
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 22;
        const cur = this.video.currentTime || 0;
        this.progressFill.style.width = `${Math.max(0, Math.min(100, (cur / dur) * 100))}%`;
        this.timeLabel.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    }

    _syncUI() {
        const playing = !this.video.paused && !this.video.ended;
        this.playOverlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放";
        this.muteBtn.textContent = this.video.muted ? "声音: 静音" : "声音: 开";
    }

    _syncAmbilight() {
        const playing = !this.video.paused && !this.video.ended;
        if (!playing || window.innerWidth <= 768) {
            if (this._ambiTimer) {
                clearInterval(this._ambiTimer);
                this._ambiTimer = null;
            }
            return;
        }
        if (!this._ambiTimer) {
            this._ambiTimer = setInterval(() => {
                if (!this.video.paused && !this.video.ended && this.video.readyState >= 2) {
                    try {
                        this.ambiCtx.drawImage(this.video, 0, 0, 64, 36);
                    } catch (_) {}
                }
            }, 110);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    new GardenMoodCinema();
});
