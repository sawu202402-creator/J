/**
 * db.js - 《艾泽拉斯 · 闪金镇委托录》IndexedDB 持久化引擎（魔兽世界 3D 闪金镇狮王之傲旅馆 + 3D 精灵男主角与双场景三 NPC）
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
    { label: "雄狮皇家宝箱", url: "/apps/wow-quest-log/assets/icon-reward-crown.webp" },
    { label: "矮人金樽麦酒", url: "/apps/wow-quest-log/assets/icon-reward-coffee.webp" },
    { label: "奥术秘晶鲁特琴", url: "/apps/wow-quest-log/assets/icon-reward-game.webp" },
    { label: "狮王旅馆盛宴", url: "/apps/wow-quest-log/assets/icon-reward-feast.webp" },
    { label: "暴风城金币袋", url: "/apps/wow-quest-log/assets/icon-gold-coin.webp" },
    { label: "雄狮战盾(体魄)", url: "/apps/wow-quest-log/assets/skill-physique.webp" },
    { label: "星界奥术(格局)", url: "/apps/wow-quest-log/assets/skill-vision.webp" },
    { label: "神匠战锤(专精)", url: "/apps/wow-quest-log/assets/skill-specialty.webp" },
    { label: "皇家号角(沟通)", url: "/apps/wow-quest-log/assets/skill-comm.webp" },
    { label: "旅店炉石(家庭)", url: "/apps/wow-quest-log/assets/skill-family.webp" },
    { label: "奥术能量秘晶", url: "/apps/wow-quest-log/assets/skill-custom.webp" },
    { label: "皇家火漆卷轴", url: "/apps/wow-quest-log/assets/icon-quest-scroll.webp" }
];

export const NPCS = [
    {
        id: "commander",
        scene: "cabin",
        locationBadge: "狮王之傲旅馆·大厅",
        name: "治安官·杜汉",
        title: "闪金镇旅馆主线与工作统帅",
        roleTag: "主线任务 / 核心工作",
        avatar: "/apps/wow-quest-log/assets/npc-indoor.webp",
        posX: 0.49,
        posY: 0.41,
        greetingIdle: "愿圣光护佑你，奎尔萨拉斯的精灵勇士！狮王之傲旅馆的炉火正旺，今日有哪些现实主线战役要立下军令状？",
        greetingTurnIn: "干得漂亮，勇士！快在作战长桌前呈上你的完工战报截图或任意格式档案，亲自核算本次斩获的战功金币、经验与属性成长吧！"
    },
    {
        id: "loremaster",
        scene: "yard",
        locationBadge: "闪金镇·旅馆庭院",
        name: "精灵游侠导师·塞林",
        title: "艾尔文林地运动与进修导师",
        roleTag: "运动训练 / 日常进修 / 生活",
        avatar: "/apps/wow-quest-log/assets/npc-yard.webp",
        posX: 0.46,
        posY: 0.60,
        greetingIdle: "辛多雷的荣耀与你同在！闪金镇外的艾尔文林地阳光正好，要开启一项今日的体魄锻炼或日常进修试炼吗？",
        greetingTurnIn: "身手愈发矫健了！快上传你的训练或日常打卡凭证，为自己的角色与现实体魄同步加点吧！"
    },
    {
        id: "quartermaster",
        scene: "yard",
        locationBadge: "艾尔文古树·军需哨塔",
        name: "皇家军需官·铜须",
        title: "古树哨塔上的现实战利品军需官",
        roleTag: "查看现实礼物 / 战功金币兑换",
        avatar: "/apps/wow-quest-log/assets/npc-tree.webp",
        posX: 0.82,
        posY: 0.29,
        greetingIdle: "哈哈哈！精灵兄弟，老铜须在这古树哨塔顶上替你守着满箱现实战利品呢！快用你挣来的战功金币兑换好礼犒劳自己吧！"
    }
];

export function getDefaultDimensions() {
    return [
        { id: "physique", name: "体魄", iconUrl: ASSET_ICONS.skills.physique, color: "#ef4444", points: 0, desc: "运动健身、耐力体能、作息精力" },
        { id: "vision", name: "格局", iconUrl: ASSET_ICONS.skills.vision, color: "#a855f7", points: 0, desc: "战略视野、深度阅读、跨界认知" },
        { id: "specialty", name: "专项技能", iconUrl: ASSET_ICONS.skills.specialty, color: "#38bdf8", points: 0, desc: "核心工作专业力、技术攻坚、高质产出" },
        { id: "communication", name: "沟通", iconUrl: ASSET_ICONS.skills.communication, color: "#f59e0b", points: 0, desc: "团队统御、表达汇报、同盟协作" },
        { id: "family", name: "家庭", iconUrl: ASSET_ICONS.skills.family, color: "#10b981", points: 0, desc: "炉石港湾、家人陪伴、生活品质" }
    ];
}

export function createDefaultState() {
    const now = Date.now();
    return {
        hero: {
            name: "奎尔萨拉斯精灵领主",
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
                title: "推进今日核心主线工作并进狮王之傲旅馆交差",
                description: "完成现实中最重要的主线工作后，推门进入闪金镇【狮王之傲旅馆】大厅向治安官·杜汉提交任意格式成果文件或截图，自主核算战功金币、经验与专项技能属性！",
                rarity: "epic",
                isDaily: false,
                npcId: "commander",
                basePoints: 100,
                baseXp: 120,
                skillPlan: { specialty: 5, vision: 2 },
                objectives: [
                    { id: "obj_1", text: "完成今日核心主线工作产出", done: true },
                    { id: "obj_2", text: "带上成果截图或文档进入旅馆向治安官·杜汉交任务", done: true }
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
                title: "艾尔文游侠试炼：运动锻炼或专注进修 30 分钟",
                description: "完成现实运动或学习后，在闪金镇旅馆外庭院找精灵游侠导师·塞林提交打卡，永久提升你的角色属性面板！",
                rarity: "rare",
                isDaily: true,
                npcId: "loremaster",
                basePoints: 60,
                baseXp: 80,
                skillPlan: { physique: 4, family: 2 },
                objectives: [
                    { id: "obj_2a", text: "完成 30 分钟运动锻炼或深度阅读打卡", done: false }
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
                title: "狮王之傲特调咖啡 / 下午茶犒劳",
                description: "完成战役后在现实中点一杯精品饮品或美味点心。",
                iconUrl: ASSET_ICONS.rewards.rw_1,
                rarity: "rare",
                cost: 60,
                stock: -1
            },
            {
                id: "rw_2",
                title: "畅玩游戏 / 影音娱乐放松 2 小时",
                description: "卸下战甲享受两小时无拘无束的娱乐时光。",
                iconUrl: ASSET_ICONS.rewards.rw_2,
                rarity: "epic",
                cost: 160,
                stock: -1
            },
            {
                id: "rw_3",
                title: "暴风城皇家盛宴（周末美味大餐）",
                description: "在现实中享用一顿丰盛美食庆祝阶段凯旋。",
                iconUrl: ASSET_ICONS.rewards.rw_3,
                rarity: "epic",
                cost: 360,
                stock: -1
            },
            {
                id: "rw_4",
                title: "传说级心愿装备 / 现实数码大礼基金",
                description: "登上古树哨塔找皇家军需官·铜须兑换心仪已久的现实大礼！",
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
    if (state.hero && ["艾泽拉斯执行官", "晴空小院主理人", "银渐层·喵主理人"].includes(state.hero.name)) {
        state.hero.name = "奎尔萨拉斯精灵领主";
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

    const prompt = `Epic medieval high-fantasy RPG painterly 3D icon of ${subjectText}, ornate burnished gold and dark obsidian lighting, centered close-up game icon, plain clean edges`;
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
