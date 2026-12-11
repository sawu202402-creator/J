/**
 * db.js - 《云端开悟》IndexedDB 持久化引擎（双主角：暗夜精灵法师 + 云端导师 · 3D 闪金镇与桥南家园）
 */
const DB_NAME = "wow_quest_craft_v2";
const DB_VERSION = 1;
const LS_STATE_BACKUP_KEY = "wow_quest_craft_state_v2";

export const ASSET_ICONS = {
    heroAvatar: "/apps/wow-quest-log/assets/hero-avatar.webp",
    mentorAvatar: "/apps/wow-quest-log/assets/mentor-avatar.webp",
    yardBg: "/apps/wow-quest-log/assets/yard-bg.webp",
    cabinBg: "/apps/wow-quest-log/assets/cabin-bg.webp",
    goldCoin: "/apps/wow-quest-log/assets/icon-gold-coin.webp",
    questScroll: "/apps/wow-quest-log/assets/icon-quest-scroll.webp",
    talentBg: "/apps/wow-quest-log/assets/talent-bg.webp",
    chroniclerAvatar: "/apps/wow-quest-log/assets/npc-chronicler.webp",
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
        rw_tiger_mount: "/apps/wow-quest-log/assets/icon-reward-tiger.webp",
        rw_1: "/apps/wow-quest-log/assets/icon-reward-coffee.webp",
        rw_2: "/apps/wow-quest-log/assets/icon-reward-game.webp",
        rw_3: "/apps/wow-quest-log/assets/icon-reward-feast.webp",
        rw_4: "/apps/wow-quest-log/assets/icon-reward-crown.webp",
        default: "/apps/wow-quest-log/assets/icon-reward-crown.webp"
    }
};

