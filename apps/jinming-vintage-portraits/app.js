const SCENES = [
    {
        id: "bridge",
        tag: "画面一 · 长江大桥与嘉陵摩托（4K）",
        name: "《夫妻骑嘉陵过武汉长江大桥》",
        meta: "校正左右对称双桥头堡结构 + 夫妻换脸年轻化",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc5_bridge.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_bridge_pair.webp", label: "桥头堡结构参考 · 左右对称分列车道两侧" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "骑车男士 · 真实样貌还原" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "后座女士 · 25岁年轻化还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整长江大桥全景", origin: "50% 50%", scale: 1 },
            { id: "towers", label: "放大：校正后对称桥头堡与贯通桥面", origin: "68% 36%", scale: 2.15 },
            { id: "couple", label: "放大：嘉陵摩托夫妻五官（80年代初）", origin: "74% 50%", scale: 2.85 }
        ],
        editions: [
            {
                id: "sc5_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "长江大桥 · 桥头堡结构校正 & 80年代柔焦胶片主推版（3840×2160）",
                title: "《夫妻骑嘉陵过武汉长江大桥》对称桥头堡结构校正 & 夫妻换脸（80年代胶片版）",
                file: "/apps/jinming-vintage-portraits/assets/sc5_bridge_01_80s_film_4k.jpg",
                downloadName: "金鸣_01_夫妻骑嘉陵过武汉长江大桥_桥头堡校正_80年代柔焦胶片版_4K.jpg",
                shortName: "01 长江大桥 · 柔焦胶片主推",
                desc: "严格对照您提供的武汉长江大桥实景参考图重构桥头堡与桥面几何关系：纠正原图单座桥头堡堵在步道中央且车道断头的错误，还原笔直贯通的双向柏油机动车道与左右两侧人行道外缘对称矗立的一对重檐四角攒尖顶桥头堡（含外挑临江半圆观景台与两侧路缘对称路灯）；同时将骑嘉陵摩托夫妻替换为先生原照样貌与 25 岁年轻版女士样貌，并注入 80 年代初夕阳胶片颗粒与微柔焦真实感。"
            },
            {
                id: "sc5_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "长江大桥 · 精细胶片颗粒版（3840×2160）",
                title: "《夫妻骑嘉陵过武汉长江大桥》精细胶片颗粒版",
                file: "/apps/jinming-vintage-portraits/assets/sc5_bridge_02_crisp_grain_4k.jpg",
                downloadName: "金鸣_01_夫妻骑嘉陵过武汉长江大桥_桥头堡校正_精细胶片颗粒版_4K.jpg",
                shortName: "02 长江大桥 · 精细颗粒版",
                desc: "保留更清晰的桥头堡重檐建筑线脚、雕花栏杆与嘉陵摩托夫妻眉眼细节，配以适度 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "snow",
        tag: "画面二 · 雪夜街角夫妻（4K）",
        name: "《雪夜裁衣》夫妻换脸 · 女士年轻化",
        meta: "80年代初柔焦颗粒感 · 保留案下孩童与落雪",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc1_snow.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "男士原照 · 直接还原真实样貌" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "女士参考 · 年轻化至80年代初25岁" }
        ],
        zooms: [
            { id: "full", label: "4K 完整雪夜全景", origin: "50% 50%", scale: 1 },
            { id: "couple", label: "放大：夫妻双人 80 年代面容", origin: "54% 26%", scale: 2.35 },
            { id: "leftman", label: "放大：左一男士（原照样貌）", origin: "49% 23%", scale: 3.0 },
            { id: "rightwoman", label: "放大：右一女士（25岁年轻版）", origin: "63% 28%", scale: 3.0 }
        ],
        editions: [
            {
                id: "sc1_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "雪夜裁衣 · 80年代老胶片柔焦颗粒主推版（3840×2160）",
                title: "《雪夜裁衣》夫妻换脸精修（80年代初柔焦颗粒版 · 女士25岁年轻化）",
                file: "/apps/jinming-vintage-portraits/assets/sc1_snow_01_80s_film_4k.jpg",
                downloadName: "金鸣_01_雪夜裁衣_80年代柔焦胶片主推版_4K.jpg",
                shortName: "01 雪夜裁衣 · 柔焦胶片主推",
                desc: "左一男士直接还原参考照真实骨相与左分厚发；右一女士按参考照骨相年轻化至 80 年代初 25 岁清丽光滑面容与蓬松微卷发；整图注入 80 年代初 35mm 胶片颗粒与老镜头微柔焦真实感。"
            },
            {
                id: "sc1_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "雪夜裁衣 · 精细胶片颗粒版（3840×2160）",
                title: "《雪夜裁衣》夫妻换脸精修（精细胶片颗粒版）",
                file: "/apps/jinming-vintage-portraits/assets/sc1_snow_02_crisp_grain_4k.jpg",
                downloadName: "金鸣_01_雪夜裁衣_精细胶片颗粒版_4K.jpg",
                shortName: "02 雪夜裁衣 · 精细颗粒版",
                desc: "保留更清晰的眉眼毛发细节并叠加适度 80 年代银盐胶片颗粒，方便不同清晰度偏好的剪辑镜头选用。"
            }
        ]
    },
    {
        id: "lamp",
        tag: "画面三 · 灯下画版缝衣（双版 4K）",
        name: "《灯下裁衣的夫妻》双图同步换脸",
        meta: "对应 4K-2 柔焦胶片版 & 4K 精细颗粒版",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc2_lamp.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "左一画版男士 · 真实样貌还原" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "右一缝衣女士 · 25岁年轻化还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整台灯工坊全景", origin: "50% 50%", scale: 1 },
            { id: "man", label: "放大：左一画版男士（原照样貌）", origin: "44% 26%", scale: 2.5 },
            { id: "woman", label: "放大：右一穿针女士（25岁年轻版）", origin: "82% 33%", scale: 2.5 }
        ],
        editions: [
            {
                id: "sc2_soft",
                tabLabel: "01 · 对应 4K-2 复古柔焦胶片版（主推）",
                badge: "灯下裁衣 · 80年代柔焦胶片版（对应 4K-2 · 3840×2160）",
                title: "《灯下裁衣的夫妻》80年代初柔焦胶片版（对应 4K-2）",
                file: "/apps/jinming-vintage-portraits/assets/sc2_lamp_01_80s_soft_4k.jpg",
                downloadName: "金鸣_02_灯下裁衣的夫妻_4K-2_80年代柔焦胶片版.jpg",
                shortName: "03 灯下夫妻 · 4K-2 柔焦胶片版",
                desc: "对应您上传的《灯下裁衣的夫妻_4K-2》复古柔焦质感：将左一毛衣画版男士替换为先生原照样貌，将右一飞针引线女士替换为 25 岁年轻版女士样貌（丝毫不碰捏针右手与丝线），叠加温润黄铜台灯柔晕与 80 年代胶片颗粒。"
            },
            {
                id: "sc2_crisp",
                tabLabel: "02 · 对应 4K 精细胶片颗粒版",
                badge: "灯下裁衣 · 精细胶片颗粒版（对应 4K · 3840×2160）",
                title: "《灯下裁衣的夫妻》精细胶片颗粒版（对应 4K）",
                file: "/apps/jinming-vintage-portraits/assets/sc2_lamp_02_fine_grain_4k.jpg",
                downloadName: "金鸣_02_灯下裁衣的夫妻_4K_精细胶片颗粒版.jpg",
                shortName: "04 灯下夫妻 · 4K 精细颗粒版",
                desc: "对应您上传的第二张《灯下裁衣的夫妻_4K》：夫妻双人样貌完整替换并年轻化，保留更高锐度同时注入真实 80 年代初胶片颗粒。"
            }
        ]
    },
    {
        id: "alley",
        tag: "画面四 · 雪巷一家三口（4K）",
        name: "《雪巷边的裁缝一家》换脸+孩童新衣补光",
        meta: "夫妻换脸 · 孩童换整洁新棉袄并修正受光方向",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc3_alley.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "右侧蹲姿男士 · 真实样貌还原" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "中间蹲姿女士 · 25岁年轻化还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整雪巷全景", origin: "50% 50%", scale: 1 },
            { id: "boy", label: "放大：案下孩童（新冬衣 & 正确受光）", origin: "23% 82%", scale: 2.75 },
            { id: "couple", label: "放大：蹲姿夫妻双人五官", origin: "58% 50%", scale: 2.85 }
        ],
        editions: [
            {
                id: "sc3_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "雪巷一家 · 夫妻换脸 & 孩童新衣补光主推版（3840×2160）",
                title: "《雪巷边的裁缝一家》夫妻换脸 + 孩童整洁新冬衣与真实受光修正",
                file: "/apps/jinming-vintage-portraits/assets/sc3_alley_01_80s_film_4k.jpg",
                downloadName: "金鸣_03_雪巷边的裁缝一家_80年代柔焦胶片主推版_4K.jpg",
                shortName: "05 雪巷一家 · 柔焦胶片主推",
                desc: "已完成三处核心精修：① 蹲姿男士与女士分别替换为先生原照样貌及 25 岁年轻版女士样貌；② 案板下孩童褪去原本破旧脏污棉袄，换上干净体面的 80 年代初枣红灯芯绒/细呢新夹棉冬衣；③ 彻底纠正孩童面部反常左亮右暗假光，改为符合右上方路灯与雪地漫反射的右脸温暖受光、左脸柔和入影，并注入 80 年代初胶片颗粒与微柔焦感。"
            },
            {
                id: "sc3_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "雪巷一家 · 精细胶片颗粒版（3840×2160）",
                title: "《雪巷边的裁缝一家》精细胶片颗粒版",
                file: "/apps/jinming-vintage-portraits/assets/sc3_alley_02_crisp_grain_4k.jpg",
                downloadName: "金鸣_03_雪巷边的裁缝一家_精细胶片颗粒版_4K.jpg",
                shortName: "06 雪巷一家 · 精细颗粒版",
                desc: "保留更清晰的石板雪巷、老摩托与一家三口五官细节，配以适度 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "father",
        tag: "画面五 · 父子裁衣老胶片（4K）",
        name: "《父子裁衣的老胶片时光》左一换脸",
        meta: "80年代银盐粗颗粒微柔焦（附赠暖金彩版）",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc4_father.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "左一男士 · 真实样貌还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整老胶片全景", origin: "50% 50%", scale: 1 },
            { id: "leftman", label: "放大：左一男士（原照样貌 & 胶片颗粒）", origin: "53% 20%", scale: 2.85 },
            { id: "pair", label: "放大：父子双人同框", origin: "58% 28%", scale: 2.15 }
        ],
        editions: [
            {
                id: "sc4_sepia",
                tabLabel: "01 · 老胶片银盐柔焦颗粒主推版（4K）",
                badge: "父子裁衣老胶片 · 80年代银盐主推版（3840×2160）",
                title: "《父子裁衣的老胶片时光》左一换脸（80年代银盐柔焦颗粒版）",
                file: "/apps/jinming-vintage-portraits/assets/sc4_father_01_sepia_80s_4k.jpg",
                beforeOverride: "/apps/jinming-vintage-portraits/assets/before_sc4_father.webp",
                downloadName: "金鸣_04_父子裁衣的老胶片时光_80年代银盐胶片主推版_4K.jpg",
                shortName: "07 父子老胶片 · 银盐柔焦主推",
                desc: "按更新后的《父子裁衣的老胶片时光》底图将左一男士精准替换为图二先生真实样貌，并叠加 80 年代初老镜头微柔焦与复古银盐粗颗粒质感。"
            },
            {
                id: "sc4_color",
                tabLabel: "02 · 附赠：牡丹丝绸 80 年代暖金彩胶片版（4K）",
                badge: "父子裁衣 · 80年代彩色胶片附赠版（3840×2160）",
                title: "《剪刀下的深褐牡丹丝绸》80年代暖金彩色胶片换脸版",
                file: "/apps/jinming-vintage-portraits/assets/sc4_father_02_color_80s_4k.jpg",
                beforeOverride: "/apps/jinming-vintage-portraits/assets/before_sc4_color.webp",
                downloadName: "金鸣_04_剪刀下的深褐牡丹丝绸_80年代暖金彩胶片版_4K.jpg",
                shortName: "08 父子裁衣 · 80年代暖金彩版",
                desc: "同步将初传彩图《剪刀下的深褐牡丹丝绸》左一人物换脸并调校为 80 年代初暖金彩色胶片柔焦颗粒质感。"
            }
        ]
    }
];

