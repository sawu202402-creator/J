/**
 * db.js - 《森友晴空小屋 · 森活委托录》IndexedDB 持久化引擎（100% AI 精绘动森 3D 素材 + 屋内外双场景三 NPC）
 */
const DB_NAME = "wow_quest_craft_v2";
const DB_VERSION = 1;
const LS_STATE_BACKUP_KEY = "wow_quest_craft_state_v2";

export const ASSET_ICONS = {
    yardBg: "/apps/wow-quest-log/assets/yard-bg.webp",
    cabinBg: "/apps/wow-quest-log/assets/cabin-bg.webp",
    goldCoin: "/apps/wow-quest-log/assets/icon-gold-coin.webp",
    questScroll: "/apps/wow-quest-log/assets/icon-quest-scroll.webp",
    talentBg: "/apps/wow-quest-log/assets/talent-bg.webp",
    markerTurnIn: "/apps/wow-quest-log/assets/marker-turnin.png",
    markerExcl: "/apps/wow-quest-log/assets/marker-excl.png",
    skills: {
        physique: "/apps/wow-quest-log/assets/skill-physique.webp",
        vision: "/apps/wow-quest-log/assets/skill-vision.webp",
        specialty: "/apps/wow-quest-log/assets/skill-specialty.webp",
        communication: "/apps/wow-quest-log/assets/skill-comm.webp",
        family: "/apps/wow-quest-log/assets/skill-family.webp",
        custom: "/apps/wow-quest-log/assets/skill-custom.webp"
    },
    rewards: {
        rw_1: "/apps/wow-quest-log/assets/icon-reward-coffee.webp",
        rw_2: "/apps/wow-quest-log/assets/icon-reward-game.webp",
        rw_3: "/apps/wow-quest-log/assets/icon-reward-feast.webp",
        rw_4: "/apps/wow-quest-log/assets/icon-reward-crown.webp",
        default: "/apps/wow-quest-log/assets/icon-reward-crown.webp"
    }
};

export const PRESET_GALLERY_ICONS = [
    { label: "气球心愿礼盒", url: "/apps/wow-quest-log/assets/icon-reward-crown.webp" },
    { label: "手冲拿铁咖啡", url: "/apps/wow-quest-log/assets/icon-reward-coffee.webp" },
    { label: "掌机休闲时光", url: "/apps/wow-quest-log/assets/icon-reward-game.webp" },
    { label: "野餐丰盛大餐", url: "/apps/wow-quest-log/assets/icon-reward-feast.webp" },
    { label: "星星铃钱袋", url: "/apps/wow-quest-log/assets/icon-gold-coin.webp" },
    { label: "元气运动(体魄)", url: "/apps/wow-quest-log/assets/skill-physique.webp" },
    { label: "星空望远(格局)", url: "/apps/wow-quest-log/assets/skill-vision.webp" },
    { label: "匠心工具(专精)", url: "/apps/wow-quest-log/assets/skill-specialty.webp" },
    { label: "暖心信箱(沟通)", url: "/apps/wow-quest-log/assets/skill-comm.webp" },
    { label: "向日葵屋(家庭)", url: "/apps/wow-quest-log/assets/skill-family.webp" },
    { label: "许愿星碎片", url: "/apps/wow-quest-log/assets/skill-custom.webp" },
    { label: "绿叶委托手账", url: "/apps/wow-quest-log/assets/icon-quest-scroll.webp" }
];

