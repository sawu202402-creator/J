const EDITIONS = [
    {
        id: "roi_lock_3k",
        tabLabel: "01 · 原貌锁脸金秋光影版（主推）",
        badge: "主推精修版 · 原景无损合成",
        title: "01 · 原貌锁脸高保真金秋光影版",
        file: "/apps/autumn-maple-portrait/assets/master_01_3k_roi_lock.jpg",
        downloadName: "枫林秋水_光影人像精修_01_原貌锁脸主推版.jpg",
        desc: "基于局部超清人像重布光与图一全景无损像素融合：100% 锁定图二人物面部五官、眼镜微笑与紫罗兰珠边大衣全套穿搭不变，精准匹配图一右上方金秋斜阳受光、左侧暖影过渡与秋水倒影，前景虚化红枫与远景山石零改动。",
        specs: [
            "人物保真：图二原貌五官、细框眼镜、紫罗兰珠边长款大衣、米白立领衬衫、浅杏长裤与红鞋零篡改",
            "光影方向：严格对齐图一右上方斜阳主光（右侧发丝、镜框、肩袖与裤腿受暖金阳照射，左侧自然暖调背光）",
            "水面与环境：移除原图人物与黄伞及其水影，生成与紫罗兰大衣一致的池水涟漪垂直倒影与石板落脚接触影"
        ]
    },
    {
        id: "warm_glow_3k",
        tabLabel: "02 · 暖阳通透轮廓光版",
        badge: "人像柔光精调版",
        title: "02 · 暖阳通透肤色与立体轮廓光版",
        file: "/apps/autumn-maple-portrait/assets/master_02_3k_warm_glow.jpg",
        downloadName: "枫林秋水_光影人像精修_02_暖阳通透版.jpg",
        desc: "在 01 原貌锁脸基础上适度增强枫林环境漫射暖光与面部通透感，使紫罗兰大衣在金秋红枫环境中的明暗层次更柔和立体。",
        specs: [
            "肤色与质感：柔和提亮面部受光与眼镜通透度，消除冷色阴影残留",
            "织物层次：紫罗兰大衣暗部融入微暖秋叶环境反光，与红枫背景更加温润统一",
            "适用场景：适合手机竖屏全屏展示、社交媒体分享与人像写真冲印"
        ]
    },
    {
        id: "full_cinema_2k",
        tabLabel: "03 · 近景人像凸显金秋版",
        badge: "人物主体放大构图版",
        title: "03 · 近景人像凸显与金秋斜阳版",
        file: "/apps/autumn-maple-portrait/assets/master_03_2k_full_cinema.jpg",
        downloadName: "枫林秋水_光影人像精修_03_近景人像凸显版.jpg",
        desc: "适度放大湖畔人像主体占比的视觉构图版本（如需在手机小屏上更直观突出人物面部微笑与紫罗兰珠边大衣细节可选用此版；如需严格保持图一原始远景人物比例请选用 01 主推版）。",
        specs: [
            "主体突出：在保持面部、服装与右上斜阳光影一致的前提下放大人物占比，五官与服装纹理在缩略视图下更醒目",
            "光影与水影：同样遵循图一右上方暖金斜阳受光、左侧暖影与湖面垂直倒影",
            "高清直出：2K 竖幅高分辨率成片，支持一键原图下载与二次光影微调"
        ]
    }
];

class AutumnMaplePortraitApp {
    constructor() {
        this.activeEdition = EDITIONS[0];
        this.activeMode = "single"; // "single" | "compare" | "tuner"
        this.activeFocus = "full";
        this.tunerSourceImg = null;

        this._bindElements();
        this._renderEditionTabs();
        this._bindEvents();
        this.selectEdition(EDITIONS[0].id);
    }