class VintagePortraitsApp {
    constructor() {
        this.activeScene = SCENES[0];
        this.activeEdition = this.activeScene.editions[0];
        this.activeMode = "inspect";
        this.loadedFilmImg = null;

        this._bindElements();
        this._renderSceneSwitcher();
        this._renderQuickDownloadGrid();
        this._bindEvents();
        this.selectScene(SCENES[0].id);
    }

    _bindElements() {
        this.sceneSwitcher = document.getElementById("sceneSwitcher");
        this.editionTabs = document.getElementById("editionTabs");
        this.downloadBtn = document.getElementById("downloadCurrentBtn");

        this.modeInspectBtn = document.getElementById("modeInspectBtn");
        this.modeCompareBtn = document.getElementById("modeCompareBtn");
        this.modeFilmBtn = document.getElementById("modeFilmBtn");

        this.inspectSection = document.getElementById("inspectSection");
        this.compareSection = document.getElementById("compareSection");
        this.filmSection = document.getElementById("filmSection");

        this.mainImg = document.getElementById("mainPortraitImg");
        this.zoomToolbar = document.getElementById("zoomToolbar");

        this.baContainer = document.getElementById("baContainer");
        this.baAfterImg = document.getElementById("baAfterImg");
        this.baBeforeImg = document.getElementById("baBeforeImg");
        this.baBeforeClip = document.getElementById("baBeforeClip");
        this.baHandle = document.getElementById("baHandle");
        this.baRange = document.getElementById("baRange");
        this.refCardsBox = document.getElementById("refCardsBox");

        this.filmCanvas = document.getElementById("filmCanvas");
        this.blurRange = document.getElementById("blurRange");
        this.grainRange = document.getElementById("grainRange");
        this.blurVal = document.getElementById("blurVal");
        this.grainVal = document.getElementById("grainVal");
        this.resetFilmBtn = document.getElementById("resetFilmBtn");
        this.exportFilmBtn = document.getElementById("exportFilmBtn");

        this.activeBadge = document.getElementById("activeBadge");
        this.activeTitle = document.getElementById("activeTitle");
        this.activeDesc = document.getElementById("activeDesc");
        this.quickDownloadGrid = document.getElementById("quickDownloadGrid");
    }

