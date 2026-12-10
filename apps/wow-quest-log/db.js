/**
 * db.js - IndexedDB 本地大容量持久化引擎
 *
 * 支持：
 * 1. 存储英雄等级/经验/金币、可扩展多维专业技能（体魄、格局、专项技能、沟通、家庭 + 玩家自定义新维度）；
 * 2. 存储各类打卡文件（图片截图、PDF、Office 文档、代码/文本、音视频、压缩包等），并可在「打卡资料库」独立检索预览与下载；
 * 3. 支持按月（YYYY-MM）归档检索已完成任务历史，以及完整存档 JSON 导出与恢复。
 */
const DB_NAME = "wow_quest_craft_v2";
const DB_VERSION = 1;
const LS_STATE_BACKUP_KEY = "wow_quest_craft_state_v2";

export const NPCS = [
    {
        id: "commander",
        name: "大指挥官·洛萨",
        title: "要塞主线与工作委托官",
        roleTag: "核心工作 / 项目攻坚",
        avatar: "/apps/wow-quest-log/assets/npc-commander.webp",
        campX: 0.22,
        campY: 0.56,
        greetingIdle: "勇士，暴风城的荣耀源自现实中每一场硬仗。今日有何工作要务需要立下军令状？",
        greetingTurnIn: "干得漂亮！呈上你的完工打卡文件或截图凭证，亲自核算此战应得的金币、经验与专业能力成长吧！"
    },
    {
        id: "loremaster",
        name: "博学者·艾莉娅",
        title: "奥术进修与生活成长导师",
        roleTag: "体魄进修 / 沟通家庭 / 日常",
        avatar: "/apps/wow-quest-log/assets/npc-loremaster.webp",
        campX: 0.50,
        campY: 0.44,
        greetingIdle: "现实中的每一次阅读、锻炼与陪伴，都会化作角色永恒的属性。把你的计划写成卷轴吧。",
        greetingTurnIn: "我已感受到你与角色的同步蜕变！上传你的打卡记录文件，核算今日的金币与各维度技能点数吧。"
    },
    {
        id: "quartermaster",
        name: "皇家军需官·铜须",
        title: "战功宝库与现实礼物兑换商",
        roleTag: "金币结算 / 现实礼物兑换",
        avatar: "/apps/wow-quest-log/assets/npc-quartermaster.webp",
        campX: 0.78,
        campY: 0.58,
        greetingIdle: "哈哈！拼搏赚来的金灿灿金币，就该换成现实里实实在在的好礼犒劳自己！"
    }
];

export function getDefaultDimensions() {
    return [
        { id: "physique", name: "体魄", icon: "💪", color: "#ef4444", points: 0, desc: "运动健身、精力管理、作息健康" },
        { id: "vision", name: "格局", icon: "🔭", color: "#c084fc", points: 0, desc: "战略视野、深度阅读、商业认知" },
        { id: "specialty", name: "专项技能", icon: "⚔️", color: "#38bdf8", points: 0, desc: "核心工作专业力、技术攻坚、高质产出" },
        { id: "communication", name: "沟通", icon: "🤝", color: "#f59e0b", points: 0, desc: "团队协作、表达谈判、影响力与连接" },
        { id: "family", name: "家庭", icon: "🏡", color: "#10b981", points: 0, desc: "家人陪伴、生活品质、温暖责任" }
    ];
}

export function createDefaultState() {
    const now = Date.now();
    return {
        hero: {
            name: "艾泽拉斯执行官",
            level: 1,
            xp: 0,
            points: 0, // 金币 / 战功点数（用于兑换现实礼物）
            totalEarnedPoints: 0,
            completedCount: 0
        },
        dimensions: getDefaultDimensions(),
        quests: [
            {
                id: "q_seed_1",
                title: "完成今日核心工作产出并向指挥官交任务",
                description: "把现实中的工作事项变成任务，完成后前往大指挥官处上传打卡截图或任意成果文档，自主核算金币、经验与技能维度加点，体验金光一闪的升级快感！",
                rarity: "epic",
                isDaily: false,
                npcId: "commander",
                basePoints: 100,
                baseXp: 120,
                skillPlan: { specialty: 5, vision: 2 },
                objectives: [
                    { id: "obj_1", text: "推进并完成现实中的核心工作交付物", done: true },
                    { id: "obj_2", text: "准备好完工截图或任意打卡文件前往 NPC 提交", done: true }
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
                title: "日常身心修炼：运动锻炼或深度阅读 30 分钟",
                description: "坚持日常运动或阅读，向博学者·艾莉娅打卡，同步提升角色的「体魄」与「格局」熟练度。",
                rarity: "rare",
                isDaily: true,
                npcId: "loremaster",
                basePoints: 50,
                baseXp: 80,
                skillPlan: { physique: 4, vision: 2 },
                objectives: [
                    { id: "obj_2a", text: "完成 30 分钟运动或阅读并留存打卡记录", done: false }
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
                title: "精品咖啡 / 下午茶犒劳",
                description: "完成任务后给自己点一杯喜欢的精品咖啡或饮品。",
                icon: "☕",
                rarity: "rare",
                cost: 60,
                stock: -1
            },
            {
                id: "rw_2",
                title: "无负罪感游戏 / 追剧放空 2 小时",
                description: "心安理得享受两小时自由娱乐放松时光。",
                icon: "🎮",
                rarity: "epic",
                cost: 160,
                stock: -1
            },
            {
                id: "rw_3",
                title: "周末丰盛大餐一顿",
                description: "和家人朋友去吃一顿大餐庆祝阶段性战果。",
                icon: "🍖",
                rarity: "epic",
                cost: 360,
                stock: -1
            },
            {
                id: "rw_4",
                title: "心愿数码装备 / 现实大奖基金",
                description: "兑换现实中心仪已久的外设、装备或礼物。",
                icon: "👑",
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
    if (!Array.isArray(state.dimensions) || state.dimensions.length === 0) {
        state.dimensions = getDefaultDimensions();
    }
    if (!Array.isArray(state.quests)) state.quests = [];
    if (!Array.isArray(state.rewards)) state.rewards = [];
    if (!Array.isArray(state.redemptions)) state.redemptions = [];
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
    if (m.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext)) {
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

    if (category === "image" && mime !== "image/svg+xml" && mime !== "image/gif") {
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

export async function exportFullBackupJson(state) {
    const proofs = await getAllProofFiles();
    return JSON.stringify({
        schema: "j-studio-wow-quest-v2",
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
