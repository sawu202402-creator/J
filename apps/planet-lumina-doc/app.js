/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（金鸣 43 年 · 第一至六段纯中式实景延伸迪奥胶片完整成片 v2.5.1）
 */
const CLIPS = [
    {
        index: 0,
        durationSec: 134,
        badge: "第一至六段完整片 · 02:14",
        title: "《心回家的路》第一至六段总成片",
        lens: "开篇归途 → 43年致辞 → 黄鹤楼胭脂路 → 微距手工 → 纸版面料 → 制衣四序 → 纯中式庭院客户动态篇",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_第一至六段完整总成片.mp4",
        quote: "六段完整叙事闭环：从 43 年初心、胭脂路老店、高定珠绣、满架客订纸版、四道制衣工序，最终在原图纯中式江南庭院实景中绽放十组客户华服动态之美。",
        scriptInfo: `【第一至六段 134 秒（02:14）完整时间轴 · v2.5.1】
00:00.0 - 00:27.4  [第一段 · 心回家的路开篇 & 43 年初心致辞]
  “各位金鸣的家人，大家好。我是丁天惠。今天很荣幸，能和大家分享金鸣回家的路。这条路，我们一走就是 43 年，这也是我一直期盼的、和所有家人一同奔赴，让身心归处的路。”
00:27.4 - 00:45.6  [第二段 · 黄鹤楼大景 → 脚下胭脂路推进 → 美化后金鸣服饰门头与旗袍佳人]
  “到今天为止，我们金鸣有了 1 家老店和 1 家沙龙店，还有 5 位全国深度合作伙伴。”
00:45.6 - 00:57.7  [第三段 · 迪奥高定工坊微距手工篇]
  手工立体母贝珠绣 → 斜侧云肩织金滚边 → 正面针脚高频缝合与面料微移推进
00:57.7 - 01:17.6  [第四段 · 满满当当真实客订纸版原貌 & 纯中文木牌高定面料篇]
  4K 实拍客订纸版长廊 → 双层满墙客订牛皮纸版 → 极简净空裁剪大厅 → 纯中文木牌胡桃木面料柜
01:17.6 - 01:38.5  [第五段 · 量体 · 打版 · 缝制 · 手工（颈肩以下不露脸高定工序篇）]
  软尺量体 → 人台宝蓝胚布立裁打版 → 正红重缎平车正向缝制 → 红底繁花旗袍手工捻线结扣收剪
01:38.5 - 02:14.5  [第六段 · 衣归其人：纯中式原图庭院实景延伸 · 十组客户华服迪奥胶片动态群像篇]
  · 第 1 镜：驼色云纹旗袍 + 朱红羊绒大衣（原图黛瓦白墙漏窗与太湖奇石实景延伸，85mm 缓推）
  · 第 2 镜：朱砂红重缎刺绣旗袍 + 蝴蝶蕾丝披肩（原图白墙月洞门与翠竹木轩实景延伸，执团扇轻移）
  · 第 3 镜：樱花粉重磅真丝白滚边旗袍执油纸伞（原图雕花石栏圆漏窗奇石延伸，红中国结流苏微摆）
  · 第 4 镜：黛青滚边墨韵红牡丹真丝旗袍（原图古建木门盆景垂柳延伸，竹伞微旋）
  · 第 5 镜：绛红万字锦红盘扣旗袍 + 燕麦羊绒披肩（原图墨石圆池木格折屏与竹编地灯延伸，温婉笑颜）
  · 第 6 镜：翠绿墨韵牡丹宝蓝盘扣旗袍倚柱回眸（原图幽深青砖夜色木廊花格窗延伸，前景绿叶柔焦微移）
  · 第 7 镜：墨底彩绘旗袍 + 燕麦羊绒流苏披肩举伞（原图黛瓦白墙花格窗雾院延伸，晨雾与流苏轻扬）
  · 第 8 镜：流金香槟真丝鱼尾长旗袍（原图苔石曲水花街铺地与白墙回廊延伸，液态金缎流光）
  · 第 9 镜：酒红丝绒拼接古金织锦刺绣旗袍（原图圆石雾池白墙漏窗与木轩暖灯延伸，池雾轻旋）
  · 第 10 镜：白墙漏窗红木回廊双姝同框（黑缎盘金绣披风红旗袍 & 翠绿牡丹旗袍执扇浅笑温暖收束）`
    },
    {
        index: 1,
        durationSec: 36,
        badge: "第六段 · 36s",
        title: "第六段 · 纯中式实景客户华服动态篇",
        lens: "100% 原图纯中式庭院延伸（零法式） · 十组华服全收录 · 迪奥胶片拍摄手法",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section6_clients.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec6_c02_moongate_dior.webp",
        downloadName: "jm_第六段_纯中式庭院实景客户华服迪奥胶片动态篇.mp4",
        quote: "去除法式、只留纯正中式：顺着原图江南白墙漏窗、月洞门、奇石曲水与青砖木廊自然延伸，以迪奥工坊胶片镜头让人物鲜活灵动。",
        scriptInfo: `【第六段独立检视 · 纯中式原图实景延伸 × 迪奥工坊胶片动态拍摄（v2.5.1 · 36 秒十镜全收录）】
第 1 镜（00:00 - 00:03.7）：驼色云纹旗袍配朱红大衣 —— 顺延原图白墙圆漏窗、棕榈与太湖石，85mm 缓推微风拂动红呢衣摆。
第 2 镜（00:03.7 - 00:07.1）：月洞门朱砂红刺绣旗袍配蝴蝶披肩 —— 补全原图白墙圆形月洞门与翠竹木轩，垂手执扇优雅微移。
第 3 镜（00:07.1 - 00:10.6）：樱花粉重磅真丝旗袍执伞 —— 顺延原图奇石、雕花石栏与白墙漏窗，伞下红中国结流苏随微风轻漾。
第 4 镜（00:10.6 - 00:14.0）：黛青领墨韵红牡丹旗袍 —— 顺延原图深色古建木门、盆景与垂柳，指尖轻旋竹伞柄。
第 5 镜（00:14.0 - 00:17.5）：绛红万字锦红盘扣旗袍裹燕麦流苏披肩 —— 顺延原图弧形墨石水池、木格折屏与竹编暖灯，笑意盈盈。
第 6 镜（00:17.5 - 00:20.9）：翠绿牡丹宝蓝盘扣旗袍倚柱回眸 —— 顺延原图幽深青砖木廊、暖黄灯影与前景绿叶柔焦微移。
第 7 镜（00:20.9 - 00:24.4）：墨底彩绘旗袍举伞仰望 —— 顺延原图黛瓦白墙花格窗与氤氲雾池，晨雾与羊绒披肩流苏轻扬。
第 8 镜（00:24.4 - 00:27.8）：流金香槟真丝鱼尾长旗袍 —— 顺延原图青石阶、花街铺地、苔石水岸与白墙回廊舒缓推进。
第 9 镜（00:27.8 - 00:31.3）：酒红丝绒织金旗袍 —— 顺延原图圆石雾池、白墙漏窗与木轩暖光，水汽轻旋。
第 10 镜（00:31.3 - 00:36.0）：江南白墙漏窗红木回廊双姝压轴 —— 顺延原图红木廊柱与白墙花窗庭院，双姝执扇温婉浅笑收束。`
    },
    {
        index: 2,
        durationSec: 22,
        badge: "第五段 · 22s",
        title: "第五段 · 量体·打版·缝制·手工四道工序篇",
        lens: "参考素材一对一代入 · 全程颈肩以下零人脸 · 迪奥工坊微距滤镜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section5_craftflow.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp12_meas_dior.webp",
        downloadName: "jm_第五段_量体打版缝制手工_迪奥工坊不露脸篇.mp4",
        quote: "按「量体 → 打版 → 缝制 → 手工」制衣程序串联四张素材意象，严格采用颈肩以下不露脸特写与迪奥高定胶片光影。",
        scriptInfo: `【第五段独立回顾 · 量体 → 打版 → 缝制 → 手工（全程零人脸）】
量体（藏青梅花旗袍与唐装师父软尺量臂） → 打版（人台宝蓝褶裥胚布珠针定版） → 缝制（白衬衫匠人稳推正红重缎正向过针） → 手工（红底繁花立领以下捻粉丝线打结收剪）。`
    },
    {
        index: 3,
        durationSec: 21,
        badge: "第四段 · 21s",
        title: "第四段 · 满架客订纸版与中文木牌面料篇",
        lens: "真实客订纸版原貌满满当当 · 裁剪大厅净空规整 · 纯中文木牌面料柜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section4_atelier.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp11_fabrics_dior.webp",
        downloadName: "jm_第四段_满架客订纸版与中文木牌面料篇.mp4",
        quote: "100% 还原原片满满当当的真实客订纸版原貌，裁剪大厅极简净空，收尾面料柜木牌刻写纯中文。",
        scriptInfo: `【第四段独立回顾 · 满满当当真实客订纸版 + 纯中文木牌面料柜】
4K 60fps 实拍客订纸版长廊 → 双层满墙客订牛皮纸版 → 极简净空裁剪大厅 → 纯中文木牌胡桃木高定面料柜（「桑蚕重缎」「织金云锦」「真丝香云纱」）。`
    },
    {
        index: 4,
        durationSec: 14,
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
        index: 5,
        durationSec: 20,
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
        index: 6,
        durationSec: 27,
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
        this.playSec6OnlyBtn = document.getElementById("playSec6OnlyBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.muteBtn = document.getElementById("muteBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.progressTrack = document.getElementById("masterProgressTrack");
        this.progressFill = document.getElementById("masterProgressFill");

        this._ambiTimer = null;

        this._renderClipCards();
        this._bindEvents();
        this.selectClip(0, false);
    }

    _renderClipCards() {
        const frag = document.createDocumentFragment();
        for (const clip of CLIPS) {
            const card = document.createElement("article");
            card.className = "chapter-card";
            card.dataset.idx = String(clip.index);
            card.innerHTML = `
                <div class="chapter-thumb-box">
                    <img src="${clip.posterUrl}" alt="${clip.title}" loading="lazy" decoding="async" />
                    <span class="chapter-idx-tag">${clip.badge}</span>
                </div>
                <div class="chapter-body">
                    <h3>${clip.title}</h3>
                    <div class="chapter-lens">${clip.lens}</div>
                    <p class="chapter-quote">${clip.quote}</p>
                </div>
            `;
            card.addEventListener("click", () => this.selectClip(clip.index, true));
            frag.appendChild(card);
        }
        this.chaptersGrid.replaceChildren(frag);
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

        this.bigPlayOverlay.addEventListener("click", togglePlay);
        this.video.addEventListener("click", togglePlay);
        this.playPauseBtn.addEventListener("click", togglePlay);

        this.playFullFilmBtn.addEventListener("click", () => {
            this.selectClip(0, true);
            this.video.currentTime = 0;
        });

        if (this.playSec6OnlyBtn) {
            this.playSec6OnlyBtn.addEventListener("click", () => {
                this.selectClip(1, true);
                this.video.currentTime = 0;
            });
        }

        this.restartBtn.addEventListener("click", () => {
            this.video.preload = "auto";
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

        this.video.addEventListener("play", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
        this.video.addEventListener("pause", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
        this.video.addEventListener("timeupdate", () => this._updateProgress());
        this.video.addEventListener("loadedmetadata", () => this._updateProgress());
        this.video.addEventListener("ended", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
    }

    selectClip(index, autoplay = false) {
        const clip = CLIPS[index] || CLIPS[0];
        this.currentIndex = clip.index;

        this.video.preload = autoplay ? "auto" : "none";
        if (this.video.getAttribute("src") !== clip.videoUrl) {
            this.video.src = clip.videoUrl;
        }
        if (this.video.getAttribute("poster") !== clip.posterUrl) {
            this.video.poster = clip.posterUrl;
        }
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
        const clip = CLIPS[this.currentIndex] || CLIPS[0];
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0
            ? this.video.duration
            : (clip.durationSec || 134);
        const cur = this.video.currentTime || 0;
        const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
        this.progressFill.style.width = `${pct}%`;

        this.timeReadout.textContent = `${clip.title} · ${fmtSec(cur)} / ${fmtSec(dur)}`;
    }

    _syncControlStates() {
        const playing = !this.video.paused && !this.video.ended;
        this.bigPlayOverlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放";
        this.muteBtn.textContent = this.video.muted ? "声音: 静音" : "声音: 开";
    }

    _syncAmbilightTimer() {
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
    window.__OMNI_DOC_APP__ = new JinmingPreviewCinema();
});
