/**
 * apps/jinming-dior-doc/app.js
 * 金鸣高定 · 迪奥工坊立裁人台大片精修室 (v1.1.0 — 暖金款03 4K超清织金光泽与全局环境光和谐重制)
 */
const EDITIONS = [
    {
        id: "warm-atelier-03",
        badge: "升级暖金款 03 · 4K超清主推",
        title: "暖金款 03（全新升级）· 璀璨重工织金与午后暖阳工坊版",
        desc: "4K 中画幅级纤毫毕现清晰度：宝石正红桑蚕丝与 24K 金线宝相花、骏马纹流光溢彩，右侧法式高窗午后暖阳统一照亮衣身、水貂袖与虚化纸版工坊。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_03_warm_2k.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_03璀璨暖阳织金4K升级版.jpg"
    },
    {
        id: "warm-atelier-03b",
        badge: "暖金内衬款 03B · 4K真丝金衬",
        title: "暖金款 03B（附赠版）· 露明黄真丝内衬与领标暖阳工坊版",
        desc: "同样采用 4K 超清织锦微距与全局和谐暖金斜阳，同时在 V 领内完整呈现原衣明黄绿真丝缎面内衬与 JINMING 织唛领标。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_03b_sunlit_lining_4k.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_03B露真丝金衬暖阳4K版.jpg"
    },
    {
        id: "pure-master",
        badge: "白昼款 01 · 2K柔光纯净版",
        title: "蒙田大道白昼柔光工坊 · 衣身零遮挡纯净人台版",
        desc: "经典 Stockman 亚麻立裁人台搭配清爽白昼法式高窗虚化背景，前景木案点缀铜剪、软尺与珠针包。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_01_pure_2k.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_01白昼柔光纯净款.jpg"
    },
    {
        id: "tape-fitting",
        badge: "手工款 02 · 量裁纪实版",
        title: "高定量体软尺披挂 · 工坊试衣叙事版",
        desc: "Stockman 立裁人台颈肩轻搭高定量体软尺，近景木案虚化呈现裁衣铜剪、红丝线轴与珍珠立裁针包。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_02_tape.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_02软尺手工款.jpg"
    },
    {
        id: "wide-editorial",
        badge: "横幅款 04 · 16:9 画册宽屏版",
        title: "16:9 宽银幕高定画册 · 展厅与横版海报款",
        desc: "适合官网横幅、平板画册与视频封面：Stockman 立裁人台居中偏左，右侧完整舒展柔焦高定纸版墙与手工裁案。",
        aspect: "16:9",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_04_wide_16x9.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original_wide.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_04横版海报款.jpg"
    }
];

class DiorAtelierRetouchStudio {
    constructor() {
        this.currentIndex = 0;
        this.viewMode = "result"; // "result" | "split" | "orig"
        this.splitPct = 46;

        this.stageCard = document.getElementById("stageCard");
        this.viewport = document.getElementById("compareViewport");
        this.imgAfter = document.getElementById("imgAfter");
        this.imgBefore = document.getElementById("imgBefore");
        this.stageTitleBadge = document.getElementById("stageTitleBadge");
        this.primaryDownloadBtn = document.getElementById("primaryDownloadBtn");
        this.splitRange = document.getElementById("splitRangeInput");
        this.editionList = document.getElementById("editionList");

        this.modeBtns = Array.from(document.querySelectorAll("[data-view-mode]"));

        this._renderEditionCards();
        this._bindEvents();
        this.selectEdition(0);
        this.setViewMode("result");
    }

    _renderEditionCards() {
        const frag = document.createDocumentFragment();
        EDITIONS.forEach((ed, idx) => {
            const card = document.createElement("article");
            card.className = "edition-card";
            card.dataset.idx = String(idx);
            card.innerHTML = `
                <div class="edition-thumb">
                    <img src="${ed.imgUrl}" alt="${ed.title}" loading="lazy" decoding="async" />
                    <span class="edition-tag">${ed.badge}</span>
                </div>
                <div class="edition-body">
                    <h3>${ed.title}</h3>
                    <p>${ed.desc}</p>
                    <a class="edition-dl-link" href="${ed.imgUrl}" download="${ed.downloadName}">⬇ 下载此款超清大图 (.jpg)</a>
                </div>
            `;
            card.addEventListener("click", (ev) => {
                if (ev.target.closest(".edition-dl-link")) return;
                this.selectEdition(idx);
            });
            frag.appendChild(card);
        });
        this.editionList.replaceChildren(frag);
    }

    _bindEvents() {
        this.modeBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                this.setViewMode(btn.dataset.viewMode || "result");
            });
        });

        const updateSplitFromClientX = (clientX) => {
            const rect = this.viewport.getBoundingClientRect();
            if (rect.width <= 0) return;
            const pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
            this.setSplitPct(pct);
        };

        let dragging = false;
        this.viewport.addEventListener("pointerdown", (ev) => {
            if (this.viewMode !== "split") return;
            dragging = true;
            updateSplitFromClientX(ev.clientX);
        });
        window.addEventListener("pointermove", (ev) => {
            if (!dragging || this.viewMode !== "split") return;
            updateSplitFromClientX(ev.clientX);
        });
        window.addEventListener("pointerup", () => {
            dragging = false;
        });

        this.splitRange.addEventListener("input", () => {
            this.setSplitPct(Number(this.splitRange.value) || 50);
        });
    }

    selectEdition(idx) {
        const ed = EDITIONS[idx] || EDITIONS[0];
        this.currentIndex = idx;
        this.imgAfter.src = ed.imgUrl;
        this.imgAfter.alt = ed.title;
        this.imgBefore.src = ed.origUrl;
        this.stageTitleBadge.textContent = ed.title;
        this.primaryDownloadBtn.href = ed.imgUrl;
        this.primaryDownloadBtn.download = ed.downloadName;
        this.primaryDownloadBtn.textContent = `⬇ 下载当前超清精修大图 (${ed.badge.split(" · ")[0]})`;

        this.viewport.classList.toggle("is-wide", ed.aspect === "16:9");

        this.editionList.querySelectorAll(".edition-card").forEach((el) => {
            el.classList.toggle("is-active", Number(el.dataset.idx) === idx);
        });
    }

    setViewMode(mode) {
        this.viewMode = mode;
        this.viewport.classList.remove("mode-result", "mode-split", "mode-orig");
        this.viewport.classList.add(`mode-${mode}`);
        this.stageCard.classList.toggle("is-split-active", mode === "split");

        this.modeBtns.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.viewMode === mode);
        });
        this.setSplitPct(this.splitPct);
    }

    setSplitPct(pct) {
        this.splitPct = pct;
        this.viewport.style.setProperty("--split-pct", `${pct.toFixed(1)}%`);
        this.splitRange.value = String(Math.round(pct));
    }
}

window.addEventListener("DOMContentLoaded", () => {
    new DiorAtelierRetouchStudio();
});
