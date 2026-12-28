/**
 * apps/jinming-dior-opening/app.js
 * 金鸣 43 年开场序章 & 第二段日拱一卒篇（历史资料精修版）· 迪奥工坊回忆叙事工作台 (v1.2.0)
 */
const PART1_CHAPTERS = [
    { index: 1, startSec: 0.0,  endSec: 8.3,  title: "开场第 1 幕 · 步入苍柏牌坊", vo: "各位，在视频前的金鸣的家人，大家好。", transition: "1.4s 暖金记忆柔光叠化：由步入古石牌坊缓缓切入竹影回忆" },
    { index: 2, startSec: 8.3,  endSec: 16.7, title: "开场第 2 幕 · 翠竹凝眸轻抚", vo: "今天很荣幸有这样的机缘，来给大家一起分享，这43年是怎么走过的。", transition: "剔除原片转头说话段，85mm 柔焦慢镜凝驻仰望微笑，化入林径" },
    { index: 3, startSec: 16.7, endSec: 25.4, title: "开场第 3 幕 · 林径沉思回望", vo: "埋头做了43个年头，今天回头再看，还真是有很多事情可以拿出来说说，", transition: "净空构图隐去手部纸巾，平稳跟随背影前行，暖阳渐起过渡至石阶" },
    { index: 4, startSec: 25.4, endSec: 34.6, title: "开场第 4 幕 · 逆光拾级追忆", vo: "也算是为自己回家的路做一份回忆，今天这是个好的机会，", transition: "丁达尔暖阳穿过枝叶洒向古亭檐角，以呼吸感金晖化入亭内空间" },
    { index: 5, startSec: 34.6, endSec: 44.0, title: "开场第 5 幕 · 步入古亭凭栏", vo: "一起来回顾金鸣43年回家的路，也是我天惠一条回家的路，", transition: "剔除中段指景闲聊，环绕跟拍凭栏驻足，柔和拉近至越肩远眺" },
    { index: 6, startSec: 44.0, endSec: 54.0, title: "开场第 6 幕 · 静望身心归处", vo: "也是我期望着的带着所有金鸣的家人，找到一条身心归处的路。", transition: "越肩静望湖畔秋杉与远塔，浮现「心回家的路」片名后接入第二段" },
];

const PART2_CHAPTERS = [
    { index: 1, startSec: 0.0,  endSec: 11.4, title: "第二段第 1 幕 · 胭脂路老洋楼与高定旗舰双店", vo: "到今天为止，金鸣已经有两家店铺，", transition: "参考图#03/#04胭脂路二层小洋楼「金鸣服饰」由怀旧档案银盐渐入暖金日光，叠化至参考图#05金鸣现代高定门头与手工镊子绣金珠" },
    { index: 2, startSec: 11.4, endSec: 18.0, title: "第二段第 2 幕 · 廿八位超25至30年工艺老师傅", vo: "培养了二十三名工艺超三十年的师傅，五名工艺超二十五年的师傅，", transition: "老工坊暖黄吊灯下四位老师傅执木弯尺手工画版、飞针缝制锦缎旗袍历史纪实影像" },
    { index: 3, startSec: 18.0, endSec: 30.3, title: "第二段第 3 幕 · 万千家人与婚嫁旗袍高级礼服群像", vo: "服务了四万三千多人次，婚嫁旗袍每年九十家，长期合作的高级工作服九家，以及全国五家深度合作的商家。", transition: "参考图#02金鸣沙龙16位中外模特与客户身着朱红婚嫁旗袍、织金礼服及高定西装礼服16:9宽画幅缓慢拉远" },
    { index: 4, startSec: 30.3, endSec: 50.8, title: "第二段第 4 幕 · 90年代老窗画粉与深夜脚踏车苦守", vo: "在这个时代来说的话，金鸣这四十三年来真是有点想笑，我们真是日拱一卒，一步步地在向前走着。但是即使是这样，其实我们也做得很难。", transition: "老汉正街木窗前老师傅执画粉打版，1.3s暖金叠化至雨夜铜台灯下老式脚踏缝纫机与铸铁熨斗微光" },
    { index: 5, startSec: 50.8, endSec: 72.1, title: "第二段第 5 幕 · 流水线万件时代 vs 43年满墙牛皮纸版", vo: "当然，这个时代是个高节奏和产出的年代，有的品牌已经流水化作业，日生产万件；而我们就用了四十三年的时间，足足的四十三年的时间，来做好两家店，服务好我们的客户。", transition: "窗外冷调高速服装流水线与案头静守纸版铜顶针强烈对照，化入满墙43年客订牛皮纸版与白发师傅试身理领" },
    { index: 6, startSec: 72.1, endSec: 102.0, title: "第二段第 6 幕 · 枫林秋水镜湖倒影与天惠莞尔一笑", vo: "这一切都是为什么呢？我儿子常问我：“老妈，你这每天累得跟个驴似的，为啥还笑得跟个傻子似的？”我听了莞尔一笑。其实这真是一条很难走的路，也就是很难走，我们一走就是四十三年！为什么？其实也很简单。", transition: "参考图#01丁天惠紫衣立于秋水红枫镜湖全景，随“莞尔一笑”叠化推近至暖阳红枫人物真迹特写留白渐隐" },
];