export const PRESET_GALLERY_ICONS = [
    { label: "迅捷暗夜装甲战虎", url: "/apps/wow-quest-log/assets/icon-reward-tiger.webp" },
    { label: "雄狮皇家宝箱", url: "/apps/wow-quest-log/assets/icon-reward-crown.webp" },
    { label: "矮人金樽麦酒", url: "/apps/wow-quest-log/assets/icon-reward-coffee.webp" },
    { label: "奥术秘晶鲁特琴", url: "/apps/wow-quest-log/assets/icon-reward-game.webp" },
    { label: "狮王旅馆盛宴", url: "/apps/wow-quest-log/assets/icon-reward-feast.webp" },
    { label: "暴风城金袋", url: "/apps/wow-quest-log/assets/icon-gold-coin.webp" },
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
        indoorZone: "inn",
        locationBadge: "闪金镇东侧·狮王之傲旅馆",
        name: "瓦里安·乌瑞恩国王",
        guildTitle: "暴风城至高王",
        title: "暴风城至高王 · 主线与工作统帅",
        roleTag: "主线任务 / 核心工作",
        avatar: "/apps/wow-quest-log/assets/npc-indoor.webp",
        posX: 0.62,
        posY: 0.41,
        greetingIdle: "为了联盟，奥术大法师！狮王之傲旅馆的炉火正旺，今日有哪些主线委托要检阅？",
        greetingTurnIn: "干得漂亮，大法师！点击具体委托进入「完成任务」即可立即领赏凯旋！"
    },
    {
        id: "innkeeper",
        scene: "cabin",
        indoorZone: "inn",
        locationBadge: "闪金镇东侧·狮王之傲旅馆",
        name: "旅店老板·法雷",
        guildTitle: "狮王之傲旅店老板",
        title: "狮王之傲旅馆主人 · 休憩与炉石日常委托",
        roleTag: "生活起居 / 阅读休整",
        avatar: "/apps/wow-quest-log/assets/npc-chronicler.webp",
        posX: 0.68,
        posY: 0.43,
        greetingIdle: "欢迎回到狮王之傲旅馆！壁炉火正暖，要在这里查看导师交托给老法雷的委托吗？",
        greetingTurnIn: "哈哈，辛苦啦！快来看看你在旅馆登记的委托并领赏吧！"
    },
    {
        id: "loremaster",
        scene: "yard",
        locationBadge: "闪金镇·中心十字路口",
        name: "治安官·杜汉",
        guildTitle: "闪金镇治安官",
        title: "闪金镇治安官 · 日常与巡逻委托",
        roleTag: "日常委托 / 运动训练 / 生活",
        avatar: "/apps/wow-quest-log/assets/npc-yard.webp",
        posX: 0.46,
        posY: 0.56,
        greetingIdle: "愿圣光护佑你，大法师！我是闪金镇治安官杜汉，今天要查看或交付哪项巡逻试炼？",
        greetingTurnIn: "干得漂亮，盟友！立约卷轴的奖赏与属性已只读锁定，点击任务即可立即完成领赏！"
    },
    {
        id: "guard",
        scene: "yard",
        locationBadge: "闪金镇·中心十字路口",
        name: "暴风城卫兵",
        guildTitle: "闪金镇卫戍部队",
        title: "暴风城卫戍士兵 · 体能与纪律训练委托",
        roleTag: "体能锻炼 / 每日自律",
        avatar: "/apps/wow-quest-log/assets/npc-yard.webp",
        posX: 0.42,
        posY: 0.54,
        greetingIdle: "向你致敬，大法师！暴风城卫戍部队时刻守卫闪金镇路口，要检阅导师派发到我这里的训练委托吗？",
        greetingTurnIn: "报告大法师，你出色的行动力令人敬佩！请点击委托完成领赏！"
    },
    {
        id: "quartermaster",
        scene: "yard",
        locationBadge: "闪金镇西北·铁匠铺",
        name: "铁匠阿古斯 · 军需官",
        guildTitle: "铁匠与战利品军需官",
        title: "闪金镇铁匠铺军需官 · 战虎坐骑与礼物兑换",
        roleTag: "虚拟战虎坐骑 / 礼物兑换（金）",
        avatar: "/apps/wow-quest-log/assets/npc-tree.webp",
        posX: 0.34,
        posY: 0.44,
        greetingIdle: "哈哈哈！闪金镇铁匠铺的炉火永不熄灭！这里既有导师派发的锻造攻坚委托，也备好了 1000 金的【迅捷暗夜装甲战虎】与心愿好礼！",
        greetingTurnIn: "好手艺！铁砧都为你震响——快点击委托完成交付，或者顺便兑件好礼！"
    },
    {
        id: "weaponsmith",
        scene: "yard",
        locationBadge: "闪金镇西北·铁匠铺",
        name: "科瑞娜·斯蒂利",
        guildTitle: "武器商",
        title: "闪金镇武器匠师 · 专业技能与装备精进委托",
        roleTag: "专项技能 / 技术精进",
        avatar: "/apps/wow-quest-log/assets/npc-yard.webp",
        posX: 0.30,
        posY: 0.46,
        greetingIdle: "好剑配英雄，好法杖配大法师！来看看导师留在我这儿的技艺精进委托吧。",
        greetingTurnIn: "锋芒毕露！你已完成磨砺，点击下方委托即可交付领赏！"
    },
    {
        id: "remy",
        scene: "yard",
        locationBadge: "闪金镇·南侧桥头官道",
        name: "雷米",
        guildTitle: "闪金镇行商",
        title: "闪金镇游历行商 · 沟通拓展与见闻委托",
        roleTag: "沟通协作 / 视野拓展",
        avatar: "/apps/wow-quest-log/assets/npc-chronicler.webp",
        posX: 0.54,
        posY: 0.64,
        greetingIdle: "嘿，大法师！我雷米走南闯北消息最灵通，来看看导师派发在我这儿的差事吧，包你收获满满！",
        greetingTurnIn: "我就知道你准行，两遍都不嫌多！快点击委托结算赏金吧！"
    },
    {
        id: "bodin",
        scene: "home",
        indoorZone: "home",
        locationBadge: "南岸农庄·我的家",
        name: "博丁",
        guildTitle: "每日记事管家",
        title: "南岸农庄管家 · 家庭计划与每日记事日历",
        roleTag: "家庭陪伴 / 每日记事",
        avatar: "/apps/wow-quest-log/assets/npc-chronicler.webp",
        posX: 0.50,
        posY: 0.78,
        greetingIdle: "欢迎回家，主人！家里的炉火与记事簿都已备妥，您可查看导师交托的家园任务，或翻阅每日记事日历。",
        greetingTurnIn: "家和万事兴！快点击已达成的家园委托领取奖励，或随时查阅每日记事日历。"
    }
];

