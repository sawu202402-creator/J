const EDITIONS = [
    {
        id: "standalone_4x3",
        tabLabel: "01 · 独栋纯净天空标准版（4:3 · 4K 主推）",
        badge: "v1.2.0 主推版 · 已去后方楼体 & 新增一楼中央水晶大吊灯",
        title: "01 · 纯净独栋裙楼大挑檐与一楼中央水晶大吊灯正立面（4:3）",
        aspect: "4x3",
        file: "/apps/jinming-storefront-elevation/assets/master_01_standalone_4x3_4k.jpg",
        downloadName: "金鸣高定_独栋纯净正立面含中央大吊灯_01_4x3_4K主推版.jpg",
        desc: "已彻底去除裙楼顶部大挑檐后方的高层住宅楼体，呈现纯净大气的独栋欧式高定旗舰店天际轮廓；同时严格参照您提供的门厅实拍图，在一楼中央圆拱玻璃门内还原同心圆雕花石膏灯盘与璀璨多层法式水晶大吊灯，并保持左上与右上半圆酒红顶棚 100% 统一。"
    },
    {
        id: "standalone_16x9",
        tabLabel: "02 · 16:9 宽幅独栋封顶街景版（4K）",
        badge: "4K 宽幅独栋版 · 16:9",
        title: "02 · 16:9 宽幅独栋旗舰店正立面（无后方楼体 · 含中央大吊灯）",
        aspect: "16x9",
        file: "/apps/jinming-storefront-elevation/assets/master_02_standalone_16x9_4k.jpg",
        downloadName: "金鸣高定_独栋纯净正立面含中央大吊灯_02_16x9_4K宽幅版.jpg",
        desc: "适合电脑宽屏横幅、官网头图与品牌宣传片使用的 16:9 画幅版本：无后方高层楼体干扰，完整呈现独栋多层挑出石材大檐口、左右统一酒红半圆顶棚与一楼门厅中央璀璨水晶大吊灯。"
    },
    {
        id: "standalone_3x2",
        tabLabel: "03 · 3:2 紧凑独栋门头精裁版（4K）",
        badge: "4K 建筑精裁版 · 3:2",
        title: "03 · 3:2 紧凑独栋三开间旗舰门头正立面（含中央大吊灯）",
        aspect: "3x2",
        file: "/apps/jinming-storefront-elevation/assets/master_03_standalone_3x2_4k.jpg",
        downloadName: "金鸣高定_独栋纯净正立面含中央大吊灯_03_3x2_4K精裁版.jpg",
        desc: "专为大幅建筑展板、画册印刷与提案汇报收紧天际留白的 3:2 黄金比例 4K 版本：聚焦三开间旗舰门面主体、纯净独栋挑檐天际线与一楼大厅中央水晶大吊灯细节。"
    }
];

const REFERENCES = [
    {
        id: "ref1",
        file: "/apps/jinming-storefront-elevation/assets/ref_01_center.webp",
        caption: "原图视角 1 · 中央 JINMING 门头正面、三联香槟金拱门与室内弧形楼梯"
    },
    {
        id: "ref2",
        file: "/apps/jinming-storefront-elevation/assets/ref_02_panorama.webp",
        caption: "原图视角 2 · 右侧远景三开间全景（左副间 + 中央主门头 + 右大橱窗间与花岗岩路桩）"
    },
    {
        id: "ref3",
        file: "/apps/jinming-storefront-elevation/assets/ref_03_oblique.webp",
        caption: "原图视角 3 · 中近景左中右衔接关系、二层半圆阳台与顶部半圆拱窗"
    },
    {
        id: "ref4",
        file: "/apps/jinming-storefront-elevation/assets/ref_04_soffit.webp",
        caption: "原图视角 4 · 门头顶部半圆拱顶石放射窗、古典檐口与雨棚底 5 盏筒灯"
    },
    {
        id: "ref5",
        file: "/apps/jinming-storefront-elevation/assets/ref_05_rightbay.webp",
        caption: "原图视角 5 · 门面右侧大橱窗间酒红雨棚（M / 金 | 鸣 | 高 | 定）与橱窗内高定人台"
    },
    {
        id: "ref6",
        file: "/apps/jinming-storefront-elevation/assets/ref_06_top_actual.webp",
        caption: "原图视角 6 · 补充顶部实拍图（多层凸出石材大挑檐与四凹槽古典柱头）"
    },
    {
        id: "ref7",
        file: "/apps/jinming-storefront-elevation/assets/ref_07_chandelier.webp",
        caption: "原图视角 7 · 一楼中央玻璃拱门内同心圆石膏灯盘与多层欧式水晶大吊灯实拍图"
    }
];