    _renderSceneSwitcher() {
        this.sceneSwitcher.innerHTML = "";
        for (const sc of SCENES) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "scene-card";
            btn.dataset.sceneId = sc.id;
            btn.innerHTML = `
                <span class="scene-tag">${sc.tag}</span>
                <strong class="scene-name">${sc.name}</strong>
                <span class="scene-meta">${sc.meta}</span>
            `;
            btn.addEventListener("click", () => this.selectScene(sc.id));
            this.sceneSwitcher.appendChild(btn);
        }
    }

    _bindEvents() {
        this.modeInspectBtn.addEventListener("click", () => this.setMode("inspect"));
        this.modeCompareBtn.addEventListener("click", () => this.setMode("compare"));
        this.modeFilmBtn.addEventListener("click", () => this.setMode("film"));

        const updateSlider = (pct) => {
            const clamped = Math.max(0, Math.min(100, Number(pct)));
            this.baRange.value = String(clamped);
            this.baBeforeClip.style.width = `${clamped}%`;
            this.baHandle.style.left = `${clamped}%`;
            this._syncBeforeWidth();
        };
        this.baRange.addEventListener("input", () => updateSlider(this.baRange.value));

        let dragging = false;
        const onPointer = (e) => {
            const rect = this.baContainer.getBoundingClientRect();
            if (!rect.width) return;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            updateSlider(((clientX - rect.left) / rect.width) * 100);
        };
        this.baContainer.addEventListener("pointerdown", (e) => { dragging = true; onPointer(e); });
        window.addEventListener("pointermove", (e) => { if (dragging) onPointer(e); });
        window.addEventListener("pointerup", () => { dragging = false; });
        window.addEventListener("resize", () => this._syncBeforeWidth());

        const onFilmInput = () => {
            const blurPx = (Number(this.blurRange.value) / 10).toFixed(1);
            this.blurVal.textContent = `+${blurPx} px`;
            this.grainVal.textContent = `+${this.grainRange.value}`;
            this._renderFilmCanvas({ exportFull: false });
        };
        this.blurRange.addEventListener("input", onFilmInput);
        this.grainRange.addEventListener("input", onFilmInput);
        this.resetFilmBtn.addEventListener("click", () => {
            this.blurRange.value = "0";
            this.grainRange.value = "0";
            onFilmInput();
        });
        this.exportFilmBtn.addEventListener("click", () => {
            this._renderFilmCanvas({ exportFull: true });
        });
    }

    _syncBeforeWidth() {
        const w = this.baContainer.clientWidth;
        if (w > 0) this.baBeforeImg.style.width = `${w}px`;
    }

    selectScene(sceneId) {
        this.activeScene = SCENES.find((s) => s.id === sceneId) || SCENES[0];
        this.sceneSwitcher.querySelectorAll(".scene-card").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.sceneId === this.activeScene.id);
        });
        this._renderEditionTabs();
        this._renderZoomToolbar();
        this._renderRefCards();
        this.selectEdition(this.activeScene.editions[0].id);
    }

    _renderEditionTabs() {
        this.editionTabs.innerHTML = "";
        for (const ed of this.activeScene.editions) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "edition-tab";
            btn.dataset.editionId = ed.id;
            btn.textContent = ed.tabLabel;
            btn.addEventListener("click", () => this.selectEdition(ed.id));
            this.editionTabs.appendChild(btn);
        }
    }

    _renderZoomToolbar() {
        this.zoomToolbar.innerHTML = "";
        this.activeScene.zooms.forEach((z, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "zoom-chip" + (idx === 0 ? " is-active" : "");
            btn.textContent = z.label;
            btn.addEventListener("click", () => {
                this.mainImg.style.transformOrigin = z.origin;
                this.mainImg.style.transform = `scale(${z.scale})`;
                this.zoomToolbar.querySelectorAll(".zoom-chip").forEach((c) => c.classList.toggle("is-active", c === btn));
            });
            this.zoomToolbar.appendChild(btn);
        });
        this.mainImg.style.transformOrigin = "50% 50%";
        this.mainImg.style.transform = "scale(1)";
    }

    _renderRefCards() {
        this.refCardsBox.innerHTML = "";
        for (const r of this.activeScene.refs) {
            const fig = document.createElement("figure");
            fig.className = "ref-card";
            fig.innerHTML = `<img src="${r.file}" alt="${r.label}" /><figcaption>${r.label}</figcaption>`;
            this.refCardsBox.appendChild(fig);
        }
    }

    _renderQuickDownloadGrid() {
        this.quickDownloadGrid.innerHTML = "";
        for (const sc of SCENES) {
            for (const ed of sc.editions) {
                const a = document.createElement("a");
                a.className = "dl-item";
                a.href = ed.file;
                a.download = ed.downloadName;
                a.innerHTML = `
                    <div class="dl-meta">
                        <span class="dl-title">${ed.shortName}</span>
                        <span class="dl-sub">3840 × 2160 · 80年代初胶片 4K</span>
                    </div>
                    <span class="dl-pill">下载 4K</span>
                `;
                this.quickDownloadGrid.appendChild(a);
            }
        }
    }

    selectEdition(editionId) {
        const found = this.activeScene.editions.find((e) => e.id === editionId) || this.activeScene.editions[0];
        this.activeEdition = found;

        this.editionTabs.querySelectorAll(".edition-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.editionId === found.id);
        });

        this.mainImg.src = found.file;
        this.baAfterImg.src = found.file;
        this.baBeforeImg.src = found.beforeOverride || this.activeScene.beforeFile;

        this.downloadBtn.href = found.file;
        this.downloadBtn.download = found.downloadName;

        this.activeBadge.textContent = found.badge;
        this.activeTitle.textContent = found.title;
        this.activeDesc.textContent = found.desc;

        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => {
            this.loadedFilmImg = im;
            if (this.activeMode === "film") {
                this._renderFilmCanvas({ exportFull: false });
            }
        };
        im.src = found.file;

        requestAnimationFrame(() => this._syncBeforeWidth());
    }

    setMode(mode) {
        this.activeMode = mode;
        this.modeInspectBtn.classList.toggle("is-active", mode === "inspect");
        this.modeCompareBtn.classList.toggle("is-active", mode === "compare");
        this.modeFilmBtn.classList.toggle("is-active", mode === "film");

        this.inspectSection.classList.toggle("is-hidden", mode !== "inspect");
        this.compareSection.classList.toggle("is-hidden", mode !== "compare");
        this.filmSection.classList.toggle("is-hidden", mode !== "film");

        if (mode === "compare") {
            requestAnimationFrame(() => this._syncBeforeWidth());
        } else if (mode === "film") {
            this._renderFilmCanvas({ exportFull: false });
        }
    }

    _renderFilmCanvas({ exportFull = false } = {}) {
        const img = this.loadedFilmImg;
        if (!img || !img.naturalWidth) return;

        const extraBlur = Number(this.blurRange.value) / 10;
        const extraGrain = Number(this.grainRange.value);

        const canvas = exportFull ? document.createElement("canvas") : this.filmCanvas;
        const targetW = exportFull ? img.naturalWidth : Math.min(1080, img.naturalWidth);
        const scale = targetW / img.naturalWidth;
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);

        const ctx = canvas.getContext("2d");
        ctx.filter = extraBlur > 0 ? `blur(${(extraBlur * (exportFull ? 1.5 : 1)).toFixed(2)}px)` : "none";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = "none";

        if (extraGrain > 0) {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgData.data;
            const amp = extraGrain * 1.45;
            for (let i = 0; i < data.length; i += 4) {
                const n = (Math.random() + Math.random() - 1) * amp;
                data[i] = Math.max(0, Math.min(255, data[i] + n));
                data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
                data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
            }
            ctx.putImageData(imgData, 0, 0);
        }

        if (exportFull) {
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = this.activeEdition.downloadName.replace(/\.jpg$/i, "_自定义胶片颗粒导出版.jpg");
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 2500);
            }, "image/jpeg", 0.94);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__JINMING_VINTAGE_PORTRAITS_APP__ = new VintagePortraitsApp();
});