const COMBINED_CHAPTERS = [
    ...PART1_CHAPTERS,
    ...PART2_CHAPTERS.map((c, i) => ({
        index: 7 + i,
        startSec: Math.round((53.0 + c.startSec) * 10) / 10,
        endSec: Math.round((53.0 + c.endSec) * 10) / 10,
        title: c.title,
        vo: c.vo,
        transition: c.transition,
    })),
];

const EDITIONS = {
    part2: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part2_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part2_poster.webp",
        durationSec: 101.94,
        pill: "点击有声播放 · 第二段《日拱一卒的 43 年》（180字/分女性融合声线 · 01:42）",
        chapters: PART2_CHAPTERS,
    },
    combined: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part1_2_combined.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 154.94,
        pill: "点击有声播放 · 第一+二段无缝连播总片（苍柏园开场 + 日拱一卒篇 · 02:35）",
        chapters: COMBINED_CHAPTERS,
    },
    part1: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_opening_4k_master.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 54.0,
        pill: "点击有声播放 · 第一段《苍柏园寻归开场》（3840×2160 真 4K · 00:54）",
        chapters: PART1_CHAPTERS,
    },
    part2clean: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part2_clean_hd.mp4",
        poster: "/apps/jinming-dior-opening/assets/part2_poster.webp",
        durationSec: 101.94,
        pill: "点击有声播放 · 第二段无字幕纯净剪辑版（含旁白配乐 · 01:42）",
        chapters: PART2_CHAPTERS,
    },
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

        this.tabButtons = {
            part2: document.getElementById("tabPart2Btn"),
            combined: document.getElementById("tabCombinedBtn"),
            part1: document.getElementById("tabPart1Btn"),
            part2clean: document.getElementById("tabPart2CleanBtn"),
        };

        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.speedGroup = document.getElementById("speedGroup");
        this.chaptersGrid = document.getElementById("chaptersGrid");
        this.canvas = document.getElementById("waveCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.mode = "part2";
        this.rate = 1.0;
        this.peaks = Array.from({ length: 160 }, (_, i) => 0.22 + 0.58 * Math.abs(Math.sin(i * 0.27 + Math.cos(i * 0.11))));

        this._renderChapters();
        this._bindEvents();
        this._syncUI();
    }

    _currentEdition() {
        return EDITIONS[this.mode] || EDITIONS.part2;
    }

    _renderChapters() {
        const ed = this._currentEdition();
        const frag = document.createDocumentFragment();
        for (const ch of ed.chapters) {
            const card = document.createElement("article");
            card.className = "chap-card";
            card.dataset.idx = String(ch.index);
            card.innerHTML = `
                <div class="chap-meta">
                    <span>分镜 ${String(ch.index).padStart(2, "0")}</span>
                    <span>${fmtTime(ch.startSec)} – ${fmtTime(ch.endSec)}</span>
                </div>
                <h3 class="chap-title">${ch.title}</h3>
                <p class="chap-vo">“${ch.vo}”</p>
                <p class="chap-trans">🎞 故事转场：${ch.transition}</p>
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
        if (!EDITIONS[nextMode] || this.mode === nextMode) return;
        this.video.pause();
        this.mode = nextMode;
        const ed = this._currentEdition();

        for (const [k, btn] of Object.entries(this.tabButtons)) {
            if (btn) btn.classList.toggle("is-active", k === nextMode);
        }

        this.video.preload = "metadata";
        this.video.src = ed.url;
        this.video.poster = ed.poster;
        if (this.playPillText) {
            this.playPillText.textContent = ed.pill;
        }
        this._renderChapters();
        this.video.load();
        this._syncUI();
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
        for (const [k, btn] of Object.entries(this.tabButtons)) {
            if (btn) btn.addEventListener("click", () => this._switchEdition(k));
        }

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
            const ed = this._currentEdition();
            const rect = this.canvas.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : ed.durationSec;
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
        const ed = this._currentEdition();
        const playing = !this.video.paused && !this.video.ended;
        this.overlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放当前片";

        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : ed.durationSec;
        const cur = this.video.currentTime || 0;
        const ratio = Math.max(0, Math.min(1, cur / Math.max(1, dur)));
        this.timeReadout.textContent = `${fmtTime(cur)} / ${fmtTime(Math.round(dur))}`;

        this._drawWaveform(ratio);

        let activeIdx = null;
        for (const ch of ed.chapters) {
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

        const n = this.peaks.length;
        const step = cssW / n;
        const barW = Math.max(2, step * 0.62);
        const midY = cssH * 0.5;
        const cutIdx = progressRatio * n;

        for (let i = 0; i < n; i++) {
            const amp = Math.max(0.08, Math.min(1, this.peaks[i]));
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
