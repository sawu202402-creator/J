/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（金鸣 43 年 · 丁天惠分享先行预览版）
 */
const CLIPS = [
    {
        index: 0,
        badge: "完整合成片 · 28s",
        title: "《心回家的路》完整先行预览",
        lens: "开篇 AI 重绘片头 + 两段 AI 超清环绕 + 丁天惠画外音与中式配乐",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_金鸣43年先行预览完整版.mp4",
        quote: "一镜到底无缝衔接：00:00 开篇片头 → 00:06.8 青林谜镇瑞雪牌坊 → 00:17.0 暮色山亭暖灯云海。",
        scriptInfo: `【全片时间轴 & 逐字同步画外音】
00:00.0 - 00:06.8  [开篇片头] 心回家的路（上传院落图 AI 晨雾暖阳重构 + 大气中式竹笛弦乐引子）
00:06.8 - 00:17.0  [第一镜 · 青林谜镇瑞雪牌坊 AI 超清从右往左慢环绕]
  “各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。”
00:17.0 - 00:27.9  [第二镜 · 暮色山顶双层古亭 AI 超清云海暖灯慢环绕]
  “这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”`
    },
    {
        index: 1,
        badge: "分镜 01 · 06.8s",
        title: "开篇 · 心回家的路",
        lens: "上传山居图片 AI 晨雾暖阳重绘 · 宋刻题记缓推",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_shot1_opening.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_分镜01_开篇心回家的路.mp4",
        quote: "借鉴参考视频开篇归途题记版式，压印「心回家的路」主标题与大气中式器乐引子。",
        scriptInfo: `【分镜 01 · 开篇片头】
视觉底图：基于上传的徽派水景院落照片，经 Google AI Studio gemini-3.1-flash-image 重新 AI 渲染破晓晨雾与暖金阳光
动态生成：gemini-omni-1.2-flash 航拍缓慢推进镜头
片头题记：COUNTRY ROAD · TAKE YOU HOME / 心回家的路 / 金鸣 43 年 · 分享者 丁天惠`
    },
    {
        index: 2,
        badge: "分镜 02 · 10.3s",
        title: "瑞雪牌坊慢环绕（AI 超清）",
        lens: "附件视频 1 超清重制 · 松赞高山冷蓝暖金滤镜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_shot2_paifang.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp2_paifang_ai.webp",
        downloadName: "jm_分镜02_瑞雪牌坊AI超清环绕.mp4",
        quote: "“各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。”",
        scriptInfo: `【分镜 02 · 附件视频 1 AI 超清 + 松赞滤镜重制】
运镜特征：镜头非常缓慢地从右往左环绕「青林谜镇」瑞雪红檐白石牌坊
色彩升级：告别原素材阴天灰白平光，注入松赞纪录片标志性的高山冷黛蓝云雾与破晓暖金轮廓光
同步旁白：“各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。”`
    },
    {
        index: 3,
        badge: "分镜 03 · 10.9s",
        title: "暮色山亭慢环绕（AI 超清）",
        lens: "附件视频 2 超清重制 · 暮色云海与琥珀檐灯滤镜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_shot3_pavilion.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp3_pavilion_ai.webp",
        downloadName: "jm_分镜03_暮色山亭AI超清环绕.mp4",
        quote: "“这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”",
        scriptInfo: `【分镜 03 · 附件视频 2 AI 超清 + 松赞滤镜重制】
运镜特征：镜头非常缓慢地环绕山顶双层飞檐古亭，远山云海静谧流淌
画质升级：彻底消除原 720p 视频暗部噪点与压缩模糊，超清还原飞檐花窗木构与冷蓝暮色对比暖金亭灯
同步旁白：“这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”`
    }
];

