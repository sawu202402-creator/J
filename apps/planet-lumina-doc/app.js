/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（金鸣 43 年 · 第一至四段连贯预览版 v2.3.0）
 */
const CLIPS = [
    {
        index: 0,
        badge: "第一至四段完整片 · 01:20",
        title: "《心回家的路》第一至四段完整版",
        lens: "开篇归途 → 43年致辞 → 黄鹤楼胭脂路 → 微距手工 → 高定纸版与面料篇",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_第一至四段完整连贯版.mp4",
        quote: "四段无缝串联：从开篇山居归途、胭脂路金鸣老店，深入迪奥高定工坊级微距珠绣走针与极简规整的纸版面料殿堂。",
        scriptInfo: `【第一至四段 80 秒完整时间轴】
00:00.0 - 00:27.4  [第一段 · 心回家的路开篇 & 43 年初心致辞]
  “各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”
00:27.4 - 00:45.6  [第二段 · 黄鹤楼大景 → 脚下胭脂路推进 → 美化后金鸣服饰门头与旗袍佳人]
  “到今天为止，我们金鸣有了 1 家老店和 1 家沙龙店，还有 5 位全国深度合作伙伴。”
00:45.6 - 00:57.7  [第三段 · 迪奥高定工坊微距手工篇]
  手工立体母贝珠绣 → 斜侧云肩织金滚边（去重倒放） → 正面针脚高频缝合与面料微移推进
00:57.7 - 01:19.1  [第四段 · 满满当当真实客订纸版原貌 & 极简规整中文木牌高定面料篇]
  · 00:57.7 - 01:02.3  4K 原片实拍：穿行于满满当当的数千套真实客订纸版长廊（迪奥胶片滤镜）
  · 01:02.3 - 01:06.6  4K 原片实拍：上下双层满墙层叠的真实客订牛皮纸版（已去掉出戏的西式纸版）
  · 01:06.6 - 01:12.1  极简净空后的高定裁剪大案（织金丝绸、纸版、黄铜剪）与两侧通顶面料墙推进
  · 01:12.1 - 01:19.1  深胡桃木高定面料柜缓慢微推，木牌刻写纯中文「桑蚕重缎」「织金云锦」「真丝香云纱」`
    },
    {
        index: 1,
        badge: "新增第四段 · 21s",
        title: "第四段 · 满架客订纸版与中文木牌面料篇",
        lens: "真实客订纸版原貌满满当当 · 裁剪大厅净空规整 · 纯中文木牌面料柜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section4_atelier.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp11_fabrics_dior.webp",
        downloadName: "jm_第四段_满架客订纸版与中文木牌面料篇.mp4",
        quote: "100% 还原原片满满当当的真实客订纸版原貌（已移除出戏第 2 镜），裁剪大厅极简净空，收尾面料柜木牌刻写纯中文。",
        scriptInfo: `【第四段独立检视 · 满满当当真实客订纸版 + 纯中文木牌面料柜（v2.3.1）】
第 1 镜（00:00 - 00:05.0）：满满当当客订纸版长廊 —— 直接采用 4K 60fps 原片实拍升格慢镜头 + 迪奥工坊胶片调色，真实呈现为无数客人量身定制的密林般纸版原貌。
第 2 镜（00:05.0 - 00:09.3）：双层满墙层叠客订牛皮纸版 —— 彻底移除此前出戏的西式纸版镜头，换用原片满屏无留白的双层厚重客订牛皮纸版实拍横移。
第 3 镜（00:09.3 - 00:14.8）：高定裁剪与面料大厅 —— 保留对称长裁剪台与两侧面料墙结构，清空地面杂物筐、垃圾桶与明装顶管，呈现极简高级感。
第 4 镜（00:14.8 - 00:21.4）：纯中文木牌高定面料柜 —— 宝蓝真丝、翡翠缎、朱红织锦与粗花呢整齐列于胡桃木格架，木头牌子清晰刻写金色中文「桑蚕重缎」「织金云锦」「真丝香云纱」，全程无英文。`
    },
    {
        index: 2,
        badge: "第三段 · 14s",
        title: "第三段 · 迪奥高定工坊微距手工篇",
        lens: "4K 原片精剪去重 · 珠绣钉珠 + 云肩滚边倒放 + 正面高频走针",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section3_dior.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp5_beading_dior.webp",
        downloadName: "jm_第三段_迪奥高定工坊手工展示篇.mp4",
        quote: "精选三镜一气呵成：手工母贝珠绣 → 斜侧云肩织金滚边（去重倒放） → 正面针脚高频缝合与面料自然微移。",
        scriptInfo: `【第三段独立回顾】
手工珠绣穿针 → 斜侧云肩织金花边（去重倒放） → 正面针脚高频缝合与红蓝织金面料微移推进。`
    },
    {
        index: 3,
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
        index: 4,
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
        this.playSec4OnlyBtn = document.getElementById("playSec4OnlyBtn");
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

        this.playSec4OnlyBtn.addEventListener("click", () => {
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
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 80;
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
