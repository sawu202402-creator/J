/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（金鸣 43 年 · 第一段 + 第二段连贯预览版 v2.1.0）
 */
const CLIPS = [
    {
        index: 0,
        badge: "第一+二段完整片 · 47s",
        title: "《心回家的路》第一+二段完整版",
        lens: "开篇片头 → 牌坊山亭致辞 → 黄鹤楼大景 → 胭脂路推进至金鸣服饰",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_第一二段完整连贯版.mp4",
        quote: "全片统一松赞电影质感：完整串联第一段 43 年深情开场与第二段黄鹤楼脚下胭脂路金鸣服饰寻根动线。",
        scriptInfo: `【第一段 + 第二段 47 秒完整时间轴 & 逐字同步画外音】
00:00.0 - 00:06.5  [第一段 · 开篇片头] 心回家的路（上传院落图 AI 晨雾暖阳重构 + 大气中式器乐引子）
00:06.5 - 00:16.8  [第一段 · 瑞雪牌坊 AI 超清慢环绕]
  “各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。”
00:16.8 - 00:27.4  [第一段 · 暮色山亭 AI 超清慢环绕]
  “这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”
00:27.4 - 00:33.2  [第二段 · 黄鹤楼宏伟大景] 晨雾金晖下的黄鹤楼大景，镜头缓缓俯转至黄鹤楼脚下老武昌街巷
00:33.2 - 00:39.0  [第二段 · 黄鹤楼脚下胭脂路路口向前推进] 沿胭脂路香樟树影与旗袍街铺慢慢向前直望金鸣服饰
  “到今天为止，我们金鸣有了 1 家老店和 1 家沙龙店，”
00:39.0 - 00:47.1  [第二段 · 镜头推进至美化后的金鸣服饰店铺与时髦旗袍女性]
  “还有 5 位全国深度合作伙伴。”`
    },
    {
        index: 1,
        badge: "新增第二段 · 20s",
        title: "第二段 · 黄鹤楼至胭脂路金鸣服饰",
        lens: "黄鹤楼大景转下 → 胭脂路路口慢推 → 美化后金鸣服饰旗袍门头",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section2_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec2_huanghelou.webp",
        downloadName: "jm_第二段_黄鹤楼至胭脂路金鸣服饰.mp4",
        quote: "“到今天为止我们金鸣有了 1 家老店和 1 家沙龙店，还有 5 位全国深度合作伙伴。”",
        scriptInfo: `【第二段独立检视 · 空间动线与美化细节】
第 1 镜（00:00 - 00:06）：黄鹤楼晨雾金晖宏伟大景，镜头缓慢转向黄鹤楼脚下的武昌老街片区
第 2 镜（00:06 - 00:12）：落至黄鹤楼脚下的「胭脂路」路口（远处可见黄鹤楼飞檐），从路口沿街慢慢向前推进，正前方映出白柱豆青墙的金鸣服饰
第 3 镜（00:12 - 00:20）：基于更新后的旗袍女性店铺附件图深度美化（净空杂乱旧楼与电线、注入统一晨雾斑驳暖阳），镜头稳稳推进至「金鸣服饰」门头
同步画外音：“到今天为止我们金鸣有了1家老店和1家沙龙店，还有5位全国深度合作伙伴。”`
    },
    {
        index: 2,
        badge: "第二段特写 · 08s",
        title: "金鸣服饰门头与旗袍佳人推镜",
        lens: "更新附件图深度美化加工 · 晨雾暖阳与松赞电影影调",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_shot6_shop.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp4_shop_ai.webp",
        downloadName: "jm_金鸣服饰门头美化推进特写.mp4",
        quote: "1:1 保留「金鸣服饰」红字门头、古典白柱与两位时髦旗袍女性，净化杂乱背景并统一电影光影。",
        scriptInfo: `【提供素材美化加工说明】
参考底图：最新更改上传的「金鸣服饰 + 两位穿着时髦旗袍女性」照片
美化升级：
1. 彻底清除原图左上角突兀的老旧水泥居民楼、过曝惨白天空与半空杂乱电线，替换为蛇山苍翠树冠与晨雾蓝金天空；
2. 完整保留「金鸣服饰」立体红字、四根古典白柱、豆青色拱窗外墙、开业花篮及两位绿/红刺绣旗袍女性；
3. 注入与参考原片一致的斑驳暖金阳光与温润胶片对比度，镜头缓慢向店铺门头推进。`
    },
    {
        index: 3,
        badge: "第一段回顾 · 27s",
        title: "第一段 · 开篇与 43 年初心致辞",
        lens: "心回家的路开篇 + 青林谜镇牌坊与暮色山亭 AI 超清环绕",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section1_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp2_paifang_ai.webp",
        downloadName: "jm_第一段_心回家的路开篇与致辞.mp4",
        quote: "“各位金鸣的家人，大家好。我是丁天惠……这条路，我们一走就是 43 年。”",
        scriptInfo: `【第一段独立回顾】
开篇：上传院落图片 AI 晨雾暖阳重构 + 宋刻题记「心回家的路」
致辞镜头：青林谜镇石牌坊 & 暮色山顶双层飞檐古亭 AI 超清松赞滤镜慢环绕
同步画外音：“各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”`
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
        this.playSec2OnlyBtn = document.getElementById("playSec2OnlyBtn");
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

        this.playSec2OnlyBtn.addEventListener("click", () => {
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
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 47;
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