function fmtSec(s) {
    const sec = Math.max(0, Math.floor(Number(s) || 0));
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class JinmingPreviewCinema {
    constructor() {
        this.currentIndex = 0;
        this.video = document.getElementById("docVideo");
        this.viewport = document.getElementById("videoViewport");
        this.ambilight = document.getElementById("ambilightCanvas");
        this.ambiCtx = this.ambilight.getContext("2d");

        this.bigPlayOverlay = document.getElementById("bigPlayOverlay");
        this.downloadChapterLink = document.getElementById("downloadChapterLink");
        this.promptCodeBox = document.getElementById("promptCodeBox");
        this.chaptersGrid = document.getElementById("chaptersGrid");

        this.playFullFilmBtn = document.getElementById("playFullFilmBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.muteBtn = document.getElementById("muteBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.progressTrack = document.getElementById("masterProgressTrack");
        this.progressFill = document.getElementById("masterProgressFill");

        this._renderClipCards();
        this._bindEvents();
        this.selectClip(0, false);
        this._startAmbilightLoop();
    }

    _renderClipCards() {
        this.chaptersGrid.innerHTML = "";
        for (const clip of CLIPS) {
            const card = document.createElement("article");
            card.className = "chapter-card";
            card.dataset.idx = String(clip.index);
            card.innerHTML = `
                <div class="chapter-thumb-box">
                    <img src="${clip.posterUrl}" alt="${clip.title}" loading="lazy" />
                    <span class="chapter-idx-tag">${clip.badge}</span>
                </div>
                <div class="chapter-body">
                    <h3>${clip.title}</h3>
                    <div class="chapter-lens">${clip.lens}</div>
                    <p class="chapter-quote">${clip.quote}</p>
                </div>
            `;
            card.addEventListener("click", () => this.selectClip(clip.index, true));
            this.chaptersGrid.appendChild(card);
        }
    }

    _bindEvents() {
        const togglePlay = () => {
            if (this.video.paused) {
                this.video.play().catch(() => {});
            } else {
                this.video.pause();
            }
        };

        this.bigPlayOverlay.addEventListener("click", togglePlay);
        this.video.addEventListener("click", togglePlay);
        this.playPauseBtn.addEventListener("click", togglePlay);

        this.playFullFilmBtn.addEventListener("click", () => {
            this.selectClip(0, true);
            this.video.currentTime = 0;
        });

        this.restartBtn.addEventListener("click", () => {
            this.video.currentTime = 0;
            this.video.play().catch(() => {});
        });

        this.muteBtn.addEventListener("click", () => {
            this.video.muted = !this.video.muted;
            this._syncControlStates();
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

        this.progressTrack.addEventListener("click", (ev) => {
            const rect = this.progressTrack.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            if (Number.isFinite(this.video.duration) && this.video.duration > 0) {
                this.video.currentTime = ratio * this.video.duration;
            }
        });

        this.video.addEventListener("play", () => this._syncControlStates());
        this.video.addEventListener("pause", () => this._syncControlStates());
        this.video.addEventListener("timeupdate", () => this._updateProgress());
        this.video.addEventListener("loadedmetadata", () => this._updateProgress());
        this.video.addEventListener("ended", () => this._syncControlStates());
    }

    selectClip(index, autoplay = false) {
        const clip = CLIPS[index] || CLIPS[0];
        this.currentIndex = clip.index;

        this.video.src = clip.videoUrl;
        this.video.poster = clip.posterUrl;
        this.downloadChapterLink.href = clip.videoUrl;
        this.downloadChapterLink.download = clip.downloadName;
        this.promptCodeBox.textContent = clip.scriptInfo;

        this.chaptersGrid.querySelectorAll(".chapter-card").forEach((c) => {
            c.classList.toggle("is-active", Number(c.dataset.idx) === clip.index);
        });

        this._updateProgress();
        this._syncControlStates();

        if (autoplay) {
            this.video.play().catch(() => {});
        }
    }

    _updateProgress() {
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 28;
        const cur = this.video.currentTime || 0;
        const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
        this.progressFill.style.width = `${pct}%`;

        const clip = CLIPS[this.currentIndex] || CLIPS[0];
        this.timeReadout.textContent = `${clip.title} · ${fmtSec(cur)} / ${fmtSec(dur)}`;
    }

    _syncControlStates() {
        const playing = !this.video.paused && !this.video.ended;
        this.bigPlayOverlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放";
        this.muteBtn.textContent = this.video.muted ? "声音: 静音" : "声音: 开";
    }

    _startAmbilightLoop() {
        const tick = () => {
            if (!this.video.paused && !this.video.ended && this.video.readyState >= 2) {
                try {
                    this.ambiCtx.drawImage(this.video, 0, 0, 64, 36);
                } catch (_) {}
            }
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__OMNI_DOC_APP__ = new JinmingPreviewCinema();
});