class JinmingStorefrontApp {
    constructor() {
        this.activeEdition = EDITIONS[0];
        this.activeMode = "inspect";
        this.activeRef = REFERENCES[0];
        this.tunerImg = null;

        this._bindElements();
        this._renderEditionTabs();
        this._renderRefThumbs();
        this._bindEvents();
        this.selectEdition(EDITIONS[0].id);
    }

    _bindElements() {
        this.editionTabs = document.getElementById("editionTabs");
        this.downloadBtn = document.getElementById("downloadCurrentBtn");

        this.modeInspectBtn = document.getElementById("modeInspectBtn");
        this.modeRefsBtn = document.getElementById("modeRefsBtn");
        this.modeTunerBtn = document.getElementById("modeTunerBtn");

        this.inspectSection = document.getElementById("inspectSection");
        this.refsSection = document.getElementById("refsSection");
        this.tunerSection = document.getElementById("tunerSection");

        this.viewport = document.getElementById("elevationViewport");
        this.mainImg = document.getElementById("mainElevationImg");
        this.refCompareMasterImg = document.getElementById("refCompareMasterImg");
        this.activeRefImg = document.getElementById("activeRefImg");
        this.activeRefCaption = document.getElementById("activeRefCaption");
        this.refThumbsRow = document.getElementById("refThumbsRow");

        this.tunerCanvas = document.getElementById("tunerCanvas");
        this.brightRange = document.getElementById("brightRange");
        this.contrastRange = document.getElementById("contrastRange");
        this.warmRange = document.getElementById("warmRange");
        this.brightVal = document.getElementById("brightVal");
        this.contrastVal = document.getElementById("contrastVal");
        this.warmVal = document.getElementById("warmVal");
        this.resetTunerBtn = document.getElementById("resetTunerBtn");
        this.exportTunedBtn = document.getElementById("exportTunedBtn");

        this.editionBadge = document.getElementById("editionBadge");
        this.editionTitle = document.getElementById("editionTitle");
        this.editionDesc = document.getElementById("editionDesc");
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

    _renderRefThumbs() {
        this.refThumbsRow.innerHTML = "";
        REFERENCES.forEach((ref, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ref-thumb-btn" + (idx === 0 ? " is-active" : "");
            btn.title = ref.caption;
            const img = document.createElement("img");
            img.src = ref.file;
            img.alt = ref.caption;
            img.loading = "lazy";
            btn.appendChild(img);
            btn.addEventListener("click", () => {
                this.activeRef = ref;
                this.activeRefImg.src = ref.file;
                this.activeRefCaption.textContent = ref.caption;
                this.refThumbsRow.querySelectorAll(".ref-thumb-btn").forEach((b) => {
                    b.classList.toggle("is-active", b === btn);
                });
            });
            this.refThumbsRow.appendChild(btn);
        });
    }

    _bindEvents() {
        this.modeInspectBtn.addEventListener("click", () => this.setMode("inspect"));
        this.modeRefsBtn.addEventListener("click", () => this.setMode("refs"));
        this.modeTunerBtn.addEventListener("click", () => this.setMode("tuner"));

        document.querySelectorAll(".bay-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                const bay = chip.dataset.bay || "full";
                this.viewport.dataset.bay = bay;
                document.querySelectorAll(".bay-chip").forEach((c) => {
                    c.classList.toggle("is-active", c === chip);
                });
            });
        });

        const onTune = () => {
            this.brightVal.textContent = `${Number(this.brightRange.value) > 0 ? "+" : ""}${this.brightRange.value}`;
            this.contrastVal.textContent = `${Number(this.contrastRange.value) > 0 ? "+" : ""}${this.contrastRange.value}`;
            this.warmVal.textContent = `${Number(this.warmRange.value) > 0 ? "+" : ""}${this.warmRange.value}`;
            this._renderTunerCanvas();
        };
        this.brightRange.addEventListener("input", onTune);
        this.contrastRange.addEventListener("input", onTune);
        this.warmRange.addEventListener("input", onTune);

        this.resetTunerBtn.addEventListener("click", () => {
            this.brightRange.value = "0";
            this.contrastRange.value = "0";
            this.warmRange.value = "0";
            onTune();
        });

        this.exportTunedBtn.addEventListener("click", () => {
            this._renderTunerCanvas({ exportFull: true });
        });
    }

    selectEdition(id) {
        const found = EDITIONS.find((e) => e.id === id) || EDITIONS[0];
        this.activeEdition = found;

        this.editionTabs.querySelectorAll(".edition-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.editionId === found.id);
        });

        this.viewport.dataset.aspect = found.aspect;
        this.mainImg.src = found.file;
        this.refCompareMasterImg.src = found.file;
        this.downloadBtn.href = found.file;
        this.downloadBtn.download = found.downloadName;

        this.editionBadge.textContent = found.badge;
        this.editionTitle.textContent = found.title;
        this.editionDesc.textContent = found.desc;

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            this.tunerImg = img;
            if (this.activeMode === "tuner") {
                this._renderTunerCanvas();
            }
        };
        img.src = found.file;
    }

    setMode(mode) {
        this.activeMode = mode;
        this.modeInspectBtn.classList.toggle("is-active", mode === "inspect");
        this.modeRefsBtn.classList.toggle("is-active", mode === "refs");
        this.modeTunerBtn.classList.toggle("is-active", mode === "tuner");

        this.inspectSection.classList.toggle("is-hidden", mode !== "inspect");
        this.refsSection.classList.toggle("is-hidden", mode !== "refs");
        this.tunerSection.classList.toggle("is-hidden", mode !== "tuner");

        if (mode === "tuner") {
            this._renderTunerCanvas();
        }
    }

    _renderTunerCanvas({ exportFull = false } = {}) {
        const img = this.tunerImg;
        if (!img || !img.naturalWidth) return;

        const bright = Number(this.brightRange.value) || 0;
        const contrast = Number(this.contrastRange.value) || 0;
        const warm = Number(this.warmRange.value) || 0;

        const canvas = exportFull ? document.createElement("canvas") : this.tunerCanvas;
        const targetW = exportFull ? img.naturalWidth : Math.min(1100, img.naturalWidth);
        const scale = targetW / img.naturalWidth;
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);

        const ctx = canvas.getContext("2d");
        ctx.filter = `brightness(${100 + bright * 1.05}%) contrast(${100 + contrast * 1.15}%) saturate(${100 + warm * 0.4}%)`;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = "none";

        if (warm !== 0) {
            ctx.save();
            ctx.globalCompositeOperation = warm > 0 ? "soft-light" : "color";
            ctx.fillStyle = warm > 0
                ? `rgba(255, 190, 98, ${(Math.abs(warm) / 25) * 0.20})`
                : `rgba(140, 180, 255, ${(Math.abs(warm) / 25) * 0.14})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        }

        if (exportFull) {
            canvas.toBlob((blob) => {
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
    window.__JINMING_STOREFRONT_APP__ = new JinmingStorefrontApp();
});