export const NPCS = [
    {
        id: "commander",
        scene: "cabin",
        locationBadge: "温馨小屋·屋内",
        name: "猫头鹰管家·博达",
        title: "屋内主线与工作总管",
        roleTag: "主线任务 / 核心工作",
        avatar: "/apps/wow-quest-log/assets/npc-indoor.webp",
        posX: 0.49,
        posY: 0.41,
        greetingIdle: "咕咕～欢迎回到温暖的小木屋书房！今天现实里有哪些主线工作要记在委托手账上？",
        greetingTurnIn: "辛苦啦！快在书桌前坐下，上传你的工作成果截图或文件打卡，亲自核算这次收获的铃钱点数、经验与个人属性成长吧！"
    },
    {
        id: "loremaster",
        scene: "yard",
        locationBadge: "花溪小院·院内",
        name: "柴犬伙伴·麦麦",
        title: "小院运动与生活伙伴",
        roleTag: "运动健身 / 日常进修 / 生活",
        avatar: "/apps/wow-quest-log/assets/npc-yard.webp",
        posX: 0.46,
        posY: 0.60,
        greetingIdle: "汪！今天小院的阳光和小溪太舒服啦！要不要制定一个运动锻炼、阅读或陪伴家人的小目标？",
        greetingTurnIn: "太棒啦！活力满满地完成了小院委托！快上传你的打卡记录，给自己核算应得的铃钱与体魄成长点数吧！"
    },
    {
        id: "quartermaster",
        scene: "yard",
        locationBadge: "小院大树·树屋上",
        name: "小松鼠礼官·果果",
        title: "大树上的现实礼物兑换官",
        roleTag: "查看现实礼物 / 铃钱点数兑换",
        avatar: "/apps/wow-quest-log/assets/npc-tree.webp",
        posX: 0.82,
        posY: 0.29,
        greetingIdle: "吱吱～我在大树顶上帮你保管着所有现实心愿好礼呢！快用努力赚来的铃钱点数兑换礼物犒劳自己吧！"
    }
];

export function getDefaultDimensions() {
    return [
        { id: "physique", name: "体魄", iconUrl: ASSET_ICONS.skills.physique, color: "#eb6b40", points: 0, desc: "运动健身、精力管理、作息健康" },
        { id: "vision", name: "格局", iconUrl: ASSET_ICONS.skills.vision, color: "#7c5dfa", points: 0, desc: "战略视野、深度阅读、跨界认知" },
        { id: "specialty", name: "专项技能", iconUrl: ASSET_ICONS.skills.specialty, color: "#2b90d9", points: 0, desc: "核心工作专业力、技术攻坚、高质产出" },
        { id: "communication", name: "沟通", iconUrl: ASSET_ICONS.skills.communication, color: "#e89b25", points: 0, desc: "团队协作、表达汇报、温暖连接" },
        { id: "family", name: "家庭", iconUrl: ASSET_ICONS.skills.family, color: "#3ca370", points: 0, desc: "家人陪伴、生活品质、温馨责任" }
    ];
}

