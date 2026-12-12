/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（金鸣 43 年 · 第一段 + 第二段 + 第三段迪奥工坊手工篇 v2.2.0）
 */
const CLIPS = [
    {
        index: 0,
        badge: "第一至三段完整片 · 01:00",
        title: "《心回家的路》第一至三段完整版",
        lens: "开篇归途 → 43年致辞 → 黄鹤楼胭脂路寻根 → 真实4K迪奥工坊手工篇",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_第一至三段完整连贯版.mp4",
        quote: "从第二段推近「金鸣服饰」门头自然过渡至高定工坊：基于 4K 匠人实拍原片精修迪奥微距光影，100% 真实正向走针无重复。",
        scriptInfo: `【第一至三段 60 秒完整时间轴】
00:00.0 - 00:27.4  [第一段 · 心回家的路开篇 & 43 年初心致辞]
  “各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”
00:27.4 - 00:45.6  [第二段 · 黄鹤楼大景 → 脚下胭脂路推进 → 美化后金鸣服饰门头与旗袍佳人]
  “到今天为止，我们金鸣有了 1 家老店和 1 家沙龙店，还有 5 位全国深度合作伙伴。”
00:45.6 - 00:59.6  [第三段 · 真实 4K 匠人原片迪奥高定工坊 Dior Savoir-Faire 微距手工篇]
  · 00:45.6 - 00:50.2  红呢礼服立体珍珠与母贝花瓣实拍穿针引线（4K 100mm 微距慢镜头）
  · 00:50.2 - 00:54.2  斜侧宝蓝与朱红真丝云肩织金滚边微距弧线走针（已删除前置跳切重复段并按要求倒放顺滑衔接）
  · 00:54.2 - 00:59.1  正面双手沉稳压线收针（固定机位 100mm 微距，针脚高频上下走针且红蓝织金面料平稳推进）`
    },
    {
        index: 1,
        badge: "新增第三段 · 14s",
        title: "第三段 · 迪奥高定工坊手工展示篇",
        lens: "4K 原片精剪去重 · Dior 100mm 微距浅景深与 Kodak 500T 滤镜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section3_dior.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp5_beading_dior.webp",
        downloadName: "jm_第三段_迪奥高定工坊手工展示篇.mp4",
        quote: "精选三镜一气呵成：手工母贝珠绣 → 斜侧云肩织金滚边（去重倒放） → 正面针脚高频缝合与面料自然微移推进。",
        scriptInfo: `【第三段独立检视 · 迪奥高定工坊精剪与动态调优（v2.2.3）】
第 1 镜（00:00 - 00:05）：手工珠绣穿针 —— 4K 实拍升格慢镜头，柔化过曝为香槟暖光，径向 f/1.8 微距浅景深聚焦针尖与母贝珍珠。
第 2 镜（00:05 - 00:09）：斜侧云肩织金滚边 —— 已完整去掉原第二镜头跳切前的重复半段，单独保留原第三镜头并按要求执行倒放升格与迪奥胶片调色。
第 3 镜（00:09 - 00:14）：正面双手压线收针 —— 固定 100mm 微距取景（完全裁净上方衣袖干扰），精钢针脚真实高频上下缝合，同时红蓝织金面料向压脚内自然平稳微移推进。`
    },
    {
        index: 2,
        badge: "第二段 · 20s",
        title: "第二段 · 黄鹤楼至胭脂路金鸣服饰",
        lens: "黄鹤楼大景转下 → 胭脂路路口慢推 → 美化后金鸣服饰旗袍门头",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section2_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec2_huanghelou.webp",
        downloadName: "jm_第二段_黄鹤楼至胭脂路金鸣服饰.mp4",
        quote: "“到今天为止我们金鸣有了 1 家老店和 1 家沙龙店，还有 5 位全国深度合作伙伴。”",
        scriptInfo: `【第二段独立回顾】
黄鹤楼晨雾金晖大景 → 俯转至脚下胭脂路路口推进 → 推近至美化后的金鸣服饰旗袍女性门头。`
    },
    {
        index: 3,
        badge: "第一段 · 27s",
        title: "第一段 · 开篇与 43 年初心致辞",
        lens: "心回家的路开篇 + 青林谜镇牌坊与暮色山亭 AI 超清环绕",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section1_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp2_paifang_ai.webp",
        downloadName: "jm_第一段_心回家的路开篇与致辞.mp4",
        quote: "“各位金鸣的家人，大家好。我是丁天惠……这条路，我们一走就是 43 年。”",
        scriptInfo: `【第一段独立回顾】
上传院落图 AI 晨雾暖阳重构「心回家的路」片头 + 两段环绕视频 AI 超清松赞滤镜重制 + 丁天惠致辞。`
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
        this.playSec3OnlyBtn = document.getElementById("playSec3OnlyBtn");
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

        this.playSec3OnlyBtn.addEventListener("click", () => {
            this.selectClip(1, true);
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
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 66;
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