    _bindElements() {
        this.editionTabs = document.getElementById("editionTabs");
        this.downloadBtn = document.getElementById("downloadCurrentBtn");

        this.modeSingleBtn = document.getElementById("modeSingleBtn");
        this.modeCompareBtn = document.getElementById("modeCompareBtn");
        this.modeTunerBtn = document.getElementById("modeTunerBtn");

        this.singleStage = document.getElementById("singleStage");
        this.compareStage = document.getElementById("compareStage");
        this.tunerStage = document.getElementById("tunerStage");

        this.zoomViewport = document.getElementById("zoomViewport");
        this.singleMasterImg = document.getElementById("singleMasterImg");
        this.compareAfterImg = document.getElementById("compareAfterImg");
        this.compareContainer = document.getElementById("compareContainer");
        this.compareBeforeClip = document.getElementById("compareBeforeClip");
        this.compareDivider = document.getElementById("compareDivider");

        this.tunerCanvas = document.getElementById("tunerCanvas");
        this.warmthRange = document.getElementById("warmthRange");
        this.exposureRange = document.getElementById("exposureRange");
        this.contrastRange = document.getElementById("contrastRange");
        this.warmthVal = document.getElementById("warmthVal");
        this.exposureVal = document.getElementById("exposureVal");
        this.contrastVal = document.getElementById("contrastVal");
        this.resetTunerBtn = document.getElementById("resetTunerBtn");
        this.exportTunedBtn = document.getElementById("exportTunedBtn");

        this.badgeEl = document.getElementById("activeEditionBadge");
        this.titleEl = document.getElementById("activeEditionTitle");
        this.descEl = document.getElementById("activeEditionDesc");
        this.specsEl = document.getElementById("activeEditionSpecs");
    }