export function createDefaultState() {
    const now = Date.now();
    return {
        hero: {
            name: "银渐层·喵主理人",
            level: 1,
            xp: 0,
            points: 0,
            totalEarnedPoints: 0,
            completedCount: 0
        },
        dimensions: getDefaultDimensions(),
        quests: [
            {
                id: "q_seed_1",
                title: "推进今日核心主线工作并进屋找博达打卡",
                description: "将现实中手头最重要的主线工作完成后，推门进入温馨小屋找猫头鹰管家·博达，上传任意格式成果文件或截图打卡，自主核算铃钱、经验与专项技能属性！",
                rarity: "epic",
                isDaily: false,
                npcId: "commander",
                basePoints: 100,
                baseXp: 120,
                skillPlan: { specialty: 5, vision: 2 },
                objectives: [
                    { id: "obj_1", text: "完成今日核心工作交付事项", done: true },
                    { id: "obj_2", text: "带上完工截图或文档进入屋内找博达交任务", done: true }
                ],
                status: "active",
                createdAt: now - 3600_000,
                completedAt: 0,
                completedMonth: "",
                settledPoints: 0,
                settledXp: 0,
                settledSkills: {},
                settleNote: "",
                proofIds: []
            },
            {
                id: "q_seed_2",
                title: "小院活力日常：户外运动锻炼或阅读 30 分钟",
                description: "完成运动或日常充电后，在花溪小院里找柴犬伙伴·麦麦提交打卡，同步提升个人属性面板中的「体魄」！",
                rarity: "rare",
                isDaily: true,
                npcId: "loremaster",
                basePoints: 50,
                baseXp: 80,
                skillPlan: { physique: 4, family: 2 },
                objectives: [
                    { id: "obj_2a", text: "完成 30 分钟运动锻炼或阅读打卡", done: false }
                ],
                status: "active",
                createdAt: now - 1800_000,
                completedAt: 0,
                completedMonth: "",
                settledPoints: 0,
                settledXp: 0,
                settledSkills: {},
                settleNote: "",
                proofIds: []
            }
        ],
        rewards: [
            {
                id: "rw_1",
                title: "精品手冲咖啡 / 下午茶点心",
                description: "完成工作后给自己点一杯香醇拿铁或美味小甜点。",
                iconUrl: ASSET_ICONS.rewards.rw_1,
                rarity: "rare",
                cost: 60,
                stock: -1
            },
            {
                id: "rw_2",
                title: "悠闲游戏 / 追剧放松 2 小时",
                description: "在舒适的午后或夜晚享受两小时纯粹快乐时光。",
                iconUrl: ASSET_ICONS.rewards.rw_2,
                rarity: "epic",
                cost: 160,
                stock: -1
            },
            {
                id: "rw_3",
                title: "周末美味大餐犒劳",
                description: "去吃一顿心心念念的料理大餐庆祝阶段收获。",
                iconUrl: ASSET_ICONS.rewards.rw_3,
                rarity: "epic",
                cost: 360,
                stock: -1
            },
            {
                id: "rw_4",
                title: "心愿数码好物 / 现实大礼盒基金",
                description: "找大树上的小松鼠果果兑换心仪已久的现实大礼物！",
                iconUrl: ASSET_ICONS.rewards.rw_4,
                rarity: "legendary",
                cost: 1000,
                stock: 1
            }
        ],
        redemptions: []
    };
}

function normalizeLoadedState(state) {
    if (!state || typeof state !== "object") return createDefaultState();
    if (state.hero && (state.hero.name === "艾泽拉斯执行官" || state.hero.name === "晴空小院主理人")) {
        state.hero.name = "银渐层·喵主理人";
    }
    if (!Array.isArray(state.dimensions) || state.dimensions.length === 0) {
        state.dimensions = getDefaultDimensions();
    } else {
        for (const d of state.dimensions) {
            if (!d.iconUrl || (!String(d.iconUrl).startsWith("/apps/") && !String(d.iconUrl).startsWith("data:image/"))) {
                d.iconUrl = ASSET_ICONS.skills[d.id] || ASSET_ICONS.skills.custom;
            }
        }
    }
    if (!Array.isArray(state.quests)) state.quests = [];
    if (!Array.isArray(state.rewards)) {
        state.rewards = [];
    } else {
        for (const r of state.rewards) {
            if (!r.iconUrl || (!String(r.iconUrl).startsWith("/apps/") && !String(r.iconUrl).startsWith("data:image/"))) {
                r.iconUrl = ASSET_ICONS.rewards[r.id] || ASSET_ICONS.rewards.default;
            }
        }
    }
    if (!Array.isArray(state.redemptions)) {
        state.redemptions = [];
    } else {
        for (const red of state.redemptions) {
            if (!red.iconUrl) {
                red.iconUrl = ASSET_ICONS.rewards[red.rewardId] || ASSET_ICONS.rewards.default;
            }
        }
    }
    return state;
}

function openIdb() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error("indexeddb_unavailable"));
            return;
        }
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("app_state")) {
                db.createObjectStore("app_state");
            }
            if (!db.objectStoreNames.contains("proof_files")) {
                db.createObjectStore("proof_files");
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error("idb_open_failed"));
    });
}

