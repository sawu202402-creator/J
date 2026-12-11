/**
 * apps/planet-lumina-doc/app.js
 * 《地球秘境：微光与生灵》— Powered by Google AI Studio Gemini Omni 1.2 Flash (Interactions API)
 */
const CHAPTERS = [
    {
        index: 0,
        badge: "第一章 · 01",
        title: "荧光夜海的呼吸",
        lens: "航拍低空掠海镜头 · 银河夜空与生物荧光",
        videoUrl: "/apps/planet-lumina-doc/assets/ch1_ocean.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/ch1_ocean.webp",
        downloadName: "地球秘境_第1章_荧光夜海的呼吸.mp4",
        narrationZh: "在地球最深邃的海岸线上，亿万微光正悄然苏醒，点亮夜海的呼吸。",
        narrationEn: "Along Earth's deepest coastlines, billions of bioluminescent sparks awaken beneath the Milky Way.",
        omniSpec: {
            endpoint: "POST https://generativelanguage.googleapis.com/v1beta/interactions",
            model: "gemini-omni-1.2-flash",
            chapter: "Chapter 1 — Bioluminescent Night Ocean",
            input: "Aerial drone gliding over a glowing bioluminescent ocean coastline under the Milky Way stars at night, deep warm documentary narrator speaking in Mandarin Chinese: 在地球最深邃的海岸线上，亿万微光正悄然苏醒，点亮夜海的呼吸。 Ambient ocean waves and orchestral strings."
        }
    },
    {
        index: 1,
        badge: "第二章 · 02",
        title: "雾林古木的脉搏",
        lens: "云雾雨林穿林稳定器跟拍 · 丁达尔晨光",
        videoUrl: "/apps/planet-lumina-doc/assets/ch2_forest.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/ch2_forest.webp",
        downloadName: "地球秘境_第2章_雾林古木的脉搏.mp4",
        narrationZh: "穿过云雾缭绕的远古雨林，每一缕晨光都在唤醒沉睡千年的生命脉搏。",
        narrationEn: "Drifting through ancient cloud forests, every shaft of morning light awakens a millennial pulse of life.",
        omniSpec: {
            endpoint: "POST https://generativelanguage.googleapis.com/v1beta/interactions",
            model: "gemini-omni-1.2-flash",
            chapter: "Chapter 2 — Pulse of the Ancient Cloud Forest",
            input: "Smooth aerial gimbal tracking through a sunlit misty ancient emerald cloud-forest with golden sunbeams piercing giant mossy trees and floating pollen, deep warm documentary narrator speaking in Mandarin Chinese: 穿过云雾缭绕的远古雨林，每一缕晨光都在唤醒沉睡千年的生命脉搏。 Natural forest birdsong and warm cello underscore."
        }
    },
    {
        index: 2,
        badge: "第三章 · 03",
        title: "极地冰川与极光之舞",
        lens: "极北冰封峡湾高空俯掠 · 翡翠紫罗兰极光倒影",
        videoUrl: "/apps/planet-lumina-doc/assets/ch3_glacier.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/ch3_glacier.webp",
        downloadName: "地球秘境_第3章_极地冰川与极光之舞.mp4",
        narrationZh: "在极北的冰封峡湾之上，太阳风与地球磁场交织出跨越天际的极光盛典。",
        narrationEn: "Above frozen Arctic fjords, solar winds and Earth's magnetosphere weave a celestial aurora symphony.",
        omniSpec: {
            endpoint: "POST https://generativelanguage.googleapis.com/v1beta/interactions",
            model: "gemini-omni-1.2-flash",
            chapter: "Chapter 3 — Arctic Glaciers & Aurora Borealis",
            input: "Sweeping aerial shot over crystal blue Arctic glacier fjords at night as vivid emerald and violet aurora borealis ribbons dance across the starry sky and reflect on calm water, deep warm documentary narrator speaking in Mandarin Chinese: 在极北的冰封峡湾之上，太阳风与地球磁场交织出跨越天际的极光盛典。 Ethereal ambient strings and gentle Arctic wind."
        }
    },
    {
        index: 3,
        badge: "第四章 · 04",
        title: "星河下的瀚海绿洲",
        lens: "暮色金色沙丘摇臂揭示 · 星空碧水绿洲终章",
        videoUrl: "/apps/planet-lumina-doc/assets/ch4_oasis.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/ch4_oasis.webp",
        downloadName: "地球秘境_第4章_星河下的瀚海绿洲.mp4",
        narrationZh: "从深海微光到瀚海星河，地球用四十六亿年的时光，谱写着生生不息的奇迹。",
        narrationEn: "From abyssal sparks to starlit oases, four and a half billion years of Earth compose an eternal miracle.",
        omniSpec: {
            endpoint: "POST https://generativelanguage.googleapis.com/v1beta/interactions",
            model: "gemini-omni-1.2-flash",
            chapter: "Chapter 4 — Starlit Desert Oasis Finale",
            input: "Golden hour sweeping crane shot over sculpted Sahara desert sand dunes revealing a shimmering turquoise desert oasis reflecting twilight stars, deep warm documentary narrator speaking in Mandarin Chinese: 从深海微光到瀚海星河，地球用四十六亿年的时光，谱写着生生不息的奇迹。 Grand uplifting orchestral documentary finale."
        }
    }
];