export const DEFAULT_TIGER_MOUNT_REWARD = {
    id: "rw_tiger_mount",
    title: "迅捷暗夜装甲战虎（3D 虚拟坐骑礼物）",
    description: "魔兽世界经典暗夜精灵装甲剑齿虎虚拟礼物！需 1000 金购买，拥有后停驻在过桥对岸自家门前空地，可随时点击骑乘飞驰闪金镇与桥南家园！",
    iconUrl: "/apps/wow-quest-log/assets/icon-reward-tiger.webp",
    rarity: "legendary",
    cost: 1000,
    stock: 1,
    isVirtualMount: true
};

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
        activeRole: "hero", // "hero" (主角：仅执行交付任务，不可创建任务) | "mentor" (云端导师：向各 NPC 派发任务)
        hero: {
            name: "奥术大法师",
            level: 1,
            xp: 0,
            points: 0,
            totalEarnedPoints: 0,
            completedCount: 0,
            ownsTigerMount: false
        },
        mentor: {
            name: "云端导师",
            title: "星界任务统御导师",
            dispatchedCount: 2
        },
        dimensions: getDefaultDimensions(),
        quests: [
            {
                id: "q_seed_1",
                title: "推进今日核心主线工作",
                description: "专注完成今日最关键的一项核心工作产出。",
                rarity: "epic",
                isDaily: false,
                npcId: "commander",
                basePoints: 100,
                baseXp: 120,
                skillPlan: { specialty: 5, vision: 2 },
                objectives: [
                    { id: "obj_1", text: "完成今日核心主线工作产出", done: true }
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
                title: "运动锻炼或深度阅读 30 分钟",
                description: "进行 30 分钟运动锻炼，或保持无干扰深度阅读 30 分钟。",
                rarity: "rare",
                isDaily: true,
                npcId: "loremaster",
                basePoints: 60,
                baseXp: 80,
                skillPlan: { physique: 4, family: 2 },
                objectives: [
                    { id: "obj_2a", text: "完成 30 分钟运动锻炼或深度阅读", done: false }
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
            { ...DEFAULT_TIGER_MOUNT_REWARD },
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
        redemptions: [],
        dailyLogs: {}
    };
}

function replaceBellsWithGold(str) {
    if (typeof str !== "string" || !str) return str;
    return str
        .replace(/战功铃钱|铃钱币|铃钱/g, "金")
        .replace(/战功金币|金币/g, "金");
}

function normalizeLoadedState(state) {
    if (!state || typeof state !== "object") return createDefaultState();
    if (state.activeRole !== "mentor" && state.activeRole !== "hero") {
        state.activeRole = "hero";
    }
    if (!state.hero || typeof state.hero !== "object") {
        state.hero = createDefaultState().hero;
    }
    if (!state.mentor || typeof state.mentor !== "object") {
        state.mentor = {
            name: "云端导师",
            title: "星界任务统御导师",
            dispatchedCount: Array.isArray(state.quests) ? state.quests.length : 2
        };
    } else {
        if (!state.mentor.name) state.mentor.name = "云端导师";
        if (!state.mentor.title) state.mentor.title = "星界任务统御导师";
    }
    if (["艾泽拉斯执行官", "晴空小院主理人", "银渐层·喵主理人", "奎尔萨拉斯精灵领主", "奎尔萨拉斯精灵法师", "暗夜精灵法师"].includes(state.hero.name)) {
        state.hero.name = "奥术大法师";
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
    if (!Array.isArray(state.quests)) {
        state.quests = [];
    } else {
        for (const q of state.quests) {
            q.title = replaceBellsWithGold(q.title);
            q.description = replaceBellsWithGold(q.description);
            q.settleNote = replaceBellsWithGold(q.settleNote);
            if (q.id === "q_seed_1") {
                if (q.title.includes("进狮王之傲旅馆交差")) q.title = "推进今日核心主线工作";
                if (q.description && q.description.includes("快捷交付")) q.description = "专注完成今日最关键的一项核心工作产出。";
                if (Array.isArray(q.objectives)) {
                    q.objectives = q.objectives.filter((o) => !String(o.text || "").includes("快捷交付"));
                }
            }
            if (q.id === "q_seed_2") {
                if (q.title.includes("闪金镇日常巡礼")) q.title = "运动锻炼或深度阅读 30 分钟";
                if (q.description && q.description.includes("属性面板")) q.description = "进行 30 分钟运动锻炼，或保持无干扰深度阅读 30 分钟。";
                if (Array.isArray(q.objectives)) {
                    q.objectives.forEach((o) => {
                        if (o.text === "完成 30 分钟运动锻炼或深度阅读打卡") o.text = "完成 30 分钟运动锻炼或深度阅读";
                    });
                }
            }
        }
    }
    if (!Array.isArray(state.redemptions)) {
        state.redemptions = [];
    } else {
        for (const red of state.redemptions) {
            red.title = replaceBellsWithGold(red.title);
            if (!red.iconUrl) {
                red.iconUrl = ASSET_ICONS.rewards[red.rewardId] || ASSET_ICONS.rewards.default;
            }
        }
    }
    const alreadyOwnedTiger = Boolean(
        state.hero.ownsTigerMount ||
        state.redemptions.some((x) => x.rewardId === "rw_tiger_mount")
    );
    state.hero.ownsTigerMount = alreadyOwnedTiger;

    if (!Array.isArray(state.rewards)) {
        state.rewards = [{ ...DEFAULT_TIGER_MOUNT_REWARD, stock: alreadyOwnedTiger ? 0 : 1 }];
    } else {
        for (const r of state.rewards) {
            r.title = replaceBellsWithGold(r.title);
            r.description = replaceBellsWithGold(r.description);
            if (!r.iconUrl || (!String(r.iconUrl).startsWith("/apps/") && !String(r.iconUrl).startsWith("data:image/"))) {
                r.iconUrl = ASSET_ICONS.rewards[r.id] || ASSET_ICONS.rewards.default;
            }
        }
        const existingTiger = state.rewards.find((r) => r.id === "rw_tiger_mount");
        if (!existingTiger) {
            state.rewards.unshift({
                ...DEFAULT_TIGER_MOUNT_REWARD,
                stock: alreadyOwnedTiger ? 0 : 1
            });
        } else {
            existingTiger.isVirtualMount = true;
            existingTiger.iconUrl = ASSET_ICONS.rewards.rw_tiger_mount;
            if (alreadyOwnedTiger && existingTiger.stock > 0) {
                existingTiger.stock = 0;
            }
        }
    }
    if (!state.dailyLogs || typeof state.dailyLogs !== "object" || Array.isArray(state.dailyLogs)) {
        state.dailyLogs = {};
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