export async function loadGameState() {
    try {
        const db = await openIdb();
        const state = await new Promise((resolve, reject) => {
            const tx = db.transaction("app_state", "readonly");
            const req = tx.objectStore("app_state").get("main");
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (state && typeof state === "object" && state.hero) {
            return normalizeLoadedState(state);
        }
    } catch (_) {}

    try {
        const raw = localStorage.getItem(LS_STATE_BACKUP_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.hero) return normalizeLoadedState(parsed);
        }
    } catch (_) {}

    const initial = createDefaultState();
    await saveGameState(initial);
    return initial;
}

export async function saveGameState(state) {
    try {
        localStorage.setItem(LS_STATE_BACKUP_KEY, JSON.stringify(state));
    } catch (_) {}

    try {
        const db = await openIdb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction("app_state", "readwrite");
            tx.objectStore("app_state").put(state, "main");
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

export function classifyFileCategory(mime = "", fileName = "") {
    const m = String(mime || "").toLowerCase();
    const ext = (String(fileName).split(".").pop() || "").toLowerCase();
    if (m.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "bmp"].includes(ext)) {
        return "image";
    }
    if (m.startsWith("video/") || m.startsWith("audio/") || ["mp4", "mov", "webm", "mp3", "wav", "m4a", "ogg"].includes(ext)) {
        return "media";
    }
    if (
        m.includes("pdf") ||
        m.includes("word") ||
        m.includes("officedocument") ||
        m.includes("excel") ||
        m.includes("powerpoint") ||
        ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(ext)
    ) {
        return "document";
    }
    if (
        m.startsWith("text/") ||
        m.includes("json") ||
        ["txt", "md", "csv", "json", "js", "py", "ts", "html", "css", "sql", "yaml", "yml", "log"].includes(ext)
    ) {
        return "text";
    }
    return "other";
}

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("read_file_failed"));
        reader.onload = () => resolve(String(reader.result || ""));
        reader.readAsDataURL(file);
    });
}

function readFileAsTextPreview(file, maxChars = 8000) {
    return new Promise((resolve) => {
        const slice = file.slice(0, 65536);
        const reader = new FileReader();
        reader.onerror = () => resolve("");
        reader.onload = () => resolve(String(reader.result || "").slice(0, maxChars));
        reader.readAsText(slice, "utf-8");
    });
}

export async function prepareProofFileForStaging(file) {
    const category = classifyFileCategory(file.type, file.name);
    const mime = file.type || "application/octet-stream";

    if (category === "image" && mime !== "image/gif") {
        const rawUrl = await readFileAsDataUrl(file);
        const compressed = await new Promise((resolve) => {
            const img = new Image();
            img.onerror = () => resolve(rawUrl);
            img.onload = () => {
                const maxEdge = 1440;
                let w = img.naturalWidth || 800;
                let h = img.naturalHeight || 600;
                if (w > maxEdge || h > maxEdge) {
                    const ratio = Math.min(maxEdge / w, maxEdge / h);
                    w = Math.max(1, Math.round(w * ratio));
                    h = Math.max(1, Math.round(h * ratio));
                }
                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                canvas.getContext("2d").drawImage(img, 0, 0, w, h);
                let out = canvas.toDataURL("image/webp", 0.85);
                if (!out.startsWith("data:image/webp")) {
                    out = canvas.toDataURL("image/jpeg", 0.85);
                }
                resolve(out);
            };
            img.src = rawUrl;
        });
        return {
            name: file.name || "打卡截图.webp",
            mime: compressed.startsWith("data:image/webp") ? "image/webp" : mime,
            category: "image",
            size: file.size || 0,
            dataUrl: compressed,
            textPreview: ""
        };
    }

    const dataUrl = await readFileAsDataUrl(file);
    const textPreview = category === "text" ? await readFileAsTextPreview(file) : "";
    return {
        name: file.name || "打卡文件",
        mime,
        category,
        size: file.size || 0,
        dataUrl,
        textPreview
    };
}