    _renderEditionTabs() {
        this.editionTabs.innerHTML = "";
        for (const ed of EDITIONS) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "edition-tab" + (ed.id === this.activeEdition.id ? " is-active" : "");
            btn.dataset.editionId = ed.id;
            btn.textContent = ed.tabLabel;
            btn.addEventListener("click", () => this.selectEdition(ed.id));
            this.editionTabs.appendChild(btn);
        }
    }

    _bindEvents() {
        this.modeSingleBtn.addEventListener("click", () => this.setMode("single"));
        this.modeCompareBtn.addEventListener("click", () => this.setMode("compare"));
        this.modeTunerBtn.addEventListener("click", () => this.setMode("tuner"));

        document.querySelectorAll(".zoom-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                const focus = chip.dataset.focus || "full";
                this.activeFocus = focus;
                this.zoomViewport.dataset.zoom = focus;
                document.querySelectorAll(".zoom-chip").forEach((c) => {
                    c.classList.toggle("is-active", c === chip);
                });
            });
        });

        // Split comparison drag interaction
        let dragging = false;
        const updateSplit = (clientX) => {
            const rect = this.compareContainer.getBoundingClientRect();
            if (!rect.width) return;
            const pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
            this.compareBeforeClip.style.width = `${pct.toFixed(2)}%`;
            this.compareDivider.style.left = `${pct.toFixed(2)}%`;
        };

        this.compareContainer.addEventListener("pointerdown", (ev) => {
            dragging = true;
            this.compareContainer.setPointerCapture?.(ev.pointerId);
            updateSplit(ev.clientX);
        });
        this.compareContainer.addEventListener("pointermove", (ev) => {
            if (!dragging) return;
            updateSplit(ev.clientX);
        });
        const stopDrag = () => { dragging = false; };
        this.compareContainer.addEventListener("pointerup", stopDrag);
        this.compareContainer.addEventListener("pointercancel", stopDrag);

        // Optical fine-tuner sliders
        const onTunerChange = () => {
            this.warmthVal.textContent = `${Number(this.warmthRange.value) > 0 ? "+" : ""}${this.warmthRange.value}`;
            this.exposureVal.textContent = `${Number(this.exposureRange.value) > 0 ? "+" : ""}${this.exposureRange.value}`;
            this.contrastVal.textContent = `${Number(this.contrastRange.value) > 0 ? "+" : ""}${this.contrastRange.value}`;
            this._renderTunerCanvas();
        };
        this.warmthRange.addEventListener("input", onTunerChange);
        this.exposureRange.addEventListener("input", onTunerChange);
        this.contrastRange.addEventListener("input", onTunerChange);

        this.resetTunerBtn.addEventListener("click", () => {
            this.warmthRange.value = "0";
            this.exposureRange.value = "0";
            this.contrastRange.value = "0";
            onTunerChange();
        });

        this.exportTunedBtn.addEventListener("click", () => {
            this._renderTunerCanvas({ fullResExport: true });
        });
    }

    selectEdition(editionId) {
        const found = EDITIONS.find((e) => e.id === editionId) || EDITIONS[0];
        this.activeEdition = found;

        this.editionTabs.querySelectorAll(".edition-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.editionId === found.id);
        });

        this.singleMasterImg.src = found.file;
        this.compareAfterImg.src = found.file;
        this.downloadBtn.href = found.file;
        this.downloadBtn.download = found.downloadName;

        this.badgeEl.textContent = found.badge;
        this.titleEl.textContent = found.title;
        this.descEl.textContent = found.desc;
        this.specsEl.innerHTML = "";
        for (const sp of found.specs) {
            const li = document.createElement("li");
            li.textContent = sp;
            this.specsEl.appendChild(li);
        }

        this._loadTunerImage(found.file);
    }

    setMode(mode) {
        this.activeMode = mode;
        this.modeSingleBtn.classList.toggle("is-active", mode === "single");
        this.modeCompareBtn.classList.toggle("is-active", mode === "compare");
        this.modeTunerBtn.classList.toggle("is-active", mode === "tuner");

        this.singleStage.classList.toggle("is-hidden", mode !== "single");
        this.compareStage.classList.toggle("is-hidden", mode !== "compare");
        this.tunerStage.classList.toggle("is-hidden", mode !== "tuner");

        if (mode === "tuner") {
            this._renderTunerCanvas();
        }
    }

    _loadTunerImage(url) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            this.tunerSourceImg = img;
            if (this.activeMode === "tuner") {
                this._renderTunerCanvas();
            }
        };
        img.src = url;
    }

    _renderTunerCanvas({ fullResExport = false } = {}) {
        const img = this.tunerSourceImg;
        if (!img || !img.naturalWidth) return;

        const warmth = Number(this.warmthRange.value) || 0;
        const exposure = Number(this.exposureRange.value) || 0;
        const contrast = Number(this.contrastRange.value) || 0;

        const targetCanvas = fullResExport ? document.createElement("canvas") : this.tunerCanvas;
        const maxW = fullResExport ? img.naturalWidth : Math.min(960, img.naturalWidth);
        const scale = maxW / img.naturalWidth;
        targetCanvas.width = Math.round(img.naturalWidth * scale);
        targetCanvas.height = Math.round(img.naturalHeight * scale);

        const ctx = targetCanvas.getContext("2d");
        const brightPct = 100 + exposure * 1.1;
        const contPct = 100 + contrast * 1.2;
        const satPct = 100 + warmth * 0.45;
        ctx.filter = `brightness(${brightPct}%) contrast(${contPct}%) saturate(${satPct}%)`;
        ctx.drawImage(img, 0, 0, targetCanvas.width, targetCanvas.height);
        ctx.filter = "none";

        if (warmth !== 0) {
            ctx.save();
            ctx.globalCompositeOperation = warmth > 0 ? "soft-light" : "color";
            ctx.fillStyle = warmth > 0
                ? `rgba(255, 176, 76, ${(Math.abs(warmth) / 25) * 0.22})`
                : `rgba(130, 175, 255, ${(Math.abs(warmth) / 25) * 0.14})`;
            ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
            ctx.restore();
        }

        if (fullResExport) {
            targetCanvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = this.activeEdition.downloadName.replace(/\.jpg$/i, "_微调导出版.jpg");
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 2000);
            }, "image/jpeg", 0.95);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__AUTUMN_PORTRAIT_APP__ = new AutumnMaplePortraitApp();
});
