/**
 * apps/jinming-dior-doc/app.js
 * 金鸣高定 · 迪奥工坊立裁人台大片精修室
 */
const EDITIONS = [
    {
        id: "pure-master",
        badge: "主推款 01 · 2K超清竖版",
        title: "蒙田大道柔光工坊 · 衣身零遮挡纯净人台版",
        desc: "经典 Stockman 亚麻立裁人台 + 明黄绿真丝内衬无吊牌净空呈现，深虚化巴黎高定工坊窗光与胚布人台，前景木案点缀铜剪、软尺与珠针包。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_01_pure_2k.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_01纯净主推款.jpg"
    },
    {
        id: "tape-fitting",
        badge: "手工款 02 · 量裁纪实竖版",
        title: "高定量体软尺披挂 · 工坊试衣叙事版",
        desc: "Stockman 立裁人台颈肩轻搭高定量体软尺，近景木案虚化呈现裁衣铜剪、红丝线轴与珍珠立裁针包，突出手工高级定制仪式感。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_02_tape.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_02软尺手工款.jpg"
    },
    {
        id: "warm-atelier",
        badge: "暖金款 03 · 2K纸版工坊竖版",
        title: "伦勃朗暖金工坊 · 虚化纸版与丝线典藏版",
        desc: "迪奥纪录片同款暖金暗调柔焦工坊底色，后方虚化悬挂客订牛皮纸版与匹料柜，近景木桌陈列黄铜顶针与金红蚕丝线卷。",
        aspect: "3:4",
        imgUrl: "/apps/jinming-dior-doc/assets/jinming_dior_03_warm_2k.jpg",
        origUrl: "/apps/jinming-dior-doc/assets/jinming_original.jpg",
        downloadName: "金鸣高定_迪奥工坊人台精修_03暖金纸版款.jpg"
    },
    {
        id: "wide-editorial",
        badge: "横幅款 04 · 16:9 画册宽屏版",
        title: "16:9 宽银幕高定画册 · 展厅与横版海报款",
        desc: "适合官网横幅、平板画册与视频封面：Stockman 立裁人台居中偏左，右侧完整舒展柔焦高定纸版墙、胚布人台与手工裁案。",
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
                    <a class="edition-dl-link" href="${ed.imgUrl}" download="${ed.downloadName}">⬇ 下载此款高清大图 (.jpg)</a>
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
        this.primaryDownloadBtn.textContent = `⬇ 下载当前高清精修大图 (${ed.badge.split(" · ")[0]})`;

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