export async function saveProofFileRecord(meta) {
    const id = `prf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const record = {
        id,
        name: meta.name || "打卡文件",
        mime: meta.mime || "application/octet-stream",
        category: meta.category || classifyFileCategory(meta.mime, meta.name),
        size: Number(meta.size) || 0,
        dataUrl: meta.dataUrl || "",
        textPreview: meta.textPreview || "",
        questId: meta.questId || "",
        questTitle: meta.questTitle || "",
        npcId: meta.npcId || "",
        monthKey: meta.monthKey || new Date().toISOString().slice(0, 7),
        createdAt: Date.now()
    };
    try {
        const db = await openIdb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction("proof_files", "readwrite");
            tx.objectStore("proof_files").put(record, id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {
        try {
            sessionStorage.setItem(`proof_${id}`, JSON.stringify(record));
        } catch (_) {}
    }
    return record;
}

export async function getProofFilesByIds(proofIds = []) {
    if (!Array.isArray(proofIds) || proofIds.length === 0) return [];
    const results = [];
    try {
        const db = await openIdb();
        for (const pid of proofIds) {
            const rec = await new Promise((resolve) => {
                const tx = db.transaction("proof_files", "readonly");
                const req = tx.objectStore("proof_files").get(pid);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            });
            if (rec) results.push(rec);
        }
        db.close();
    } catch (_) {
        for (const pid of proofIds) {
            try {
                const raw = sessionStorage.getItem(`proof_${pid}`);
                if (raw) results.push(JSON.parse(raw));
            } catch (_) {}
        }
    }
    return results;
}

export async function getAllProofFiles() {
    try {
        const db = await openIdb();
        const all = await new Promise((resolve) => {
            const tx = db.transaction("proof_files", "readonly");
            const req = tx.objectStore("proof_files").getAll();
            req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
            req.onerror = () => resolve([]);
        });
        db.close();
        return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch (_) {
        return [];
    }
}

export async function generateCustomWowIconDataUrl(subjectText) {
    let code = "";
    try {
        code = localStorage.getItem("j_studio_access_code") || "";
    } catch (_) {}

    const prompt = `Cute cozy 3D miniature clay toy diorama game icon of ${subjectText}, tilt-shift soft felt and wood textures, warm sunny pastel background, centered close-up studio lighting, plain clean edges`;
    const resp = await fetch("/api/mailbox/generate-image", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(code ? { "X-Access-Code": code } : {})
        },
        body: JSON.stringify({ prompt, width: 512, height: 512, steps: 4 })
    });
    const data = await resp.json();
    if (!resp.ok || !data?.ok || !data?.imageBase64) {
        throw new Error(data?.error || "AI 生图暂时繁忙");
    }
    const rawDataUrl = `data:${data.mime || "image/jpeg"};base64,${data.imageBase64}`;
    return new Promise((resolve) => {
        const img = new Image();
        img.onerror = () => resolve(rawDataUrl);
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 256;
            canvas.height = 256;
            canvas.getContext("2d").drawImage(img, 0, 0, 256, 256);
            let out = canvas.toDataURL("image/webp", 0.86);
            if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", 0.86);
            resolve(out);
        };
        img.src = rawDataUrl;
    });
}

export async function exportFullBackupJson(state) {
    const proofs = await getAllProofFiles();
    return JSON.stringify({
        schema: "j-studio-cozy-forest-v1",
        exportedAt: new Date().toISOString(),
        state,
        proofs
    }, null, 2);
}

export async function importFullBackupJson(rawJson) {
    const parsed = JSON.parse(rawJson);
    if (!parsed || !parsed.state || !parsed.state.hero) {
        throw new Error("无效的存档文件格式");
    }
    if (Array.isArray(parsed.proofs) && parsed.proofs.length > 0) {
        const db = await openIdb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction("proof_files", "readwrite");
            const store = tx.objectStore("proof_files");
            for (const p of parsed.proofs) {
                if (p && p.id && p.dataUrl) store.put(p, p.id);
            }
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    }
    const normalized = normalizeLoadedState(parsed.state);
    await saveGameState(normalized);
    return normalized;
}