function fmtSec(s) {
    const sec = Math.max(0, Math.floor(Number(s) || 0));
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class OmniDocumentaryCinema {
    constructor() {
        this.currentIndex = 0;
        this.autoAdvance = true;
        this.subtitlesVisible = true;

        this.video = document.getElementById("docVideo");
        this.viewport = document.getElementById("videoViewport");
        this.ambilight = document.getElementById("ambilightCanvas");
        this.ambiCtx = this.ambilight.getContext("2d");

        this.activeChapterPill = document.getElementById("activeChapterPill");
        this.subtitleOverlay = document.getElementById("subtitleOverlay");
        this.subZhText = document.getElementById("subZhText");
        this.subEnText = document.getElementById("subEnText");
        this.bigPlayOverlay = document.getElementById("bigPlayOverlay");
        this.downloadChapterLink = document.getElementById("downloadChapterLink");
        this.promptCodeBox = document.getElementById("promptCodeBox");
        this.chaptersGrid = document.getElementById("chaptersGrid");

        this.playFullFilmBtn = document.getElementById("playFullFilmBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.prevChapBtn = document.getElementById("prevChapBtn");
        this.nextChapBtn = document.getElementById("nextChapBtn");
        this.muteBtn = document.getElementById("muteBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.autoAdvanceBtn = document.getElementById("autoAdvanceBtn");
        this.subtitleToggleBtn = document.getElementById("subtitleToggleBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.segFills = Array.from(document.querySelectorAll("#timelineSegments .seg-fill"));

        this._renderChapterCards();
        this._bindEvents();
        this.selectChapter(0, false);
        this._startAmbilightLoop();
    }

    _renderChapterCards() {
        this.chaptersGrid.innerHTML = "";
        for (const ch of CHAPTERS) {
            const card = document.createElement("article");
            card.className = "chapter-card";
            card.dataset.idx = String(ch.index);
            card.innerHTML = `
                <div class="chapter-thumb-box">
                    <img src="${ch.posterUrl}" alt="${ch.title}" loading="lazy" />
                    <span class="chapter-idx-tag">${ch.badge}</span>
                </div>
                <div class="chapter-body">
                    <h3>${ch.title}</h3>
                    <div class="chapter-lens">${ch.lens}</div>
                    <p class="chapter-quote">“${ch.narrationZh}”</p>
                </div>
            `;
            card.addEventListener("click", () => this.selectChapter(ch.index, true));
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
            this.autoAdvance = true;
            this._syncControlStates();
            this.selectChapter(0, true);
        });

        this.prevChapBtn.addEventListener("click", () => {
            const prev = (this.currentIndex - 1 + CHAPTERS.length) % CHAPTERS.length;
            this.selectChapter(prev, true);
        });

        this.nextChapBtn.addEventListener("click", () => {
            const next = (this.currentIndex + 1) % CHAPTERS.length;
            this.selectChapter(next, true);
        });

        this.muteBtn.addEventListener("click", () => {
            this.video.muted = !this.video.muted;
            this._syncControlStates();
        });

        this.autoAdvanceBtn.addEventListener("click", () => {
            this.autoAdvance = !this.autoAdvance;
            this._syncControlStates();
        });

        this.subtitleToggleBtn.addEventListener("click", () => {
            this.subtitlesVisible = !this.subtitlesVisible;
            this.subtitleOverlay.classList.toggle("is-hidden", !this.subtitlesVisible);
            this._syncControlStates();
        });

        this.fullscreenBtn.addEventListener("click", () => {
            const target = this.viewport;
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            } else if (target.requestFullscreen) {
                target.requestFullscreen().catch(() => {});
            } else if (this.video.webkitEnterFullscreen) {
                this.video.webkitEnterFullscreen();
            }
        });

        document.querySelectorAll("#timelineSegments .seg-track").forEach((seg) => {
            seg.addEventListener("click", (ev) => {
                const idx = Number(seg.dataset.seg) || 0;
                const rect = seg.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
                if (idx !== this.currentIndex) {
                    this.selectChapter(idx, true);
                } else if (Number.isFinite(this.video.duration) && this.video.duration > 0) {
                    this.video.currentTime = ratio * this.video.duration;
                }
            });
        });

        this.video.addEventListener("play", () => this._syncControlStates());
        this.video.addEventListener("pause", () => this._syncControlStates());
        this.video.addEventListener("timeupdate", () => this._updateProgress());
        this.video.addEventListener("loadedmetadata", () => this._updateProgress());
        this.video.addEventListener("ended", () => {
            if (this.autoAdvance && this.currentIndex < CHAPTERS.length - 1) {
                this.selectChapter(this.currentIndex + 1, true);
            } else {
                this._syncControlStates();
            }
        });
    }

    selectChapter(index, autoplay = false) {
        const ch = CHAPTERS[index] || CHAPTERS[0];
        this.currentIndex = ch.index;

        this.video.src = ch.videoUrl;
        this.video.poster = ch.posterUrl;
        this.activeChapterPill.textContent = `${ch.badge.split(" · ")[0]} · ${ch.title}`;
        this.subZhText.textContent = ch.narrationZh;
        this.subEnText.textContent = ch.narrationEn;
        this.downloadChapterLink.href = ch.videoUrl;
        this.downloadChapterLink.download = ch.downloadName;
        this.promptCodeBox.textContent = JSON.stringify(ch.omniSpec, null, 2);

        this.chaptersGrid.querySelectorAll(".chapter-card").forEach((c) => {
            c.classList.toggle("is-active", Number(c.dataset.idx) === ch.index);
        });

        this._updateProgress();
        this._syncControlStates();

        if (autoplay) {
            this.video.play().catch(() => {});
        }
    }

    _updateProgress() {
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : 8;
        const cur = this.video.currentTime || 0;
        const pct = Math.max(0, Math.min(100, (cur / dur) * 100));

        this.segFills.forEach((fill, idx) => {
            if (idx < this.currentIndex) fill.style.width = "100%";
            else if (idx === this.currentIndex) fill.style.width = `${pct}%`;
            else fill.style.width = "0%";
        });

        this.timeReadout.textContent = `第 ${this.currentIndex + 1} / ${CHAPTERS.length} 章 · ${fmtSec(cur)} / ${fmtSec(dur)}`;
    }

    _syncControlStates() {
        const playing = !this.video.paused && !this.video.ended;
        this.bigPlayOverlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放";
        this.muteBtn.textContent = this.video.muted ? "声音: 静音" : "声音: 开";
        this.autoAdvanceBtn.textContent = this.autoAdvance ? "四章自动连播: 开" : "四章自动连播: 关";
        this.autoAdvanceBtn.classList.toggle("is-active", this.autoAdvance);
        this.subtitleToggleBtn.textContent = this.subtitlesVisible ? "双语字幕: 开" : "双语字幕: 关";
        this.subtitleToggleBtn.classList.toggle("is-active", this.subtitlesVisible);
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
    window.__OMNI_DOC_APP__ = new OmniDocumentaryCinema();
});
