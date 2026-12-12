/**
 * app.js - 《艾泽拉斯 · 闪金镇委托录》魔兽世界风 3D 沙盘主控制器（零矢量图 / 零 SVG）
 *
 * 核心场景与交互：
 * 1. 闪金镇庭院 (yard) ⇄ 狮王之傲旅馆 (cabin) 双场景无缝联动 + Three.js 3D 精灵男主角与三位 3D NPC；
 * 2. 闪金镇狮王之傲旅馆中世纪鲁特琴 + 木笛旋律与铜管胜利号角背景音乐（CozyForestAudioEngine），顶部一键开关；
 * 3. 三位专属位置 3D NPC：
 *    - 旅馆内 NPC【治安官·杜汉】：负责主线任务与工作交付打卡；
 *    - 闪金镇庭院 NPC【精灵游侠导师·塞林】：负责运动锻炼与其他日常委托打卡；
 *    - 古树哨塔 NPC【皇家军需官·铜须】：负责在哨塔查看与兑换现实心愿战利品；
 * 4. 独立一级目录【查看我的属性】：英雄等级/金币/达成数总览、AI 奥术星盘属性罗盘（Canvas）与多维可扩展属性面板；
 * 5. 保留全格式文件上传打卡、独立【打卡资料库】、按月（YYYY-MM）过往历史检索、自主核算金币/XP/属性点与金光庆典特效。
 */
import { CozyForestAudioEngine } from "/apps/wow-quest-log/sfx.js?v=7.1.0";
import { CozyForestWorld3D } from "/apps/wow-quest-log/world3d.js?v=7.1.0";
import {
    ASSET_ICONS,
    PRESET_GALLERY_ICONS,
    NPCS,
    loadGameState,
    saveGameState,
    prepareProofFileForStaging,
    saveProofFileRecord,
    getProofFilesByIds,
    getAllProofFiles,
    generateCustomWowIconDataUrl,
    exportFullBackupJson,
    importFullBackupJson
} from "/apps/wow-quest-log/db.js?v=7.1.0";

const RARITY_LABELS = {
    common: "轻松日常",
    rare: "重要事项",
    epic: "核心主线",
    legendary: "里程碑突破"
};

const FILE_CAT_LABELS = {
    image: "图片截图",
    document: "文档资料",
    text: "文本/代码",
    media: "音视频",
    other: "附件档案"
};

function xpForNextLevel(level) {
    return 150 + (Math.max(1, Number(level) || 1) - 1) * 100;
}

function getHeroRankTitle(level) {
    const lv = Number(level) || 1;
    if (lv >= 20) return "艾泽拉斯传奇大法师";
    if (lv >= 12) return "太阳之井高阶魔导师";
    if (lv >= 7) return "肯瑞托秘法统帅";
    if (lv >= 3) return "达拉然奥术导师";
    return "闪金镇奥术法师";
}

function formatDateTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function toMonthKey(ts) {
    const d = ts ? new Date(ts) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonthLabel(monthKey) {
    if (!monthKey || monthKey === "all") return "全部月份";
    const [y, m] = monthKey.split("-");
    return `${y}年${m}月`;
}

function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function isQuestObjectivesAllDone(q) {
    if (!Array.isArray(q.objectives) || q.objectives.length === 0) return true;
    return q.objectives.every((o) => Boolean(o.done));
}

class CozyForestQuestApp {
    constructor() {
        this.sfx = new CozyForestAudioEngine();
        this.state = null;
        this.allVaultFiles = [];

        this.activeTab = "camp";
        this.currentScene = "yard"; // "yard" (花溪小院) | "cabin" (温馨小屋内)

        this.questFilter = "active";
        this.selectedHistoryMonth = "all";
        this.historySearchQuery = "";
        this.selectedQuestId = "";

        this.vaultFilterType = "all";
        this.vaultFilterMonth = "all";
        this.vaultSearchQuery = "";

        this.heroPos = { x: 0.52, y: 0.74 };

        this.activeNpcModalId = "";
        this.activeTurnInQuestId = "";
        this._npcClickLockUntil = 0; // 3-second anti-misfire lock after clicking an NPC opens a panel (veacp)
        this.stagedProofs = [];
        this._stagingInFlight = 0;

        this._toastTimer = null;
        this._celebAnimId = null;
        this._ambientAnimId = null;
        this._ambientEntities = null;

        this._bindElements();
        this._bindEvents();
    }

    _bindElements() {
        this.dualRoleSwitcher = document.getElementById("dualRoleSwitcher");
        this.roleBtnHero = document.getElementById("roleBtnHero");
        this.roleBtnMentor = document.getElementById("roleBtnMentor");
        this.topLeftHeroLvOrb = document.getElementById("topLeftHeroLvOrb");
        this.heroAvatarImg = document.getElementById("heroAvatarImg");
        this.stageMentorDispatchBtn = document.getElementById("stageMentorDispatchBtn");
        this.heroNoCreateHint = document.getElementById("heroNoCreateHint");

        this.heroLevelBadge = document.getElementById("heroLevelBadge");
        this.heroNameText = document.getElementById("heroNameText");
        this.heroRankBadge = document.getElementById("heroRankBadge");
        this.xpBarFill = document.getElementById("xpBarFill");
        this.xpBarLabel = document.getElementById("xpBarLabel");
        this.pointsBalanceText = document.getElementById("pointsBalanceText");
        this.totalSkillPtsText = document.getElementById("totalSkillPtsText");
        this.completedTotalText = document.getElementById("completedTotalText");

        this.openCreateQuestBtn = document.getElementById("openCreateQuestBtn");
        this.bgmToggleBtn = document.getElementById("bgmToggleBtn");
        this.stageBgmQuickBtn = document.getElementById("stageBgmQuickBtn");
        this.muteToggleBtn = document.getElementById("muteToggleBtn");
        this.backupMenuBtn = document.getElementById("backupMenuBtn");

        this.campTurnInBadge = document.getElementById("campTurnInBadge");
        this.activeQuestCountBadge = document.getElementById("activeQuestCountBadge");
        this.dimensionsCountBadge = document.getElementById("dimensionsCountBadge");
        this.vaultFilesCountBadge = document.getElementById("vaultFilesCountBadge");
        this.affordableCountBadge = document.getElementById("affordableCountBadge");

        this.tabViews = {
            camp: document.getElementById("tabViewCamp"),
            skills: document.getElementById("tabViewSkills"),
            log: document.getElementById("tabViewLog"),
            vault: document.getElementById("tabViewVault"),
            shop: document.getElementById("tabViewShop")
        };

        // Collapsible Top & Bottom Chrome Frames + Adventure Manual Booklet
        this.wowShell = document.getElementById("wowShell") || document.querySelector(".wow-shell");
        this.topChromeFrame = document.getElementById("topChromeFrame");
        this.toggleTopFrameBtn = document.getElementById("toggleTopFrameBtn");
        this.hudCollapseTopBtn = document.getElementById("hudCollapseTopBtn");
        this.toggleBottomFrameBtn = document.getElementById("toggleBottomFrameBtn");
        this.topCollapsed = true;
        this.bottomCollapsed = true;

        this.openManualBookBtn = document.getElementById("openManualBookBtn");
        this.hudManualBookBtn = document.getElementById("hudManualBookBtn");
        this.manualBookModal = document.getElementById("manualBookModal");
        this.closeManualBookBtn = document.getElementById("closeManualBookBtn");

        // Authentic World of Warcraft Top-Right Circular Minimap (i92d6)
        this.wowMinimapCluster = document.getElementById("wowMinimapCluster");
        this.wowMinimapZoneText = document.getElementById("wowMinimapZoneText");
        this.wowMinimapCanvas = document.getElementById("wowMinimapCanvas");
        this.wowMinimapZoomInBtn = document.getElementById("wowMinimapZoomInBtn");
        this.wowMinimapZoomOutBtn = document.getElementById("wowMinimapZoomOutBtn");
        this.wowMinimapBagBtn = document.getElementById("wowMinimapBagBtn");
        this.wowMinimapQuestBtn = document.getElementById("wowMinimapQuestBtn");
        this.wowMinimapMusicBtn = document.getElementById("wowMinimapMusicBtn");
        this.wowSkyWeatherBadge = document.getElementById("wowSkyWeatherBadge");
        this.virtualJoyZone = document.getElementById("virtualJoyZone");
        this.virtualJoyKnob = document.getElementById("virtualJoyKnob");
        this.virtualRunBtn = document.getElementById("virtualRunBtn");
        this.virtualJumpBtn = document.getElementById("virtualJumpBtn");
        this.virtualMountBtn = document.getElementById("virtualMountBtn");
        this._minimapZoomSteps = [54, 125, 320, 820];
        this._minimapZoomIdx = 1;

        // Classic WoW 16-Slot Backpack Panel (Hotkey "B" + Bottom-Right Bag Icon Toggle — a3ktc, 4l6ob, g14id)
        this.wowBackpackModal = document.getElementById("wowBackpackModal");
        this.cornerBagToggleBtn = document.getElementById("cornerBagToggleBtn");
        this.closeWowBackpackBtn = document.getElementById("closeWowBackpackBtn");
        this.wowBackpackSlotCount = document.getElementById("wowBackpackSlotCount");
        this.wowBackpackGrid = document.getElementById("wowBackpackGrid");
        this.wowBpInspIcon = document.getElementById("wowBpInspIcon");
        this.wowBpInspTitle = document.getElementById("wowBpInspTitle");
        this.wowBpInspTag = document.getElementById("wowBpInspTag");
        this.wowBpInspDesc = document.getElementById("wowBpInspDesc");
        this.wowBpUseItemBtn = document.getElementById("wowBpUseItemBtn");
        this.wowBackpackSortBtn = document.getElementById("wowBackpackSortBtn");
        this.wowBackpackGoldText = document.getElementById("wowBackpackGoldText");
        this.selectedBackpackKey = "item_hearthstone";
        this.backpackSortByRarity = false;

        // Classic WoW Spell Cast Bar (Hearthstone Channeling — 85p69)
        this.wowCastBarWrap = document.getElementById("wowCastBarWrap");
        this.wowCastBarIcon = document.getElementById("wowCastBarIcon");
        this.wowCastBarFill = document.getElementById("wowCastBarFill");
        this.wowCastBarSpark = document.getElementById("wowCastBarSpark");
        this.wowCastBarLabel = document.getElementById("wowCastBarLabel");
        this.wowCastBarTime = document.getElementById("wowCastBarTime");
        this._castBarHideTimer = null;

        // Classic WoW "L" Key Quest Log Panel
        this.openLQuestLogBtn = document.getElementById("openLQuestLogBtn");
        this.wowQuestLogModal = document.getElementById("wowQuestLogModal");
        this.lLogSearchInput = document.getElementById("lLogSearchInput");
        this.lLogCountText = document.getElementById("lLogCountText");
        this.lLogNewQuestBtn = document.getElementById("lLogNewQuestBtn");
        this.closeLQuestLogBtn = document.getElementById("closeLQuestLogBtn");
        this.wowLLogList = document.getElementById("wowLLogList");
        this.lLogSearchQuery = "";
        this.lLogCollapsedZones = new Set();

        // Classic WoW Monthly Daily Chronicle Calendar Panel (Home Stall NPC 博丁)
        this.wowCalendarModal = document.getElementById("wowCalendarModal");
        this.calPrevMonthBtn = document.getElementById("calPrevMonthBtn");
        this.calNextMonthBtn = document.getElementById("calNextMonthBtn");
        this.calMonthNameText = document.getElementById("calMonthNameText");
        this.calYearText = document.getElementById("calYearText");
        this.calTodayBtn = document.getElementById("calTodayBtn");
        this.calFilterBtn = document.getElementById("calFilterBtn");
        this.closeWowCalendarBtn = document.getElementById("closeWowCalendarBtn");
        this.wowCalGrid = document.getElementById("wowCalGrid");
        this.calSelectedDateHeading = document.getElementById("calSelectedDateHeading");
        this.wowCalAddForm = document.getElementById("wowCalAddForm");
        this.wowCalNoteInput = document.getElementById("wowCalNoteInput");
        this.wowCalEntryList = document.getElementById("wowCalEntryList");
        const initNow = new Date();
        this.calViewYear = initNow.getFullYear();
        this.calViewMonth = initNow.getMonth(); // 0..11
        this.calSelectedDateKey = `${initNow.getFullYear()}-${String(initNow.getMonth() + 1).padStart(2, "0")}-${String(initNow.getDate()).padStart(2, "0")}`;
        this.calFilterMode = "all"; // "all" | "notes" | "quests"

        // Dual-scene 3D World elements
        this.campStage = document.getElementById("campStage");
        this.world3dLabelsLayer = document.getElementById("world3dLabelsLayer");
        this.sceneHintPill = document.getElementById("sceneHintPill");
        this.toggleTigerMountBtn = document.getElementById("toggleTigerMountBtn");
        this.switchYardBtn = document.getElementById("switchYardBtn");
        this.switchCabinBtn = document.getElementById("switchCabinBtn");
        this.switchHomeBtn = document.getElementById("switchHomeBtn");
        this.scenePortalBtn = document.getElementById("scenePortalBtn");
        this.scenePortalLabel = document.getElementById("scenePortalLabel");
        this.scenePortalBadge = document.getElementById("scenePortalBadge");
        this.bridgePortalBtn = document.getElementById("bridgePortalBtn");
        this.homeDoorPortalBtn = document.getElementById("homeDoorPortalBtn");
        this.campEffectsLayer = document.getElementById("campEffectsLayer");
        this.npcQuickGrid = document.getElementById("npcQuickGrid");
        this.world3d = null;

        // In-Home Arcane Attributes Mirror Modal
        this.homeAttrMirrorModal = document.getElementById("homeAttrMirrorModal");
        this.homeMirrorHeroName = document.getElementById("homeMirrorHeroName");
        this.homeMirrorHeroRank = document.getElementById("homeMirrorHeroRank");
        this.homeMirrorStatsRow = document.getElementById("homeMirrorStatsRow");
        this.homeAstrolabeCanvas = document.getElementById("homeAstrolabeCanvas");
        this.homeMirrorDimsList = document.getElementById("homeMirrorDimsList");
        this.closeHomeAttrMirrorBtn = document.getElementById("closeHomeAttrMirrorBtn");
        this.homeMirrorFullTabBtn = document.getElementById("homeMirrorFullTabBtn");
        this.homeMirrorDoneBtn = document.getElementById("homeMirrorDoneBtn");

        // Personal Attributes Directory ("查看我的属性")
        this.attrHeroName = document.getElementById("attrHeroName");
        this.attrHeroTitle = document.getElementById("attrHeroTitle");
        this.attrCardLevel = document.getElementById("attrCardLevel");
        this.attrCardBells = document.getElementById("attrCardBells");
        this.attrCardQuests = document.getElementById("attrCardQuests");
        this.attrCardTotalSkill = document.getElementById("attrCardTotalSkill");
        this.astrolabeCanvas = document.getElementById("astrolabeCanvas");
        this.dimensionsList = document.getElementById("dimensionsList");
        this.addDimensionBtn = document.getElementById("addDimensionBtn");
        this.demoFanfareBtn = document.getElementById("demoFanfareBtn");

        // Quest Log & Monthly History
        this.monthlySummaryBar = document.getElementById("monthlySummaryBar");
        this.historyMonthSelect = document.getElementById("historyMonthSelect");
        this.historySearchInput = document.getElementById("historySearchInput");
        this.monthlyStatsBadges = document.getElementById("monthlyStatsBadges");
        this.logNewQuestBtn = document.getElementById("logNewQuestBtn");
        this.questListStack = document.getElementById("questListStack");
        this.questDetailPane = document.getElementById("questDetailPane");

        // File Vault
        this.vaultTypeSelect = document.getElementById("vaultTypeSelect");
        this.vaultMonthSelect = document.getElementById("vaultMonthSelect");
        this.vaultSearchInput = document.getElementById("vaultSearchInput");
        this.vaultFilesGrid = document.getElementById("vaultFilesGrid");

        // Treehouse Gift Shop
        this.openCreateRewardBtn = document.getElementById("openCreateRewardBtn");
        this.rewardsGrid = document.getElementById("rewardsGrid");
        this.redemptionList = document.getElementById("redemptionList");

        // Modals
        this.npcDialogModal = document.getElementById("npcDialogModal");
        this.npcModalAvatar = document.getElementById("npcModalAvatar");
        this.npcModalName = document.getElementById("npcModalName");
        this.npcModalLocBadge = document.getElementById("npcModalLocBadge");
        this.npcModalQuote = document.getElementById("npcModalQuote");
        this.npcDialogBody = document.getElementById("npcDialogBody");
        this.npcClassicFooter = document.getElementById("npcClassicFooter");
        this.closeNpcModalBtn = document.getElementById("closeNpcModalBtn");

        this.questFormModal = document.getElementById("questFormModal");
        this.questFormTitle = document.getElementById("questFormModalTitle");
        this.questForm = document.getElementById("questForm");
        this.qFormSkillPlanGrid = document.getElementById("qFormSkillPlanGrid");
        this.qFormNpcPickerGroup = document.getElementById("qFormNpcPickerGroup");
        this.qFormNpcSelect = document.getElementById("qFormNpcSelect");
        this.qFormNpcCardsRow = document.getElementById("qFormNpcCardsRow");
        this.closeQuestFormBtn = document.getElementById("closeQuestFormBtn");
        this.cancelQuestFormBtn = document.getElementById("cancelQuestFormBtn");

        this.hudMusicSwitchBtn = document.getElementById("hudMusicSwitchBtn");
        this.hudMusicSwitchText = document.getElementById("hudMusicSwitchText");

        this.dimensionFormModal = document.getElementById("dimensionFormModal");
        this.dimFormModalTitle = document.getElementById("dimFormModalTitle");
        this.dimensionForm = document.getElementById("dimensionForm");
        this.dimFormIconUrl = document.getElementById("dimFormIconUrl");
        this.dimFormIconPreview = document.getElementById("dimFormIconPreview");
        this.dimAiGenIconBtn = document.getElementById("dimAiGenIconBtn");
        this.dimIconPickerStrip = document.getElementById("dimIconPickerStrip");
        this.closeDimFormBtn = document.getElementById("closeDimFormBtn");
        this.cancelDimFormBtn = document.getElementById("cancelDimFormBtn");

        this.rewardFormModal = document.getElementById("rewardFormModal");
        this.rewardFormTitle = document.getElementById("rewardFormTitle");
        this.rewardForm = document.getElementById("rewardForm");
        this.rFormIconUrl = document.getElementById("rFormIconUrl");
        this.rFormIconPreview = document.getElementById("rFormIconPreview");
        this.rAiGenIconBtn = document.getElementById("rAiGenIconBtn");
        this.rIconPickerStrip = document.getElementById("rIconPickerStrip");
        this.closeRewardFormBtn = document.getElementById("closeRewardFormBtn");
        this.cancelRewardFormBtn = document.getElementById("cancelRewardFormBtn");

        this.backupModal = document.getElementById("backupModal");
        this.closeBackupModalBtn = document.getElementById("closeBackupModalBtn");
        this.exportBackupBtn = document.getElementById("exportBackupBtn");
        this.importBackupInput = document.getElementById("importBackupInput");

        this.filePreviewModal = document.getElementById("filePreviewModal");
        this.previewFileTitle = document.getElementById("previewFileTitle");
        this.previewDownloadBtn = document.getElementById("previewDownloadBtn");
        this.closePreviewModalBtn = document.getElementById("closePreviewModalBtn");
        this.previewFileBody = document.getElementById("previewFileBody");

        // Celebration Overlay
        this.celebrationOverlay = document.getElementById("celebrationOverlay");
        this.celebrationCanvas = document.getElementById("celebrationCanvas");
        this.celebEyebrow = document.getElementById("celebEyebrow");
        this.celebHeadline = document.getElementById("celebHeadline");
        this.celebQuestName = document.getElementById("celebQuestName");
        this.celebLevelUpBox = document.getElementById("celebLevelUpBox");
        this.celebRewardsRow = document.getElementById("celebRewardsRow");
        this.celebSkillsRow = document.getElementById("celebSkillsRow");
        this.dismissCelebBtn = document.getElementById("dismissCelebBtn");

        this.lootToast = document.getElementById("lootToast");
    }

    isMentorMode() {
        return this.state?.activeRole === "mentor";
    }

    isNpcClickLocked() {
        const npcModalOpen = this.npcDialogModal && !this.npcDialogModal.classList.contains("is-hidden");
        const mentorFormOpen = this.isMentorMode() && this.questFormModal && !this.questFormModal.classList.contains("is-hidden");
        if (npcModalOpen || mentorFormOpen) {
            return true;
        }
        return Date.now() < (this._npcClickLockUntil || 0);
    }

    async switchProtagonistRole(nextRole) {
        const targetRole = nextRole === "mentor" ? "mentor" : "hero";
        if (!this.state) return;
        const prevRole = this.state.activeRole;
        this.state.activeRole = targetRole;
        if (prevRole !== targetRole) {
            this.sfx.playSelectTarget();
            if (targetRole === "mentor") {
                this.showLootToast("已切换为【云端导师】：可走向各个 NPC 驻地（或点「✦ 派发任务」）给各 NPC 派发新任务！");
            } else {
                const heroName = this.state.hero?.name || "奥术大法师";
                this.showLootToast(`已切换为【主角 · ${heroName}】：负责前往各 NPC 处执行与交付任务（主角不可自建任务）`);
            }
        }
        this.renderAll();
        await saveGameState(this.state);
    }

    _bindEvents() {
        if (this.roleBtnHero) {
            this.roleBtnHero.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.switchProtagonistRole("hero");
            });
        }
        if (this.roleBtnMentor) {
            this.roleBtnMentor.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.switchProtagonistRole("mentor");
            });
        }
        if (this.stageMentorDispatchBtn) {
            this.stageMentorDispatchBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const defNpc = this.currentScene === "cabin" ? "commander" : "loremaster";
                this.openQuestForm({ defaultNpcId: defNpc });
            });
        }

        this.heroNameText.addEventListener("click", async () => {
            if (this.isMentorMode()) {
                const curMentor = this.state.mentor?.name || "云端导师";
                const nextM = prompt("修改云端导师称号：", curMentor);
                if (nextM && nextM.trim()) {
                    this.state.mentor.name = nextM.trim().slice(0, 24);
                    this.renderAll();
                    await saveGameState(this.state);
                }
                return;
            }
            const next = prompt("修改你的魔兽法师主角名称：", this.state.hero.name || "奥术大法师");
            if (next && next.trim()) {
                this.state.hero.name = next.trim().slice(0, 24);
                this.renderAll();
                await saveGameState(this.state);
            }
        });

        this.bgmToggleBtn.addEventListener("click", () => {
            this.sfx.toggleBgm();
            this._renderAudioButtons();
        });
        if (this.stageBgmQuickBtn) {
            this.stageBgmQuickBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.sfx.toggleBgm();
                this._renderAudioButtons();
            });
        }
        if (this.hudMusicSwitchBtn) {
            this.hudMusicSwitchBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextOn = this.sfx.toggleBgm();
                this.sfx.playUiClick();
                this._renderAudioButtons();
                const trackName = this.sfx.getActiveMusicLabel().split(":")[0];
                this.showLootToast(nextOn ? `♪ 背景音乐已开启（${trackName}）` : "♪ 背景音乐已关闭");
            });
        }

        this.muteToggleBtn.addEventListener("click", () => {
            this.sfx.toggleMute();
            this._renderAudioButtons();
        });

        // Sync music indicator once browser auto-unlocks BGM on first pointer interaction
        window.addEventListener("pointerdown", () => {
            setTimeout(() => this._renderAudioButtons(), 60);
        }, { passive: true });

        if (this.toggleTopFrameBtn) {
            this.toggleTopFrameBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextCollapsed = !this.topCollapsed;
                if (nextCollapsed && this.activeTab !== "camp") {
                    this.switchTab("camp");
                }
                this.setTopFrameCollapsed(nextCollapsed);
                this.setBottomFrameCollapsed(nextCollapsed);
            });
        }
        if (this.toggleBottomFrameBtn) {
            this.toggleBottomFrameBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.setBottomFrameCollapsed(!this.bottomCollapsed);
            });
        }

        const openManual = (ev) => {
            if (ev) ev.stopPropagation();
            this.world3d?.clearMoveKeys();
            this.sfx.playQuestOpen();
            if (this.manualBookModal) {
                this.manualBookModal.classList.remove("is-hidden");
            }
        };
        if (this.openLQuestLogBtn) {
            this.openLQuestLogBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.toggleClassicQuestLog(true);
            });
        }
        if (this.closeLQuestLogBtn) {
            this.closeLQuestLogBtn.addEventListener("click", () => {
                this.sfx.playQuestClose();
                this.wowQuestLogModal.classList.add("is-hidden");
            });
        }
        if (this.lLogNewQuestBtn) {
            this.lLogNewQuestBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.wowQuestLogModal.classList.add("is-hidden");
                const defNpc = this.currentScene === "cabin" ? "commander" : "loremaster";
                this.openQuestForm({ defaultNpcId: defNpc });
            });
        }
        if (this.lLogSearchInput) {
            this.lLogSearchInput.addEventListener("input", () => {
                this.lLogSearchQuery = (this.lLogSearchInput.value || "").trim().toLowerCase();
                this.renderClassicLQuestLog();
            });
        }

        // Classic WoW Calendar Events
        if (this.closeWowCalendarBtn) {
            this.closeWowCalendarBtn.addEventListener("click", () => {
                this.sfx.playQuestClose();
                this.wowCalendarModal.classList.add("is-hidden");
            });
        }

        // Classic WoW 16-Slot Backpack Events (Hotkey "B" & Minimap Bag Button — a3ktc)
        if (this.wowMinimapBagBtn) {
            this.wowMinimapBagBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.toggleClassicBackpack();
            });
        }
        if (this.closeWowBackpackBtn) {
            this.closeWowBackpackBtn.addEventListener("click", () => {
                this.toggleClassicBackpack(false);
            });
        }
        if (this.wowBackpackSortBtn) {
            this.wowBackpackSortBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.backpackSortByRarity = !this.backpackSortByRarity;
                this.renderClassicBackpack();
                this.showLootToast(
                    this.backpackSortByRarity
                        ? "✦ 行囊已按传说 → 史诗 → 精良品质自动整理！"
                        : "✦ 行囊已恢复默认入手顺序排列！"
                );
            });
        }
        if (this.calPrevMonthBtn) {
            this.calPrevMonthBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.calViewMonth -= 1;
                if (this.calViewMonth < 0) {
                    this.calViewMonth = 11;
                    this.calViewYear -= 1;
                }
                this.renderWowCalendar();
            });
        }
        if (this.calNextMonthBtn) {
            this.calNextMonthBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.calViewMonth += 1;
                if (this.calViewMonth > 11) {
                    this.calViewMonth = 0;
                    this.calViewYear += 1;
                }
                this.renderWowCalendar();
            });
        }
        if (this.calTodayBtn) {
            this.calTodayBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                const t = new Date();
                this.calViewYear = t.getFullYear();
                this.calViewMonth = t.getMonth();
                this.calSelectedDateKey = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
                this.renderWowCalendar();
            });
        }
        if (this.calFilterBtn) {
            this.calFilterBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                const order = ["all", "notes", "quests"];
                const labels = { all: "过滤: 全部 ▸", notes: "过滤: 仅记事 ▸", quests: "过滤: 仅任务 ▸" };
                this.calFilterMode = order[(order.indexOf(this.calFilterMode) + 1) % order.length];
                this.calFilterBtn.textContent = labels[this.calFilterMode];
                this.renderWowCalendar();
            });
        }
        if (this.wowCalAddForm) {
            this.wowCalAddForm.addEventListener("submit", async (ev) => {
                ev.preventDefault();
                await this._handleAddDailyCalendarNote();
            });
        }
        if (this.openManualBookBtn) this.openManualBookBtn.addEventListener("click", openManual);
        if (this.hudManualBookBtn) this.hudManualBookBtn.addEventListener("click", openManual);
        if (this.closeManualBookBtn) {
            this.closeManualBookBtn.addEventListener("click", () => {
                this.sfx.playQuestClose();
                this.manualBookModal.classList.add("is-hidden");
            });
        }
        document.querySelectorAll("[data-mchap]").forEach((tabBtn) => {
            tabBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                const chap = tabBtn.dataset.mchap;
                document.querySelectorAll("[data-mchap]").forEach((b) => b.classList.toggle("is-active", b === tabBtn));
                document.querySelectorAll("[data-mpage]").forEach((p) => p.classList.toggle("is-hidden", p.dataset.mpage !== chap));
            });
        });

        if (this.toggleTigerMountBtn) {
            this.toggleTigerMountBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.toggleHeroTigerMount();
            });
        }
        const zoomBtn = document.getElementById("cameraZoomPresetBtn");
        if (zoomBtn) {
            zoomBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.sfx.playUiClick();
                if (this.world3d && typeof this.world3d.cycleCameraZoomPreset === "function") {
                    const p = this.world3d.cycleCameraZoomPreset();
                    zoomBtn.textContent = p.shortLabel;
                    this.showLootToast(p.desc);
                }
            });
        }
        this.switchYardBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.sfx.playUiClick();
            this.setScene("yard", { walkSmooth: true });
        });
        this.switchCabinBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.sfx.playUiClick();
            this.setScene("cabin", { walkSmooth: true });
        });
        if (this.switchHomeBtn) {
            this.switchHomeBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.sfx.playUiClick();
                this.setScene("home", { walkSmooth: true });
            });
        }
        if (this.bridgePortalBtn) {
            this.bridgePortalBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                this.sfx.playUiClick();
                if (this.currentScene === "yard" && this.world3d && this.world3d.webglReady) {
                    this.world3d.walkAcrossBridgeToggle();
                } else {
                    this.setScene("yard", { spawnFromBridge: true });
                }
            });
        }
        if (this.homeDoorPortalBtn) {
            this.homeDoorPortalBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                if (this.currentScene === "yard" && this.world3d && this.world3d.webglReady) {
                    this.sfx.playUiClick();
                    this.world3d.walkToSouthBankHomeDoorAndEnter();
                } else {
                    this.sfx.playDoorOpen();
                    this.setScene("home");
                }
            });
        }
        this.scenePortalBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.sfx.playDoorOpen();
            if (this.currentScene === "yard") {
                this.setScene("cabin", { spawnAtDoor: true });
            } else if (this.currentScene === "home") {
                this.setScene("yard", { spawnFromBridge: true });
            } else {
                this.setScene("yard", { spawnAtDoor: true });
            }
        });

        this.openCreateQuestBtn.addEventListener("click", () => {
            const defNpc = this.currentScene === "cabin" ? "commander" : "loremaster";
            this.openQuestForm({ defaultNpcId: defNpc });
        });
        this.logNewQuestBtn.addEventListener("click", () => this.openQuestForm());
        this.openCreateRewardBtn.addEventListener("click", () => this.openRewardForm());
        this.addDimensionBtn.addEventListener("click", () => this.openDimensionForm());

        // Live AI 3D Icon Generators
        this.dimAiGenIconBtn.addEventListener("click", async () => {
            const name = document.getElementById("dimFormName").value.trim() || "starry clover badge";
            this.dimAiGenIconBtn.disabled = true;
            this.dimAiGenIconBtn.textContent = "AI 生成中 (约3秒)...";
            try {
                const dataUrl = await generateCustomWowIconDataUrl(`cozy island skill charm representing ${name}`);
                this.dimFormIconUrl.value = dataUrl;
                this.dimFormIconPreview.src = dataUrl;
            } catch (err) {
                alert("AI 实时绘图今日免费额度暂满，可直接从下方 12 款 AI 精绘 3D 图标中点选使用。");
            } finally {
                this.dimAiGenIconBtn.disabled = false;
                this.dimAiGenIconBtn.textContent = "AI 实时生成魔兽风图标";
            }
        });

        this.rAiGenIconBtn.addEventListener("click", async () => {
            const title = document.getElementById("rFormTitle").value.trim() || "golden alliance treasure chest";
            this.rAiGenIconBtn.disabled = true;
            this.rAiGenIconBtn.textContent = "AI 生成中 (约3秒)...";
            try {
                const dataUrl = await generateCustomWowIconDataUrl(`epic treasure loot representing ${title}`);
                this.rFormIconUrl.value = dataUrl;
                this.rFormIconPreview.src = dataUrl;
            } catch (err) {
                alert("AI 实时绘图今日免费额度暂满，可直接从下方 12 款 AI 精绘魔兽图标中点选使用。");
            } finally {
                this.rAiGenIconBtn.disabled = false;
                this.rAiGenIconBtn.textContent = "AI 实时生成战利品图标";
            }
        });

        this.demoFanfareBtn.addEventListener("click", () => {
            this.sfx.playLevelUp();
            this.launchGoldenCelebration({
                questTitle: "艾泽拉斯英雄晋升 · 升级圣光号角仪式预览",
                pointsGained: 150,
                xpGained: 200,
                leveledUp: true,
                newLevel: this.state.hero.level,
                skillGains: { specialty: 5, physique: 4 }
            });
        });

        document.querySelectorAll(".wow-tab").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.sfx.playUiClick();
                this.switchTab(btn.dataset.tab);
            });
        });

        document.querySelectorAll(".filter-pill").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.questFilter = btn.dataset.qfilter;
                document.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
                this.selectedQuestId = "";
                this.renderQuestLog();
            });
        });

        this.historyMonthSelect.addEventListener("change", () => {
            this.selectedHistoryMonth = this.historyMonthSelect.value;
            this.selectedQuestId = "";
            this.renderQuestLog();
        });

        this.historySearchInput.addEventListener("input", () => {
            this.historySearchQuery = (this.historySearchInput.value || "").trim().toLowerCase();
            this.renderQuestLog();
        });

        this.vaultTypeSelect.addEventListener("change", () => {
            this.vaultFilterType = this.vaultTypeSelect.value;
            this.renderVault();
        });
        this.vaultMonthSelect.addEventListener("change", () => {
            this.vaultFilterMonth = this.vaultMonthSelect.value;
            this.renderVault();
        });
        this.vaultSearchInput.addEventListener("input", () => {
            this.vaultSearchQuery = (this.vaultSearchInput.value || "").trim().toLowerCase();
            this.renderVault();
        });

        const isMoveOrRotateKey = (code, key) => {
            if (["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
                return true;
            }
            const k = (key || "").toLowerCase();
            return ["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k);
        };

        window.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape") {
                this.closeAllModals();
                this.world3d?.clearMoveKeys();
                return;
            }
            const tag = (document.activeElement?.tagName || "").toLowerCase();
            if (["input", "textarea", "select"].includes(tag)) return;

            // Classic World of Warcraft "B" Hotkey to Open or Close Backpack! (a3ktc)
            if ((ev.key === "b" || ev.key === "B" || ev.code === "KeyB") && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
                ev.preventDefault();
                if (!ev.repeat) {
                    this.world3d?.clearMoveKeys();
                    this.toggleClassicBackpack();
                }
                return;
            }

            // Classic World of Warcraft "L" Hotkey to Toggle Quest Log!
            if ((ev.key === "l" || ev.key === "L") && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
                ev.preventDefault();
                if (!ev.repeat) {
                    this.world3d?.clearMoveKeys();
                    this.toggleClassicQuestLog();
                }
                return;
            }

            // Classic World of Warcraft Auto-Walk Hotkey (` / ~ / · / ～) — uvwve
            if (
                (ev.code === "Backquote" || ev.key === "`" || ev.key === "~" || ev.key === "·" || ev.key === "～") &&
                !ev.ctrlKey && !ev.metaKey && !ev.altKey
            ) {
                ev.preventDefault();
                if (!ev.repeat && this.activeTab === "camp" && this._isNoModalOpen() && this.world3d) {
                    const autoOn = this.world3d.toggleAutoWalk();
                    this.sfx.playUiClick();
                    this.showLootToast(
                        autoOn
                            ? "✦ 自动行走已开启（转动镜头即可转向，再按 · / ～ 或 W / S 停止）"
                            : "已停止自动行走"
                    );
                }
                return;
            }

            if (this.activeTab !== "camp" || !this._isNoModalOpen() || !this.world3d) return;

            // Hotkey G: Deploy Gatling Pea (机枪射手) right at protagonist's exact current standing spot (og70m)
            if (
                (ev.key === "g" || ev.key === "G" || ev.code === "KeyG") &&
                !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey
            ) {
                ev.preventDefault();
                this.deployGatlingPeaHere();
                return;
            }

            // Shift Key 2x Run Sprint Hold Support (s95te)
            if (ev.key === "Shift" || ev.code === "ShiftLeft" || ev.code === "ShiftRight") {
                this.world3d.setRunModeState({ shift: true });
                this._syncRunButtonUi();
                return;
            }

            // Spacebar Jump!
            if (ev.code === "Space" || ev.key === " ") {
                ev.preventDefault();
                if (!ev.repeat && this.world3d.triggerHeroJump()) {
                    this.sfx.playHeroJump(this.isMentorMode() ? "mentor" : "hero");
                }
                return;
            }

            // Continuous 60fps WASD / Arrow Movement + Q/E 360° Smooth Camera Rotation (Zero Auto-Repeat Stutter!)
            if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && isMoveOrRotateKey(ev.code, ev.key)) {
                ev.preventDefault();
                this.world3d.setMoveKeyState(ev.code || ev.key, true);
            }
        });

        window.addEventListener("keyup", (ev) => {
            if (this.world3d && (ev.key === "Shift" || ev.code === "ShiftLeft" || ev.code === "ShiftRight")) {
                this.world3d.setRunModeState({ shift: false });
                this._syncRunButtonUi();
            }
            if (this.world3d && isMoveOrRotateKey(ev.code, ev.key)) {
                this.world3d.setMoveKeyState(ev.code || ev.key, false);
            }
        });

        window.addEventListener("blur", () => {
            this.world3d?.clearMoveKeys();
        });

        window.addEventListener("paste", (ev) => {
            if (this.npcDialogModal.classList.contains("is-hidden")) return;
            const items = ev.clipboardData?.items;
            if (!items) return;
            const files = [];
            for (const it of items) {
                if (it.kind === "file") {
                    const f = it.getAsFile();
                    if (f) files.push(f);
                }
            }
            if (files.length > 0) {
                ev.preventDefault();
                this._stageProofFiles(files);
            }
        });

        this.closeNpcModalBtn.addEventListener("click", () => {
            this._npcClickLockUntil = Math.max(this._npcClickLockUntil || 0, Date.now() + 800);
            this.npcDialogModal.classList.add("is-hidden");
        });
        this.closeQuestFormBtn.addEventListener("click", () => this.questFormModal.classList.add("is-hidden"));
        this.cancelQuestFormBtn.addEventListener("click", () => this.questFormModal.classList.add("is-hidden"));
        this.closeDimFormBtn.addEventListener("click", () => this.dimensionFormModal.classList.add("is-hidden"));
        this.cancelDimFormBtn.addEventListener("click", () => this.dimensionFormModal.classList.add("is-hidden"));
        this.closeRewardFormBtn.addEventListener("click", () => this.rewardFormModal.classList.add("is-hidden"));
        this.cancelRewardFormBtn.addEventListener("click", () => this.rewardFormModal.classList.add("is-hidden"));
        if (this.closeHomeAttrMirrorBtn) {
            this.closeHomeAttrMirrorBtn.addEventListener("click", () => this.homeAttrMirrorModal.classList.add("is-hidden"));
        }
        if (this.homeMirrorDoneBtn) {
            this.homeMirrorDoneBtn.addEventListener("click", () => this.homeAttrMirrorModal.classList.add("is-hidden"));
        }
        if (this.homeMirrorFullTabBtn) {
            this.homeMirrorFullTabBtn.addEventListener("click", () => {
                this.homeAttrMirrorModal.classList.add("is-hidden");
                this.switchTab("skills");
            });
        }
        const closeSkillsBackToCampBtn = document.getElementById("closeSkillsBackToCampBtn");
        if (closeSkillsBackToCampBtn) {
            closeSkillsBackToCampBtn.addEventListener("click", () => {
                this.switchTab("camp");
            });
        }

        // Click blank area outside any modal panel to close it cleanly (drag-safe from inputs)
        for (const modalEl of [
            this.npcDialogModal,
            this.questFormModal,
            this.dimensionFormModal,
            this.rewardFormModal,
            this.backupModal,
            this.homeAttrMirrorModal,
            this.manualBookModal,
            this.wowQuestLogModal,
            this.wowCalendarModal,
            this.wowBackpackModal
        ]) {
            if (!modalEl) continue;
            let downTarget = null;
            modalEl.addEventListener("pointerdown", (ev) => {
                downTarget = ev.target;
            });
            modalEl.addEventListener("click", (ev) => {
                if (ev.target === modalEl && (downTarget === null || downTarget === modalEl)) {
                    modalEl.classList.add("is-hidden");
                    this._syncCornerBagButtonUi();
                }
                downTarget = null;
            });
        }

        this.questForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveQuestForm(); });
        this.dimensionForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveDimensionForm(); });
        this.rewardForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveRewardForm(); });

        this.backupMenuBtn.addEventListener("click", () => {
            this.world3d?.clearMoveKeys();
            this.backupModal.classList.remove("is-hidden");
        });
        this.closeBackupModalBtn.addEventListener("click", () => this.backupModal.classList.add("is-hidden"));
        this.exportBackupBtn.addEventListener("click", () => this._handleExportBackup());
        this.importBackupInput.addEventListener("change", () => this._handleImportBackup());

        this.closePreviewModalBtn.addEventListener("click", () => this.closeFilePreview());
        this.filePreviewModal.addEventListener("click", (ev) => {
            if (ev.target === this.filePreviewModal) this.closeFilePreview();
        });

        this.dismissCelebBtn.addEventListener("click", () => this.closeCelebration());
        this.celebrationOverlay.addEventListener("click", (ev) => {
            if (ev.target === this.celebrationOverlay) this.closeCelebration();
        });
    }

    async init() {
        this.state = await loadGameState();
        this.allVaultFiles = await getAllProofFiles();

        this.world3d = new CozyForestWorld3D({
            container: this.campStage,
            labelsLayer: this.world3dLabelsLayer,
            portalBtnEl: this.scenePortalBtn,
            bridgePortalBtnEl: this.bridgePortalBtn,
            homeDoorPortalBtnEl: this.homeDoorPortalBtn,
            onSelectNpc: (npcId) => this.openNpcInteraction(npcId),
            onZoneChange: (zone) => {
                const mapped = zone === "inn" ? "cabin" : (zone === "home" ? "home" : "yard");
                this.currentScene = mapped;
                this.campStage.dataset.scene = mapped;
                this.sfx.setZoneMusic(zone === "inn" ? "tavern" : "nature");
                this._renderAudioButtons();
                this.renderCamp();
            },
            onTriggerPortal: (targetScene) => {
                this.setScene(targetScene === "yard_from_bridge" ? "yard" : targetScene, { walkSmooth: true });
            },
            onHomeAction: (action, payload) => this._handleHomeAction(action, payload),
            onFootstep: ({ surface, isMounted }) => this.sfx.playFootstep(surface, isMounted),
            onSwimSplash: () => this.sfx.playSwimSplash(),
            onShapeshift: () => this.sfx.playDruidShapeshift(),
            isNpcInteractLocked: () => this.isNpcClickLocked(),
            initialGatlingPeaPose: this.state?.hero?.gatlingPeaPose || null,
            onGatlingPeaFire: ({ shots }) => {
                this.sfx.playGatlingPeaBurst(shots || 4);
                this.showLootToast("✦ 机枪射手四管齐射！（走到任意位置按 G 键或在背包使用【机枪射手植物卡】即可移到你站的位置）");
            },
            onToggleTigerMount: (mounted) => {
                if (mounted) {
                    this.sfx.playTigerRoar();
                    this.showLootToast("已骑上【迅捷暗夜装甲战虎】！移动速度大幅提升，可飞驰过桥巡游对岸空地与闪金镇！");
                } else {
                    this.showLootToast("已从【迅捷暗夜装甲战虎】下坐骑，战虎已停驻在过桥对岸自家空地。");
                }
                this.renderCamp();
            }
        });
        if (this.world3d.webglReady) {
            this.campStage.dataset.webgl = "1";
        }

        this._renderAudioButtons();
        this.renderAll();
        this._initWowMinimap();
        this._initVirtualControls();
    }

    _initVirtualControls() {
        // 1. Bottom-Left 360° Analog Virtual Movement Joystick with True Multi-Touch Identifier Isolation (pep6u)
        if (this.virtualJoyZone && this.virtualJoyKnob) {
            let joyTouchId = null;
            let joyMouseActive = false;
            const maxRadius = 36;

            const updateFromPoint = (clientX, clientY) => {
                const rect = this.virtualJoyZone.getBoundingClientRect();
                const cx = rect.left + rect.width * 0.5;
                const cy = rect.top + rect.height * 0.5;
                const dx = clientX - cx;
                const dy = clientY - cy;
                const dist = Math.hypot(dx, dy);
                const r = Math.min(maxRadius, dist);
                const ang = Math.atan2(dy, dx);
                const kx = Math.cos(ang) * r;
                const ky = Math.sin(ang) * r;
                this.virtualJoyKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
                this.world3d?.setVirtualJoystickVector(kx / maxRadius, ky / maxRadius);
            };

            const resetKnob = () => {
                joyTouchId = null;
                joyMouseActive = false;
                this.virtualJoyKnob.style.transform = "translate(0px, 0px)";
                this.world3d?.setVirtualJoystickVector(0, 0);
            };

            // Dedicated TouchEvent path: locks strictly onto the finger touch.identifier that pressed the joystick,
            // so a second finger tapping Jump/Mount or orbiting the 3D camera works 100% simultaneously!
            this.virtualJoyZone.addEventListener(
                "touchstart",
                (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    if (joyTouchId !== null) return;
                    const t = ev.changedTouches[0];
                    if (!t) return;
                    joyTouchId = t.identifier;
                    updateFromPoint(t.clientX, t.clientY);
                },
                { passive: false }
            );
            window.addEventListener(
                "touchmove",
                (ev) => {
                    if (joyTouchId === null) return;
                    for (let i = 0; i < ev.changedTouches.length; i++) {
                        const t = ev.changedTouches[i];
                        if (t.identifier === joyTouchId) {
                            ev.preventDefault();
                            updateFromPoint(t.clientX, t.clientY);
                            break;
                        }
                    }
                },
                { passive: false }
            );
            const onTouchFinish = (ev) => {
                if (joyTouchId === null) return;
                for (let i = 0; i < ev.changedTouches.length; i++) {
                    if (ev.changedTouches[i].identifier === joyTouchId) {
                        resetKnob();
                        break;
                    }
                }
            };
            window.addEventListener("touchend", onTouchFinish);
            window.addEventListener("touchcancel", onTouchFinish);

            // Desktop Mouse Drag path
            this.virtualJoyZone.addEventListener("mousedown", (ev) => {
                if (ev.button !== 0) return;
                ev.preventDefault();
                ev.stopPropagation();
                joyMouseActive = true;
                updateFromPoint(ev.clientX, ev.clientY);
            });
            window.addEventListener("mousemove", (ev) => {
                if (!joyMouseActive) return;
                updateFromPoint(ev.clientX, ev.clientY);
            });
            window.addEventListener("mouseup", () => {
                if (joyMouseActive) resetKnob();
            });
        }

        // 2. Bottom-Right Virtual Jump & Mount Buttons — Fire Immediately on touchstart / pointerdown
        // so tapping Jump with right thumb while holding Joystick with left thumb works 100% simultaneously (pep6u)!
        const bindInstantMultiTouchButton = (btn, handler) => {
            if (!btn) return;
            let lastFireMs = 0;
            let handledByDown = false;
            const fireNow = (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                handledByDown = true;
                const now = performance.now();
                if (now - lastFireMs < 85) return;
                lastFireMs = now;
                btn.classList.add("is-pressed");
                handler();
            };
            const clearPressed = () => btn.classList.remove("is-pressed");
            btn.addEventListener("touchstart", fireNow, { passive: false });
            btn.addEventListener("touchend", clearPressed);
            btn.addEventListener("touchcancel", clearPressed);
            btn.addEventListener("pointerdown", (ev) => {
                if (ev.pointerType === "touch") return; // already handled immediately on touchstart
                fireNow(ev);
            });
            btn.addEventListener("pointerup", clearPressed);
            btn.addEventListener("pointercancel", clearPressed);
            btn.addEventListener("click", (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                if (handledByDown) {
                    handledByDown = false;
                    return;
                }
                // Fallback strictly for keyboard Enter/Space accessibility or programmatic el.click()
                lastFireMs = performance.now();
                handler();
            });
        };

        bindInstantMultiTouchButton(this.virtualJumpBtn, () => {
            if (this.world3d?.triggerHeroJump()) {
                if (this.world3d.heroJumpStage >= 2) {
                    this.sfx.playDruidShapeshift?.() || this.sfx.playHeroJump(this.isMentorMode() ? "mentor" : "hero");
                } else {
                    this.sfx.playHeroJump(this.isMentorMode() ? "mentor" : "hero");
                }
            }
        });
        bindInstantMultiTouchButton(this.virtualMountBtn, () => {
            this.toggleHeroTigerMount();
        });
        bindInstantMultiTouchButton(this.cornerBagToggleBtn, () => {
            this.toggleClassicBackpack();
        });

        // 3. Virtual "跑" (Run = 2x Walk Speed) Button Next to Jump — Hybrid Tap-Toggle & Hold-Sprint (s95te)
        if (this.virtualRunBtn) {
            let lastRunPressMs = 0;
            let wasActiveBeforePress = false;
            let runHandledByDown = false;
            const onRunDown = (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                runHandledByDown = true;
                const now = performance.now();
                if (now - lastRunPressMs < 85) return;
                lastRunPressMs = now;
                this.virtualRunBtn.classList.add("is-pressed");
                this.sfx.playUiClick();
                wasActiveBeforePress = Boolean(this.world3d?.isRunModeActive());
                if (!wasActiveBeforePress) {
                    this.world3d?.setRunModeState({ toggled: true, held: true });
                } else {
                    this.world3d?.setRunModeState({ toggled: false, held: false });
                }
                this._syncRunButtonUi();
            };
            const onRunUp = () => {
                this.virtualRunBtn.classList.remove("is-pressed");
                const heldDuration = performance.now() - lastRunPressMs;
                if (!wasActiveBeforePress) {
                    if (heldDuration > 300) {
                        // Long hold-to-run: release returns cleanly to Walk speed
                        this.world3d?.setRunModeState({ toggled: false, held: false });
                    } else {
                        // Short tap: lock 2x Run toggle ON until tapped again
                        this.world3d?.setRunModeState({ toggled: true, held: false });
                    }
                }
                this._syncRunButtonUi();
            };
            this.virtualRunBtn.addEventListener("touchstart", onRunDown, { passive: false });
            this.virtualRunBtn.addEventListener("touchend", onRunUp);
            this.virtualRunBtn.addEventListener("touchcancel", onRunUp);
            this.virtualRunBtn.addEventListener("pointerdown", (ev) => {
                if (ev.pointerType === "touch") return;
                onRunDown(ev);
            });
            this.virtualRunBtn.addEventListener("pointerup", (ev) => {
                if (ev.pointerType === "touch") return;
                onRunUp();
            });
            this.virtualRunBtn.addEventListener("pointercancel", onRunUp);
            this.virtualRunBtn.addEventListener("click", (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                if (runHandledByDown) {
                    runHandledByDown = false;
                    return;
                }
                const next = !this.world3d?.isRunModeActive();
                this.world3d?.setRunModeState({ toggled: next, held: false });
                this._syncRunButtonUi();
            });
        }
    }

    _syncRunButtonUi() {
        if (!this.virtualRunBtn) return;
        const active = Boolean(this.world3d?.isRunModeActive());
        this.virtualRunBtn.classList.toggle("is-run-active", active);
        this.virtualRunBtn.setAttribute("aria-pressed", active ? "true" : "false");
    }

    _initWowMinimap() {
        if (!this.wowMinimapCanvas) return;

        if (this.wowMinimapZoomInBtn) {
            this.wowMinimapZoomInBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this._minimapZoomIdx = Math.max(0, this._minimapZoomIdx - 1);
                this._renderWowMinimapFrame();
            });
        }
        if (this.wowMinimapQuestBtn) {
            this.wowMinimapQuestBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (this.isMentorMode()) {
                    // hltcl ("导师和谁对话就是派发给谁"): walk to & talk with the closest NPC if nearby, else guide Mentor to click any NPC!
                    const nearestNpcId = this._findNearest3dNpcId(22.0);
                    if (nearestNpcId) {
                        this.approachAndInteractNpc(nearestNpcId);
                    } else {
                        this.showLootToast("请直接点击场景中任意一位 NPC 与之对话——导师和谁对话，任务即派发给谁！");
                    }
                } else {
                    this.toggleClassicQuestLog();
                }
            });
        }
        if (this.wowMinimapMusicBtn) {
            this.wowMinimapMusicBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.bgmToggleBtn?.click();
            });
        }
        if (this.wowMinimapZoomOutBtn) {
            this.wowMinimapZoomOutBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this._minimapZoomIdx = Math.min(this._minimapZoomSteps.length - 1, this._minimapZoomIdx + 1);
                this._renderWowMinimapFrame();
            });
        }
        if (this.wowSkyWeatherBadge) {
            this.wowSkyWeatherBadge.addEventListener("click", (e) => {
                e.stopPropagation();
                if (!this.world3d) return;
                this.world3d.setTimeOfDayHours((this.world3d.timeOfDayHours + 6.0) % 24.0);
                this.world3d.rollNaturalWeather();
                const env = this.world3d.getEnvironmentSnapshot();
                this.showLootToast(`天象流转：已步入【${env.phaseLabel} ${env.clockText} · ${env.weatherLabel}】（自然概率：30%雨 / 10%雪 / 1%大雾 / 10%多云 / 49%晴天）`);
                this._renderWowMinimapFrame();
            });
        }

        this.wowMinimapCanvas.addEventListener("click", (e) => {
            if (!this.world3d || !this.world3d.webglReady) return;
            const rect = this.wowMinimapCanvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const snap = this.world3d.getMinimapSnapshot();
            const halfSpan = this._minimapZoomSteps[this._minimapZoomIdx] || 84;
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            if (nx * nx + ny * ny > 1.02) return;
            const wx = snap.heroX + nx * halfSpan;
            const wz = snap.heroZ + ny * halfSpan;
            this.world3d.walkHeroToWorldXZ(wx, wz);
        });

        this._renderWowMinimapFrame();
        if (this._minimapTimer) clearInterval(this._minimapTimer);
        this._minimapTimer = setInterval(() => this._renderWowMinimapFrame(), 110);
    }

    _renderWowMinimapFrame() {
        if (!this.wowMinimapCanvas || !this.world3d || this.activeTab !== "camp") return;
        const ctx = this.wowMinimapCanvas.getContext("2d");
        if (!ctx) return;

        const snap = this.world3d.getMinimapSnapshot();
        if (this.wowMinimapZoneText && this.wowMinimapZoneText.textContent !== snap.zoneLabel) {
            this.wowMinimapZoneText.textContent = snap.zoneLabel;
        }
        if (this.wowSkyWeatherBadge && this.world3d.getEnvironmentSnapshot) {
            const env = this.world3d.getEnvironmentSnapshot();
            const pillText = `${env.celestialIcon} ${env.clockText} · ${env.weatherLabel}`;
            if (this.wowSkyWeatherBadge.textContent !== pillText) {
                this.wowSkyWeatherBadge.textContent = pillText;
            }
        }

        const W = this.wowMinimapCanvas.width;
        const H = this.wowMinimapCanvas.height;
        const cx = W * 0.5;
        const cy = H * 0.5;
        const R = Math.min(cx, cy) - 1;
        const halfSpan = this._minimapZoomSteps[this._minimapZoomIdx] || 84;
        const scale = R / halfSpan;

        const toX = (wx) => cx + (wx - snap.heroX) * scale;
        const toY = (wz) => cy + (wz - snap.heroZ) * scale;

        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();

        // 1. Elwynn Forest Topographic Grass Base
        const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, R);
        bgGrad.addColorStop(0, "#3f6e2c");
        bgGrad.addColorStop(1, "#2a4c1d");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle forest contour dots
        ctx.fillStyle = "rgba(22, 46, 14, 0.34)";
        const treeSeeds = [
            [-45, -6], [-18, -2], [18, -22], [28, -14], [62, -26],
            [-48, 38], [-6, 40], [26, 44], [52, 42], [72, 36], [-62, 72]
        ];
        for (const [tx, tz] of treeSeeds) {
            ctx.beginPath();
            ctx.arc(toX(tx), toY(tz), Math.max(2.2, 4.2 * scale), 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. East Wetlands Winding 3km Sandy Coast (x ~ 240) & Vast Swimmable Great Sea + Emerald Isle (520, 42)
        const sandX = toX(218);
        if (sandX < W) {
            ctx.fillStyle = "#bfa46f";
            ctx.fillRect(sandX, 0, W - sandX + 4, H);
        }
        const seaX = toX(240);
        if (seaX < W) {
            const seaGrad = ctx.createLinearGradient(seaX, 0, seaX + 56, 0);
            seaGrad.addColorStop(0, "#247ba0");
            seaGrad.addColorStop(0.35, "#155e8a");
            seaGrad.addColorStop(1, "#0c3c60");
            ctx.fillStyle = seaGrad;
            ctx.fillRect(seaX, 0, W - seaX + 4, H);

            ctx.strokeStyle = "rgba(224, 242, 254, 0.72)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(seaX + 1, 0);
            ctx.lineTo(seaX + 1, H);
            ctx.stroke();

            // Walkable Wetlands Emerald Isle at (520, 42)
            const isleX = toX(520);
            const isleY = toY(42);
            const isleR = Math.max(3.5, 68 * scale);
            ctx.beginPath();
            ctx.arc(isleX, isleY, isleR * 1.15, 0, Math.PI * 2);
            ctx.fillStyle = "#d4b47c";
            ctx.fill();
            ctx.beginPath();
            ctx.arc(isleX, isleY, isleR * 0.85, 0, Math.PI * 2);
            ctx.fillStyle = "#3b6c2b";
            ctx.fill();
        }

        // 3. 5x Wide Swimmable Crystalbrook River across the 10x Continent (-1650 .. +255m)
        const riverStep = halfSpan > 260 ? 36 : 12;
        ctx.beginPath();
        for (let wx = -1650; wx <= 255; wx += riverStep) {
            const rz = 16.0 + Math.sin(wx * 0.018) * 9.5 - 13.5;
            const px = toX(wx);
            const py = toY(rz);
            if (wx === -1650) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        for (let wx = 255; wx >= -1650; wx -= riverStep) {
            const rz = 16.0 + Math.sin(wx * 0.018) * 9.5 + 13.5;
            ctx.lineTo(toX(wx), toY(rz));
        }
        ctx.closePath();
        ctx.fillStyle = "#1b6ca0";
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.42)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // 3b. Canonical Swimmable Crystal Lake (水晶湖) East of Lion's Pride Inn (106, -38)
        ctx.save();
        ctx.translate(toX(106), toY(-38));
        ctx.scale(1.0, 0.72);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2.6, 30.0 * scale), 0, Math.PI * 2);
        ctx.restore();
        ctx.fillStyle = "#1b6ca0";
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.48)";
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // 4. Canonical World of Warcraft Goldshire 4-Way Crossroads & Elwynn Highways (r2arr)
        ctx.strokeStyle = "#b8965a";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(2.0, 4.4 * scale);
        const drawRoad = (pts) => {
            ctx.beginPath();
            pts.forEach(([rx, rz], idx) => {
                if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
                else ctx.lineTo(toX(rx), toY(rz));
            });
            ctx.stroke();
        };
        // NW Road -> Stormwind City
        drawRoad([[-1380, -1120], [-820, -680], [-360, -300], [-110, -96], [-42, -38], [-16, -15.2], [0.5, -9.8]]);
        // NE Road -> Northshire Abbey
        drawRoad([[165, -1380], [95, -760], [38, -280], [6, -92], [-1, -34], [0.5, -9.8]]);
        // East Road -> East Lion's Pride Inn Porch, Crystal Lake & Eastvale / Coast
        drawRoad([[0.5, -9.8], [26.0, -10.4], [58.0, -10.0], [106.0, -9.0], [176.0, -6.2], [232.0, -4.5]]);
        // West Street -> West Goldshire Cottage & Westfall
        drawRoad([[-16, -15.2], [-25.5, -11.8], [-58, -10.5], [-180, -14], [-520, -22], [-1380, -28]]);
        // South Road -> Coplanar Elwynn Bridge -> South-Bank Homestead "我的家" & Southern Highway
        drawRoad([[0.5, -9.8], [1.3, -4.6], [2.0, 0.58]]);
        drawRoad([[2.0, 31.42], [-3.5, 35.5], [-11.5, 39.8], [-20.0, 46.8]]);
        drawRoad([[2.4, 32.2], [10.0, 36.8], [18.0, 40.0], [85.0, 46.0], [230.0, 52.0]]);
        drawRoad([[10.0, 36.8], [14.0, 145.0], [-18.0, 420.0], [26.0, 860.0], [-12.0, 1380.0]]);

        // 5. Coplanar Elwynn Stone-Wood Bridge (x = -2.2..6.2, z = 0.58..31.42)
        const bx = toX(-2.3);
        const by = toY(0.58);
        const bw = Math.max(4.5, 8.6 * scale);
        const bh = Math.max(8, 30.84 * scale);
        ctx.fillStyle = "#8c5d32";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.3;
        ctx.strokeRect(bx, by, bw, bh);

        // 6. Canonical Goldshire Buildings & Landmarks (Pure WoW Cartography Roofs — No Text Boxes!)
        const drawBuildingRect = (x0, z0, x1, z1, fill, stroke) => {
            const px = toX(x0);
            const py = toY(z0);
            const pw = (x1 - x0) * scale;
            const ph = (z1 - z0) * scale;
            ctx.fillStyle = fill;
            ctx.fillRect(px, py, pw, ph);
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.2;
            ctx.strokeRect(px, py, pw, ph);
        };
        // East of Crossroads: 2x Lion's Pride Inn (43.8, 65.8)
        drawBuildingRect(2.5, -75.5, 39.2, -11.5, "#3b587c", "#e2c779");
        // Northwest of Crossroads: Goldshire Blacksmith Forge (41.6, 65.6)
        drawBuildingRect(-32.2, -29.2, -19.8, -18.2, "#4b5563", "#cbd5e1");
        // West Goldshire Town Green (cleanly separated from NW Blacksmith & 20m+ north of river!): Goldshire Two-Story Tradesman Cottage
        drawBuildingRect(-75.0, -47.8, -48.5, -17.2, "#74492d", "#d6b878");
        // South across Bridge: 2x South-Bank Manor Home ("我的家")
        drawBuildingRect(-44.5, 48.5, -11.8, 80.2, "#74492d", "#e2c779");
        // Northwest Stormwind Highway Entrance: Stone Guard Tower
        ctx.beginPath();
        ctx.arc(toX(-74.0), toY(-66.0), Math.max(3.2, 5.6 * scale), 0, Math.PI * 2);
        ctx.fillStyle = "#526071";
        ctx.fill();
        ctx.strokeStyle = "#e2c779";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Goldshire Crossroads Wishing Well
        ctx.beginPath();
        ctx.arc(toX(5.2), toY(-5.8), Math.max(1.8, 2.2 * scale), 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.stroke();

        // 7. Camera View Cone
        const lookAngle = Math.atan2(-Math.sin(snap.cameraYaw), -Math.cos(snap.cameraYaw));
        const coneGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 38);
        coneGrad.addColorStop(0, "rgba(254, 240, 138, 0.28)");
        coneGrad.addColorStop(1, "rgba(254, 240, 138, 0.0)");
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 38, lookAngle - 0.44, lookAngle + 0.44);
        ctx.closePath();
        ctx.fill();

        // 8. NPC Quest Markers (! / ?) on Minimap
        for (const npc of snap.npcs) {
            let nx = toX(npc.x);
            let ny = toY(npc.z);
            const dx = nx - cx;
            const dy = ny - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > R - 9) {
                nx = cx + (dx / dist) * (R - 9);
                ny = cy + (dy / dist) * (R - 9);
            }
            const isGold = npc.mode === "turnin" || npc.mode === "available" || npc.mode === "mentor_dispatch";
            ctx.beginPath();
            ctx.arc(nx, ny, 5.2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(18, 12, 5, 0.88)";
            ctx.fill();
            ctx.strokeStyle = isGold ? "#facc15" : "#cbd5e1";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.fillStyle = isGold ? "#fde047" : "#e2e8f0";
            ctx.font = "900 9px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const sym = npc.mode === "turnin" || npc.mode === "active"
                ? "?"
                : (npc.mode === "none" ? "•" : "!");
            ctx.fillText(sym, nx, ny + 0.5);
        }

        // 9. Rotating WoW Silver-Gold Player Direction Arrow at Center
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI - (snap.heroYaw || 0));
        ctx.beginPath();
        ctx.moveTo(0, -8.5);
        ctx.lineTo(5.6, 6.2);
        ctx.lineTo(0, 3.0);
        ctx.lineTo(-5.6, 6.2);
        ctx.closePath();
        ctx.fillStyle = snap.isSwimming ? "#7dd3fc" : "#fef08a";
        ctx.fill();
        ctx.strokeStyle = "#1c1206";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Inner Rim Vignette
        const rimGrad = ctx.createRadialGradient(cx, cy, R - 10, cx, cy, R);
        rimGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
        rimGrad.addColorStop(1, "rgba(8, 5, 2, 0.58)");
        ctx.fillStyle = rimGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.restore();
    }

    _isNoModalOpen() {
        return (
            this.npcDialogModal.classList.contains("is-hidden") &&
            this.questFormModal.classList.contains("is-hidden") &&
            this.dimensionFormModal.classList.contains("is-hidden") &&
            this.rewardFormModal.classList.contains("is-hidden") &&
            this.backupModal.classList.contains("is-hidden") &&
            (!this.homeAttrMirrorModal || this.homeAttrMirrorModal.classList.contains("is-hidden")) &&
            (!this.manualBookModal || this.manualBookModal.classList.contains("is-hidden")) &&
            (!this.wowQuestLogModal || this.wowQuestLogModal.classList.contains("is-hidden")) &&
            (!this.wowCalendarModal || this.wowCalendarModal.classList.contains("is-hidden")) &&
            (!this.wowBackpackModal || this.wowBackpackModal.classList.contains("is-hidden")) &&
            this.filePreviewModal.classList.contains("is-hidden") &&
            this.celebrationOverlay.classList.contains("is-hidden")
        );
    }

    closeAllModals() {
        this.npcDialogModal.classList.add("is-hidden");
        this.questFormModal.classList.add("is-hidden");
        this.dimensionFormModal.classList.add("is-hidden");
        this.rewardFormModal.classList.add("is-hidden");
        this.backupModal.classList.add("is-hidden");
        if (this.homeAttrMirrorModal) this.homeAttrMirrorModal.classList.add("is-hidden");
        if (this.manualBookModal) this.manualBookModal.classList.add("is-hidden");
        if (this.wowQuestLogModal) this.wowQuestLogModal.classList.add("is-hidden");
        if (this.wowCalendarModal) this.wowCalendarModal.classList.add("is-hidden");
        if (this.wowBackpackModal) this.wowBackpackModal.classList.add("is-hidden");
        this._syncCornerBagButtonUi();
        this.closeFilePreview();
        this.closeCelebration();
    }

    setTopFrameCollapsed(collapsed) {
        this.topCollapsed = Boolean(collapsed);
        if (this.topChromeFrame) {
            this.topChromeFrame.classList.toggle("is-collapsed", this.topCollapsed);
        }
        if (this.wowShell) {
            this.wowShell.dataset.topCollapsed = this.topCollapsed ? "1" : "0";
        }
        if (this.toggleTopFrameBtn) {
            this.toggleTopFrameBtn.textContent = this.topCollapsed ? "展开菜单 ▼" : "收起菜单 ▲";
        }
        this._scheduleStageResize();
    }

    setBottomFrameCollapsed(collapsed) {
        this.bottomCollapsed = Boolean(collapsed);
        if (this.npcQuickGrid) {
            this.npcQuickGrid.classList.toggle("is-collapsed", this.bottomCollapsed);
        }
        if (this.wowShell) {
            this.wowShell.dataset.bottomCollapsed = this.bottomCollapsed ? "1" : "0";
        }
        if (this.toggleBottomFrameBtn) {
            this.toggleBottomFrameBtn.textContent = this.bottomCollapsed ? "展开底部栏 ▲" : "收起底部栏 ▼";
        }
        this._scheduleStageResize();
    }

    _scheduleStageResize() {
        if (!this.world3d) return;
        requestAnimationFrame(() => this.world3d?.resize());
        setTimeout(() => this.world3d?.resize(), 250);
    }

    _renderAudioButtons() {
        const musicOn = !this.sfx.muted && (this.sfx.bgmPlaying || this.sfx.wantBgm);
        const label = this.sfx.getActiveMusicLabel();
        this.bgmToggleBtn.textContent = label;
        this.bgmToggleBtn.classList.toggle("is-music-on", musicOn);
        if (this.stageBgmQuickBtn) {
            this.stageBgmQuickBtn.textContent = label;
            this.stageBgmQuickBtn.classList.toggle("is-music-on", musicOn);
        }
        if (this.hudMusicSwitchBtn) {
            this.hudMusicSwitchBtn.classList.toggle("is-music-on", musicOn);
            this.hudMusicSwitchBtn.setAttribute("aria-pressed", musicOn ? "true" : "false");
        }
        if (this.hudMusicSwitchText) {
            this.hudMusicSwitchText.textContent = musicOn ? "音乐: 开" : "音乐: 关";
        }
        this.muteToggleBtn.textContent = this.sfx.muted ? "音效: 关" : "音效: 开";
    }

    setScene(sceneName, { spawnAtDoor = false, spawnFromBridge = false, walkSmooth = false } = {}) {
        const nextScene = (sceneName === "cabin" || sceneName === "home") ? sceneName : "yard";
        if (walkSmooth && this.world3d && this.world3d.webglReady) {
            const walked = this.world3d.setScene(nextScene, { spawnAtDoor, spawnFromBridge, walkSmooth: true });
            if (walked === "walking") {
                return;
            }
        }
        this.currentScene = nextScene;
        this.campStage.dataset.scene = nextScene;
        this.sfx.setZoneMusic(nextScene === "cabin" ? "tavern" : "nature");
        this._renderAudioButtons();
        if (this.world3d) {
            this.world3d.setScene(nextScene, { spawnAtDoor, spawnFromBridge, walkSmooth: false });
        }
        this.renderCamp();
    }

    async switchTab(tabName) {
        if (!this.tabViews[tabName]) return;
        this.world3d?.clearMoveKeys();
        this.activeTab = tabName;
        document.querySelectorAll(".wow-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.tab === tabName);
        });
        for (const [k, el] of Object.entries(this.tabViews)) {
            el.classList.toggle("is-hidden", k !== tabName);
        }
        if (tabName !== "camp" && this.topCollapsed) {
            // Keep top navigation visible when viewing sub-directories so user can switch tabs freely
            this.setTopFrameCollapsed(false);
        }
        if (tabName === "camp" && this.world3d) {
            this._scheduleStageResize();
        }
        if (tabName === "skills") this.renderSkills();
        if (tabName === "log") this.renderQuestLog();
        if (tabName === "vault") {
            this.allVaultFiles = await getAllProofFiles();
            this.renderVault();
        }
        if (tabName === "shop") this.renderShop();
    }

    renderAll() {
        this.renderHud();
        this.renderCamp();
        this.renderSkills();
        this.renderQuestLog();
        this.renderVault();
        this.renderShop();
        if (this.wowQuestLogModal && !this.wowQuestLogModal.classList.contains("is-hidden")) {
            this.renderClassicLQuestLog();
        }
        if (this.wowCalendarModal && !this.wowCalendarModal.classList.contains("is-hidden")) {
            this.renderWowCalendar();
        }
        if (this.wowBackpackModal && !this.wowBackpackModal.classList.contains("is-hidden")) {
            this.renderClassicBackpack();
        }
        this._syncRunButtonUi();
    }

    renderHud() {
        const h = this.state.hero;
        const isMentor = this.isMentorMode();
        const mentor = this.state.mentor || { name: "云端导师", title: "星界任务统御导师" };
        const neededXp = xpForNextLevel(h.level);
        const pct = Math.min(100, Math.round(((Number(h.xp) || 0) / neededXp) * 100));
        const totalSkillPts = (this.state.dimensions || []).reduce((acc, d) => acc + (Number(d.points) || 0), 0);
        const rankTitle = getHeroRankTitle(h.level);

        // Sync Top-Left Dual Protagonist Touch Avatar Switcher & Exclusive Mentor Dispatch Controls!
        if (this.wowShell) {
            this.wowShell.dataset.activeRole = isMentor ? "mentor" : "hero";
        }
        if (this.roleBtnHero) {
            this.roleBtnHero.classList.toggle("is-active", !isMentor);
        }
        if (this.roleBtnMentor) {
            this.roleBtnMentor.classList.toggle("is-active", isMentor);
        }
        if (this.topLeftHeroLvOrb) {
            this.topLeftHeroLvOrb.textContent = String(h.level || 1);
        }
        if (this.openCreateQuestBtn) {
            this.openCreateQuestBtn.classList.toggle("is-hidden", !isMentor);
        }
        if (this.stageMentorDispatchBtn) {
            this.stageMentorDispatchBtn.classList.toggle("is-hidden", !isMentor);
        }
        // Strict Mentor Rule (es7o2): Cloud Mentor has NO do-quest interface, ONLY Create Quest interface!
        if (this.openLQuestLogBtn) {
            this.openLQuestLogBtn.classList.toggle("is-hidden", isMentor);
        }
        const logTabBtn = document.querySelector('.wow-tab[data-tab="log"]');
        if (logTabBtn) {
            logTabBtn.classList.toggle("is-hidden", isMentor);
        }
        if (isMentor && this.activeTab === "log") {
            this.activeTab = "camp";
            if (this.tabViews.log) this.tabViews.log.classList.add("is-hidden");
            if (this.tabViews.camp) this.tabViews.camp.classList.remove("is-hidden");
        }
        if (isMentor && this.wowQuestLogModal && !this.wowQuestLogModal.classList.contains("is-hidden")) {
            this.wowQuestLogModal.classList.add("is-hidden");
        }
        if (isMentor && this.npcDialogModal && !this.npcDialogModal.classList.contains("is-hidden")) {
            this.npcDialogModal.classList.add("is-hidden");
        }
        if (this.logNewQuestBtn) {
            this.logNewQuestBtn.classList.toggle("is-hidden", !isMentor);
        }
        if (this.lLogNewQuestBtn) {
            this.lLogNewQuestBtn.classList.toggle("is-hidden", !isMentor);
        }
        if (this.heroNoCreateHint) {
            this.heroNoCreateHint.classList.toggle("is-hidden", isMentor);
        }

        if (isMentor) {
            if (this.heroAvatarImg) {
                this.heroAvatarImg.src = ASSET_ICONS.mentorAvatar;
                this.heroAvatarImg.alt = mentor.name || "云端导师";
            }
            this.heroLevelBadge.textContent = "师";
            this.heroNameText.textContent = mentor.name || "云端导师";
            this.heroRankBadge.textContent = `${mentor.title || "星界任务统御导师"} · 可向各 NPC 派发任务`;
            this.xpBarFill.style.width = "100%";
            this.xpBarLabel.textContent = `专属能力：向各驻地 NPC 派发委托（共 ${this.state.quests.length} 项）`;
        } else {
            if (this.heroAvatarImg) {
                this.heroAvatarImg.src = ASSET_ICONS.heroAvatar;
                this.heroAvatarImg.alt = h.name || "奥术大法师";
            }
            this.heroLevelBadge.textContent = String(h.level || 1);
            this.heroNameText.textContent = h.name || "奥术大法师";
            this.heroRankBadge.textContent = `${rankTitle} · 主角执行模式`;
            this.xpBarFill.style.width = `${pct}%`;
            this.xpBarLabel.textContent = `XP ${h.xp || 0} / ${neededXp}`;
        }

        this.pointsBalanceText.textContent = String(h.points || 0);
        this.totalSkillPtsText.textContent = String(totalSkillPts);

        const activeQuests = this.state.quests.filter((q) => q.status === "active");
        const completedQuests = this.state.quests.filter((q) => q.status === "completed");
        const readyTurnIn = activeQuests.filter((q) => isQuestObjectivesAllDone(q));
        const affordableRewards = this.state.rewards.filter(
            (r) => (r.stock === -1 || r.stock > 0) && Number(h.points) >= Number(r.cost)
        );

        this.completedTotalText.textContent = String(completedQuests.length);
        this.campTurnInBadge.textContent = String(readyTurnIn.length || activeQuests.length);
        this.activeQuestCountBadge.textContent = String(activeQuests.length);
        this.dimensionsCountBadge.textContent = String((this.state.dimensions || []).length);
        this.vaultFilesCountBadge.textContent = String(this.allVaultFiles.length);
        this.affordableCountBadge.textContent = String(affordableRewards.length);

        // Sync top summary banner in "查看我的属性" directory
        if (this.attrHeroName) {
            this.attrHeroName.textContent = h.name || "奥术大法师";
            this.attrHeroTitle.textContent = rankTitle;
            this.attrCardLevel.textContent = `Lv.${h.level || 1}`;
            this.attrCardBells.textContent = `${h.points || 0} 金`;
            this.attrCardQuests.textContent = String(completedQuests.length);
            this.attrCardTotalSkill.textContent = String(totalSkillPts);
        }
    }

    /* ================= Directory 1: Creek Courtyard ⇄ Cozy Cabin Stage & 3 Location-Bound NPCs ================= */

    renderCamp() {
        this.campStage.dataset.scene = this.currentScene;
        this.npcQuickGrid.innerHTML = "";

        const isYard = this.currentScene === "yard";
        const isCabin = this.currentScene === "cabin";
        const isHome = this.currentScene === "home";

        this.switchYardBtn.className = isYard ? "wow-btn-crimson wow-btn-sm" : "wow-btn-stone wow-btn-sm";
        this.switchCabinBtn.className = isCabin ? "wow-btn-crimson wow-btn-sm" : "wow-btn-stone wow-btn-sm";
        if (this.switchHomeBtn) {
            this.switchHomeBtn.className = isHome ? "wow-btn-crimson wow-btn-sm" : "wow-btn-stone wow-btn-sm";
        }

        const activeQuests = this.state.quests.filter((q) => q.status === "active");
        const cabinQuests = activeQuests.filter((q) => q.npcId === "commander");
        const yardQuests = activeQuests.filter((q) => q.npcId === "loremaster");

        if (isYard) {
            if (this.sceneHintPill) this.sceneHintPill.textContent = "";
            this.scenePortalLabel.textContent = "狮王之傲旅店";
            this.scenePortalBadge.textContent = String(cabinQuests.length);
            this.scenePortalBadge.classList.toggle("is-hidden", cabinQuests.length === 0);
        } else if (isHome) {
            if (this.sceneHintPill) this.sceneHintPill.textContent = "";
            this.scenePortalLabel.textContent = "走出家门到院子空地";
            this.scenePortalBadge.textContent = String(activeQuests.length);
            this.scenePortalBadge.classList.toggle("is-hidden", activeQuests.length === 0);
        } else {
            if (this.sceneHintPill) this.sceneHintPill.textContent = "";
            this.scenePortalLabel.textContent = "返回闪金镇";
            this.scenePortalBadge.textContent = String(yardQuests.length);
            this.scenePortalBadge.classList.toggle("is-hidden", yardQuests.length === 0);
        }

        const ownsTiger = Boolean(this.state.hero.ownsTigerMount);
        const isMounted = Boolean(this.world3d?.isHeroMountedOnTiger && isYard);
        if (this.toggleTigerMountBtn) {
            this.toggleTigerMountBtn.classList.toggle("is-hidden", !ownsTiger);
            const span = this.toggleTigerMountBtn.querySelector("span");
            if (span) {
                span.textContent = isMounted ? "下战虎" : "骑乘战虎";
            }
        }

        const npcStatusList = [];
        const isMentor = this.isMentorMode();

        for (const npc of NPCS) {
            const npcQuests = activeQuests.filter((q) => q.npcId === npc.id);
            const readyQuests = npcQuests.filter((q) => isQuestObjectivesAllDone(q));

            let markerMode = isMentor ? "excl" : "none";
            let subStatus = isMentor ? "可派发任务" : "";
            let cardDesc = npc.roleTag;

            if (npc.id === "quartermaster") {
                const canBuy = this.state.rewards.filter(
                    (r) => (r.stock === -1 || r.stock > 0) && this.state.hero.points >= r.cost
                ).length;
                if (isMentor) {
                    markerMode = "gift";
                    subStatus = "点击上架礼物奖赏";
                    cardDesc = "云端导师点击可在军需官处上架新的礼物奖赏";
                } else if (readyQuests.length > 0) {
                    markerMode = "turnin";
                    subStatus = `待交付 ${readyQuests.length}`;
                    cardDesc = `${readyQuests.length} 项委托待交付`;
                } else if (npcQuests.length > 0) {
                    markerMode = "silver";
                    subStatus = `进行中 ${npcQuests.length}`;
                    cardDesc = `${npcQuests.length} 项委托进行中`;
                } else {
                    markerMode = "gift";
                    subStatus = canBuy > 0 ? `可兑 ${canBuy}` : (npc.guildTitle || "");
                    cardDesc = canBuy > 0 ? `可兑 ${canBuy} 项战利品` : "战利品军需官";
                }
            } else if (isMentor) {
                markerMode = "excl";
                subStatus = npcQuests.length > 0 ? `已派 ${npcQuests.length} · 点击派发` : "点击对话派发";
                cardDesc = npcQuests.length > 0 ? `当前驻有 ${npcQuests.length} 项任务 · 可继续派发` : "云端导师可向此 NPC 派发新任务";
            } else if (readyQuests.length > 0) {
                markerMode = "turnin";
                subStatus = `待交付 ${readyQuests.length}`;
                cardDesc = `${readyQuests.length} 项委托待交付`;
            } else if (npcQuests.length > 0) {
                markerMode = "silver";
                subStatus = `进行中 ${npcQuests.length}`;
                cardDesc = `${npcQuests.length} 项委托进行中`;
            } else {
                markerMode = "none";
                subStatus = npc.guildTitle || "";
                cardDesc = "暂无任务（切换云端导师可派发）";
            }

            npcStatusList.push({
                id: npc.id,
                name: npc.name,
                subStatus,
                markerMode
            });

            // Quick jump directory cards below the 3D viewport (only when in Goldshire / Tavern; Home shows Home interactive cards!)
            if (isHome) continue;

            const card = document.createElement("div");
            card.className = "npc-quick-card";
            const cImg = document.createElement("img");
            cImg.src = npc.avatar;
            cImg.alt = npc.name;

            const cInfo = document.createElement("div");
            cInfo.className = "npc-quick-info";
            const locChip = document.createElement("span");
            locChip.className = "npc-loc-chip";
            locChip.textContent = `${npc.locationBadge} · ${npc.roleTag}`;
            const cTitle = document.createElement("h3");
            cTitle.textContent = npc.name;
            const cDesc = document.createElement("p");
            cDesc.textContent = cardDesc;
            cInfo.append(locChip, cTitle, cDesc);

            const actWrap = document.createElement("div");
            actWrap.className = "npc-card-actions";

            if (isMentor) {
                const dispatchBtn = document.createElement("button");
                dispatchBtn.type = "button";
                dispatchBtn.className = "wow-btn-crimson wow-btn-sm";
                dispatchBtn.textContent = "✦ 走过去派发任务";
                dispatchBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));
                actWrap.appendChild(dispatchBtn);
            } else if (npc.id === "quartermaster" && npcQuests.length === 0) {
                const cBtn = document.createElement("button");
                cBtn.type = "button";
                cBtn.className = "wow-btn-gold wow-btn-sm";
                cBtn.textContent = "登哨塔兑宝物";
                cBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));
                actWrap.appendChild(cBtn);
            } else if (npcQuests.length > 0) {
                const walkBtn = document.createElement("button");
                walkBtn.type = "button";
                walkBtn.className = "wow-btn-stone wow-btn-sm";
                walkBtn.textContent = `走过去交付 (${npcQuests.length})`;
                walkBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));

                const quickBtn = document.createElement("button");
                quickBtn.type = "button";
                quickBtn.className = "wow-btn-gold wow-btn-sm";
                quickBtn.textContent = npcQuests.length === 1 ? "快捷交付" : "选任务快捷交付";
                quickBtn.title = "免传照片、截图或文件，直接按派发时锁定的奖励一键交付";
                quickBtn.addEventListener("click", () => {
                    if (npcQuests.length === 1) {
                        this.stagedProofs = [];
                        this._completeQuestTurnIn(npcQuests[0]);
                    } else {
                        this.openNpcInteraction(npc.id);
                    }
                });
                actWrap.append(walkBtn, quickBtn);
            } else {
                const visitBtn = document.createElement("button");
                visitBtn.type = "button";
                visitBtn.className = "wow-btn-stone wow-btn-sm";
                visitBtn.textContent = "前往驻地";
                visitBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));
                actWrap.appendChild(visitBtn);
            }

            card.append(cImg, cInfo, actWrap);
            this.npcQuickGrid.appendChild(card);
        }

        if (isHome) {
            this._renderHomeQuickCards();
        }

        if (this.world3d) {
            const h = this.state.hero;
            const mentorName = this.state.mentor?.name || "云端导师";
            const heroName = h.name || "奥术大法师";
            const rankSub = isMentor
                ? "星界任务统御导师"
                : (this.world3d.isHeroLyingOnChair ? "休憩中" : getHeroRankTitle(h.level));
            if (this.wowMinimapQuestBtn) {
                this.wowMinimapQuestBtn.textContent = isMentor ? "派" : "任";
                this.wowMinimapQuestBtn.title = isMentor ? "云端导师：派发新任务" : "打开任务日志 (L)";
            }
            if (this.virtualMountBtn) {
                this.virtualMountBtn.classList.toggle("is-hidden", !h.ownsTigerMount || this.currentScene !== "yard");
            }
            this.world3d.syncState({
                heroTitleText: isMentor ? mentorName : heroName,
                heroGuildText: rankSub,
                activeRole: isMentor ? "mentor" : "hero",
                npcStatusList,
                ownsTigerMount: Boolean(h.ownsTigerMount)
            });
        }
    }

    toggleHeroTigerMount(forceMount = null) {
        if (!this.state.hero.ownsTigerMount) return;
        if (this.activeTab !== "camp") {
            this.switchTab("camp");
        }
        if (this.currentScene !== "yard") {
            const fromHome = this.currentScene === "home";
            this.setScene("yard", { spawnFromBridge: fromHome });
        }
        if (!this.world3d) return;
        const nextMounted = forceMount !== null ? Boolean(forceMount) : !this.world3d.isHeroMountedOnTiger;
        this.world3d.setTigerMountState({ owned: true, mounted: nextMounted });
        if (nextMounted) {
            this.sfx.playTigerRoar();
            this.showLootToast("已召唤并骑上【迅捷暗夜装甲战虎】！快在闪金镇与过桥对岸空地尽情驰骋吧！");
        } else {
            this.showLootToast("已从【迅捷暗夜装甲战虎】下坐骑，战虎停驻在过桥对岸自家空地。");
        }
        this.renderCamp();
    }

    _renderHomeQuickCards() {
        const h = this.state.hero;
        const isLying = Boolean(this.world3d?.isHeroLyingOnChair);
        const petCount = Number(h.catPetCount) || 0;
        const rareCount = Number(h.catRareMeowCount) || 0;
        const totalSkillPts = (this.state.dimensions || []).reduce((acc, d) => acc + (Number(d.points) || 0), 0);

        const homeCards = [
            {
                key: "calendar",
                icon: ASSET_ICONS.chroniclerAvatar || "/apps/wow-quest-log/assets/npc-chronicler.webp",
                loc: "我的家·红篷木轮记事小摊",
                title: "博丁 <每日记事>",
                desc: "打开魔兽原版月历页面，记录并查看每天做了什么事情！",
                btnText: "打开每日日历",
                btnClass: "wow-btn-gold wow-btn-sm"
            },
            {
                key: "attributes",
                icon: ASSET_ICONS.skills.vision,
                loc: "我的家·奥术星盘魔镜台",
                title: "查看我的属性",
                desc: `当前 Lv.${h.level || 1} · 全维属性总计 ${totalSkillPts} 点`,
                btnText: "走过去看属性",
                btnClass: "wow-btn-crimson wow-btn-sm"
            },
            {
                key: "chair",
                icon: ASSET_ICONS.rewards.rw_1,
                loc: "我的家·东侧卧室",
                title: "雕花橡木大床",
                desc: isLying ? "你正笔直平躺在雕花大床上休息 Zzz" : "走过去笔直平躺在松软大床上放松片刻",
                btnText: isLying ? "从大床起身" : "去大床躺下",
                btnClass: isLying ? "wow-btn-stone wow-btn-sm" : "wow-btn-gold wow-btn-sm"
            },
            {
                key: "cat",
                icon: "/apps/wow-quest-log/assets/icon-reward-tiger.webp",
                loc: "我的家·荆棘谷白虎之王",
                title: "虎王邦加拉什",
                desc: petCount > 0
                    ? `已抚摸 ${petCount} 次 · 触发王者虎啸 ${rareCount} 次`
                    : "抚摸虎王邦加拉什会仰首发出威严的魔兽原版老虎咆哮！",
                btnText: "摸摸邦加拉什",
                btnClass: "wow-btn-gold wow-btn-sm"
            }
        ];

        for (const item of homeCards) {
            const card = document.createElement("div");
            card.className = "npc-quick-card";
            const cImg = document.createElement("img");
            cImg.src = item.icon;
            cImg.alt = item.title;

            const cInfo = document.createElement("div");
            cInfo.className = "npc-quick-info";
            const locChip = document.createElement("span");
            locChip.className = "npc-loc-chip";
            locChip.textContent = item.loc;
            const cTitle = document.createElement("h3");
            cTitle.textContent = item.title;
            const cDesc = document.createElement("p");
            cDesc.textContent = item.desc;
            cInfo.append(locChip, cTitle, cDesc);

            const actWrap = document.createElement("div");
            actWrap.className = "npc-card-actions";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = item.btnClass;
            btn.dataset.homeQuickBtn = item.key;
            btn.textContent = item.btnText;
            btn.addEventListener("click", () => {
                if (this.world3d && this.world3d.webglReady) {
                    this.world3d.walkToAndInteractHomeProp(item.key);
                } else {
                    this._handleHomeAction(item.key, { isLying: !isLying });
                }
            });
            actWrap.appendChild(btn);

            card.append(cImg, cInfo, actWrap);
            this.npcQuickGrid.appendChild(card);
        }
    }

    async _handleHomeAction(action, payload = {}) {
        if (action === "calendar") {
            this.sfx.playQuestOpen();
            this.openWowCalendarModal();
            return;
        }
        if (action === "attributes") {
            this.sfx.playQuestOpen();
            this.openHomeAttributesMirror();
            return;
        }
        if (action === "chair") {
            const lying = payload?.isLying !== false;
            this.sfx.playChairRelax(lying);
            this.renderCamp();
            this.showLootToast(
                lying
                    ? "已在自家雕花橡木大床笔直躺平休息（点击地面、按方向键或再点大床即可起身）"
                    : "已从雕花橡木大床精神饱满地起身！"
            );
            return;
        }
        if (action === "cat") {
            const meowRes = this.sfx.rollAndPlayCatMeow();
            const h = this.state.hero;
            h.catPetCount = (Number(h.catPetCount) || 0) + 1;
            if (meowRes.isRare) {
                h.catRareMeowCount = (Number(h.catRareMeowCount) || 0) + 1;
            }
            const subText = `已摸 ${h.catPetCount} 次 · 王者虎啸 ${h.catRareMeowCount || 0} 次`;
            if (this.world3d) {
                this.world3d.triggerPetCatFeedback({
                    bubbleText: meowRes.bubble,
                    isRare: meowRes.isRare,
                    subStatusText: subText
                });
            }
            this.renderCamp();
            this.showLootToast(meowRes.label);
            await saveGameState(this.state);
        }
    }

    openHomeAttributesMirror() {
        this.world3d?.clearMoveKeys();
        if (!this.homeAttrMirrorModal) {
            this.switchTab("skills");
            return;
        }
        const h = this.state.hero;
        const dims = this.state.dimensions || [];
        const completedCount = this.state.quests.filter((q) => q.status === "completed").length;
        const totalSkillPts = dims.reduce((acc, d) => acc + (Number(d.points) || 0), 0);

        this.homeMirrorHeroName.textContent = `${h.name || "奥术大法师"} · 角色属性`;
        this.homeMirrorHeroRank.textContent = `等级 ${h.level || 1}  ${getHeroRankTitle(h.level)}`;

        this.homeMirrorStatsRow.innerHTML = `
            <div class="wow-classic-stat-row"><span>英雄等级</span><strong>Lv.${h.level || 1}</strong></div>
            <div class="wow-classic-stat-row"><span>持有金</span><strong>${h.points || 0} 金</strong></div>
            <div class="wow-classic-stat-row"><span>已完成任务</span><strong>${completedCount}</strong></div>
            <div class="wow-classic-stat-row"><span>属性总点数</span><strong>${totalSkillPts}</strong></div>
        `;

        this.homeMirrorDimsList.innerHTML = "";
        for (const dim of dims) {
            const pts = Number(dim.points) || 0;
            const lv = Math.floor(pts / 20) + 1;
            const inLvPts = pts % 20;
            const pct = Math.min(100, Math.round((inLvPts / 20) * 100));
            const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;

            const card = document.createElement("div");
            card.className = "wow-classic-skill-item";
            card.innerHTML = `
                <div class="wow-classic-skill-head">
                    <span style="display:inline-flex;align-items:center;gap:6px;">
                        <img src="${iconSrc}" alt="" style="width:20px;height:20px;border-radius:3px;border:1px solid #4a2e10;object-fit:cover;" />
                        <span>${dim.name}</span>
                        <span style="font-size:11.5px;color:#5c3208;">(等级 ${lv})</span>
                    </span>
                    <span style="font-size:12px;color:#3b1e06;">总计 ${pts}</span>
                </div>
                <div class="wow-classic-skill-bar-outer">
                    <div class="wow-classic-skill-bar-fill" style="width:${pct}%;"></div>
                    <span class="wow-classic-skill-bar-text">${inLvPts} / 20</span>
                </div>
            `;
            this.homeMirrorDimsList.appendChild(card);
        }

        this._renderAstrolabeCanvas(dims, this.homeAstrolabeCanvas, 84);
        this.homeAttrMirrorModal.classList.remove("is-hidden");
    }

    approachAndInteractNpc(npcId, preselectQuestId = "") {
        if (!preselectQuestId && this.isNpcClickLocked()) {
            return false;
        }
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return false;
        if (this.activeTab !== "camp") {
            this.switchTab("camp");
        }
        if (this.world3d && this.world3d.webglReady) {
            const entry = this.world3d.npcEntries.get(npc.id);
            if (entry) {
                this.world3d.walkHeroToPoint(entry.approachPos, () => {
                    this.openNpcInteraction(npc.id, preselectQuestId);
                });
                return true;
            }
        }
        return this.openNpcInteraction(npc.id, preselectQuestId);
    }

    _findNearest3dNpcId(maxDist = 24.0) {
        if (!this.world3d || !this.world3d.npcEntries) return "";
        const hx = this.world3d.heroPos.x;
        const hz = this.world3d.heroPos.z;
        const curZone = this.world3d.activeBuildingZone;
        let bestId = "";
        let bestD = maxDist;
        for (const entry of this.world3d.npcEntries.values()) {
            if (entry.indoorZone && entry.indoorZone !== curZone) continue;
            if (!entry.indoorZone && curZone !== "yard") continue;
            const d = Math.hypot(hx - entry.group.position.x, hz - entry.group.position.z);
            if (d < bestD) {
                bestD = d;
                bestId = entry.id;
            }
        }
        return bestId;
    }

    openNpcInteraction(npcId, preselectQuestId = "", { openedFromQuestLog = false, skipOpenSfx = false } = {}) {
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return false;

        // STRICT 3-SECOND ANTI-MISFIRE LOCK (tcebt + veacp: 点击npc打开面板后，在3秒内无法再次打开，避免误触)
        if (!openedFromQuestLog) {
            if (this.isNpcClickLocked()) {
                return false;
            }
            this._npcClickLockUntil = Date.now() + 3000;
        }

        this.world3d?.clearMoveKeys();

        // STRICT RULE (336qv + hltcl):
        // - 云端导师与军需官对话为上架新的礼物奖赏 (336qv)
        // - 云端导师与其他任何 NPC 对话就是直接派发任务给谁 (hltcl)
        if (this.isMentorMode()) {
            this.npcDialogModal.classList.add("is-hidden");
            if (npc.id === "quartermaster") {
                if (!skipOpenSfx) this.sfx.playQuestOpen();
                this.openRewardForm();
                return true;
            }
            if (!skipOpenSfx) this.sfx.playQuestOpen();
            this.openQuestForm({ defaultNpcId: npc.id, lockedToTalkedNpc: true });
            return true;
        }

        if (!skipOpenSfx) {
            this.sfx.playQuestOpen();
        }
        this.activeNpcModalId = npc.id;
        this._openedNpcFromQuestLog = Boolean(openedFromQuestLog);
        this.stagedProofs = [];

        this.npcModalAvatar.src = npc.avatar;
        this.npcModalName.textContent = npc.name;
        if (this.npcModalLocBadge) {
            this.npcModalLocBadge.textContent = npc.locationBadge;
        }

        const directQuest = preselectQuestId
            ? this.state.quests.find((q) => q.id === preselectQuestId)
            : null;

        if (directQuest) {
            this.activeTurnInQuestId = directQuest.id;
            this._renderClassicQuestDetailParchment(npc, directQuest);
            this.npcDialogModal.classList.remove("is-hidden");
            return;
        }

        if (npc.id === "quartermaster") {
            this.npcModalQuote.textContent = npc.greetingIdle;
            this._renderTreeSquirrelGiftDialog(npc);
            this.npcDialogModal.classList.remove("is-hidden");
            return;
        }

        const npcActiveQuests = this.state.quests.filter(
            (q) => q.status === "active" && q.npcId === npc.id
        );

        this.activeTurnInQuestId = npcActiveQuests[0]?.id || "";
        this._renderClassicNpcGossipParchment(npc, npcActiveQuests);
        this.npcDialogModal.classList.remove("is-hidden");
    }

    _setNpcFooterButtons(buttons, rightOnly = false) {
        if (!this.npcClassicFooter) return;
        this.npcClassicFooter.innerHTML = "";
        this.npcClassicFooter.classList.toggle("is-right-only", rightOnly);
        for (const cfg of buttons) {
            const btn = document.createElement("button");
            btn.type = "button";
            if (cfg.id) btn.id = cfg.id;
            btn.className = "wow-classic-red-btn";
            btn.textContent = cfg.label;
            btn.disabled = Boolean(cfg.disabled);
            btn.addEventListener("click", cfg.onClick);
            this.npcClassicFooter.appendChild(btn);
        }
    }

    _renderTreeSquirrelGiftDialog(npc) {
        this.npcDialogBody.innerHTML = "";
        const curPoints = Number(this.state.hero.points) || 0;
        const isMentor = this.isMentorMode();
        const npcActiveQuests = this.state.quests.filter((q) => q.status === "active" && q.npcId === npc.id);

        const greetP = document.createElement("p");
        greetP.className = "wow-gossip-greeting";
        greetP.textContent = isMentor
            ? `恭迎${this.state.mentor?.name || "云端导师"}！您可向老铜须驻守的古树哨塔派发里程碑委托，或检视军需宝库（主角当前持有：${curPoints} 金）。`
            : `${npc.greetingIdle}（当前持有：${curPoints} 金）`;
        this.npcDialogBody.appendChild(greetP);

        const opts = document.createElement("div");
        opts.className = "wow-gossip-options";

        // Active quests dispatched by Cloud Mentor to Quartermaster Bronzebeard
        npcActiveQuests.forEach((q, idx) => {
            const ready = isQuestObjectivesAllDone(q);
            const rowBtn = document.createElement("button");
            rowBtn.type = "button";
            rowBtn.className = "wow-gossip-option-btn" + (idx === 0 ? " is-highlighted" : "");
            const sym = document.createElement("span");
            sym.className = "wow-gossip-sym " + (ready ? "is-turnin" : "is-silver");
            sym.textContent = "?";
            const txt = document.createElement("span");
            txt.textContent = `${q.title} （${RARITY_LABELS[q.rarity] || "委托"}）`;
            rowBtn.append(sym, txt);
            rowBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.activeTurnInQuestId = q.id;
                this.stagedProofs = [];
                this._renderClassicQuestDetailParchment(npc, q);
            });
            opts.appendChild(rowBtn);
        });

        // ONLY Cloud Mentor can dispatch a quest to this NPC!
        if (isMentor) {
            const dispatchOpt = document.createElement("button");
            dispatchOpt.type = "button";
            dispatchOpt.className = "wow-gossip-option-btn is-highlighted";
            dispatchOpt.style.marginBottom = "6px";
            dispatchOpt.innerHTML = `<span class="wow-gossip-sym is-excl">!</span><span>✦ 云端导师：向【${npc.name}】派发新任务...</span>`;
            dispatchOpt.addEventListener("click", () => {
                this.npcDialogModal.classList.add("is-hidden");
                this.openQuestForm({ defaultNpcId: npc.id });
            });
            opts.appendChild(dispatchOpt);
        }

        for (const rw of this.state.rewards) {
            const isOwnedTiger = rw.id === "rw_tiger_mount" && Boolean(this.state.hero.ownsTigerMount);
            const soldOut = rw.stock === 0 && !isOwnedTiger;
            const canAfford = !soldOut && curPoints >= rw.cost;
            const iconSrc = rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default;

            const row = document.createElement("div");
            row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:4px;background:rgba(66,38,10,0.12);border:1px solid rgba(92,54,18,0.32);";
            row.innerHTML = `
                <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                    <img src="${iconSrc}" alt="" style="width:38px;height:38px;border-radius:6px;border:1.5px solid #4a2e12;object-fit:cover;flex-shrink:0;" />
                    <div style="min-width:0;">
                        <div style="font-weight:800;color:#1b0f03;font-size:13.5px;">${rw.title}</div>
                        <div style="font-size:12px;color:#5c2d06;font-weight:800;">${rw.cost} 金 · ${isOwnedTiger ? "已拥有 3D 坐骑" : (rw.stock === -1 ? "不限次" : `库存 ${rw.stock}`)}</div>
                    </div>
                </div>
            `;
            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            buyBtn.className = "wow-classic-red-btn";
            buyBtn.style.minWidth = "78px";
            buyBtn.style.height = "26px";
            buyBtn.style.padding = "0 10px";
            buyBtn.style.fontSize = "12px";

            if (isOwnedTiger) {
                buyBtn.textContent = "骑乘战虎";
                buyBtn.addEventListener("click", () => {
                    this.npcDialogModal.classList.add("is-hidden");
                    this.toggleHeroTigerMount(true);
                });
            } else {
                buyBtn.disabled = !canAfford;
                buyBtn.textContent = soldOut ? "已兑完" : (canAfford ? "购买" : `差${rw.cost - curPoints}金`);
                buyBtn.addEventListener("click", async () => {
                    await this._redeemReward(rw);
                    this._renderTreeSquirrelGiftDialog(npc);
                });
            }
            row.appendChild(buyBtn);
            opts.appendChild(row);
        }

        // aa27m ("使用主角与军需官对话不再显示上架新的礼物奖赏功能"):
        // Hero Quartermaster dialog strictly displays active quests & redeemable gifts ONLY — never "上架新的礼物奖赏"!

        this.npcDialogBody.appendChild(opts);

        this._setNpcFooterButtons([
            {
                label: "再见",
                onClick: () => this.npcDialogModal.classList.add("is-hidden")
            }
        ], true);
    }

    /* State A: 1:1 Classic WoW NPC Gossip Parchment Page (Strict Role Separation: Only Cloud Mentor Dispatches Quests!) */
    _renderClassicNpcGossipParchment(npc, npcActiveQuests) {
        this.npcDialogBody.innerHTML = "";
        this._openedNpcFromQuestLog = false;
        const isMentor = this.isMentorMode();

        const greetP = document.createElement("p");
        greetP.className = "wow-gossip-greeting";
        if (isMentor) {
            greetP.textContent = `恭迎${this.state.mentor?.name || "云端导师"}莅临【${npc.locationBadge}】！请指示要派发至本驻地的新任务（派发后主角即可前来执行并交付领赏）。`;
        } else if (npcActiveQuests.length > 0) {
            greetP.textContent = npc.greetingTurnIn;
        } else {
            greetP.textContent = `勇士你好！【${npc.name}】处当前暂无待交付任务。NPC 处与主角均不可自建任务——点击页面左上角切换为【云端导师】即可向各 NPC 派发新任务！`;
        }
        this.npcDialogBody.appendChild(greetP);

        const opts = document.createElement("div");
        opts.className = "wow-gossip-options";

        // List every active quest dispatched to this NPC!
        npcActiveQuests.forEach((q, idx) => {
            const ready = isQuestObjectivesAllDone(q);
            const rowBtn = document.createElement("button");
            rowBtn.type = "button";
            rowBtn.className = "wow-gossip-option-btn" + (idx === 0 && !isMentor ? " is-highlighted" : "");
            const sym = document.createElement("span");
            sym.className = "wow-gossip-sym " + (ready ? "is-turnin" : "is-silver");
            sym.textContent = "?";
            const txt = document.createElement("span");
            txt.textContent = `${q.title} （${RARITY_LABELS[q.rarity] || "委托"}）`;
            rowBtn.append(sym, txt);
            rowBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.activeTurnInQuestId = q.id;
                this.stagedProofs = [];
                this._renderClassicQuestDetailParchment(npc, q);
            });
            opts.appendChild(rowBtn);
        });

        // STRICT RULE (5u8pm): ONLY Cloud Mentor ("云端导师") can dispatch quests to NPCs; Original Protagonist CANNOT create quests at NPCs!
        if (isMentor) {
            const newQuestRow = document.createElement("button");
            newQuestRow.type = "button";
            newQuestRow.className = "wow-gossip-option-btn is-highlighted";
            newQuestRow.innerHTML = `<span class="wow-gossip-sym is-excl">!</span><span>✦ 云端导师：向【${npc.name}】派发新任务...</span>`;
            newQuestRow.addEventListener("click", () => {
                this.npcDialogModal.classList.add("is-hidden");
                this.openQuestForm({ defaultNpcId: npc.id });
            });
            opts.appendChild(newQuestRow);
        }

        // Steward Bodin in Manor Home also offers quick access to the Daily Chronicle Calendar!
        if (!isMentor && npc.id === "bodin") {
            const calRow = document.createElement("button");
            calRow.type = "button";
            calRow.className = "wow-gossip-option-btn" + (npcActiveQuests.length === 0 ? " is-highlighted" : "");
            calRow.innerHTML = `<span class="wow-gossip-sym is-excl">❖</span><span>翻阅《每日记事日历》</span>`;
            calRow.addEventListener("click", () => {
                this.npcDialogModal.classList.add("is-hidden");
                this.openWowCalendarModal();
            });
            opts.appendChild(calRow);
        }

        // Removed "翻阅全部任务日志 (L)" row per user request (flt64: 接任务的界面去掉“翻阅全部任务日志”这个栏目)
        this.npcDialogBody.appendChild(opts);

        this._setNpcFooterButtons([
            {
                label: "再见",
                onClick: () => this.npcDialogModal.classList.add("is-hidden")
            }
        ], true);
    }

    /* State B: 1:1 Classic WoW Specific Quest Detail Parchment Page — Pure Quest Content Only (o7g9c) */
    _renderClassicQuestDetailParchment(npc, quest) {
        this.npcDialogBody.innerHTML = "";
        const basePts = Math.max(1, Math.floor(Number(quest.status === "completed" ? quest.settledPoints : quest.basePoints) || 50));
        const baseXp = Math.max(10, Math.floor(Number(quest.status === "completed" ? quest.settledXp : quest.baseXp) || Math.round(basePts * 1.2)));

        const titleEl = document.createElement("h3");
        titleEl.className = "wow-qdetail-title";
        titleEl.textContent = quest.title;
        this.npcDialogBody.appendChild(titleEl);

        if (quest.description && quest.description.trim()) {
            const descEl = document.createElement("p");
            descEl.className = "wow-qdetail-desc";
            descEl.textContent = quest.description.trim();
            this.npcDialogBody.appendChild(descEl);
        }

        const objH = document.createElement("h4");
        objH.className = "wow-qdetail-h";
        objH.textContent = "任务内容";
        this.npcDialogBody.appendChild(objH);

        const objWrap = document.createElement("div");
        objWrap.style.cssText = "display:flex;flex-direction:column;gap:5px;margin-bottom:14px;";
        for (const obj of quest.objectives || []) {
            const p = document.createElement("div");
            p.style.cssText = "font-size:14.5px;font-weight:600;color:#211305;line-height:1.5;";
            p.textContent = `• ${obj.text}`;
            objWrap.appendChild(p);
        }
        this.npcDialogBody.appendChild(objWrap);

        const rwH = document.createElement("h4");
        rwH.className = "wow-qdetail-h";
        rwH.textContent = "奖励";
        this.npcDialogBody.appendChild(rwH);

        const goldLine = document.createElement("div");
        goldLine.className = "wow-qdetail-reward-line";
        goldLine.innerHTML = `
            <span>赏金：</span>
            <span class="wow-qdetail-num">${basePts}</span>
            <img src="${ASSET_ICONS.goldCoin}" alt="金" style="width:20px;height:20px;border-radius:50%;object-fit:cover;" />
            <span style="font-size:13.5px;font-weight:800;">金</span>
        `;
        this.npcDialogBody.appendChild(goldLine);

        const xpLine = document.createElement("div");
        xpLine.className = "wow-qdetail-reward-line";
        xpLine.innerHTML = `<span>经验值：</span><span class="wow-qdetail-num">${baseXp}</span>`;
        this.npcDialogBody.appendChild(xpLine);

        if (quest.status === "active") {
            const optFold = document.createElement("details");
            optFold.style.cssText = "margin-top:14px;padding:7px 10px;border-radius:4px;background:rgba(56,31,8,0.10);border:1px dashed rgba(74,44,14,0.45);font-size:12.5px;color:#2c1a08;";
            const optSum = document.createElement("summary");
            optSum.style.cursor = "pointer";
            optSum.style.fontWeight = "700";
            optSum.textContent = "可选：附带归档文件（免传照片/截图，可直接点击左下角完成任务）";

            const uploadZone = document.createElement("div");
            uploadZone.id = "proofUploadZone";
            uploadZone.style.cssText = "margin-top:8px;padding:8px;border-radius:4px;background:rgba(255,255,255,0.28);border:1px solid rgba(74,44,14,0.35);cursor:pointer;";
            const fileInput = document.createElement("input");
            fileInput.id = "proofFileInput";
            fileInput.type = "file";
            fileInput.multiple = true;
            fileInput.className = "is-hidden";
            const uploadPrompt = document.createElement("div");
            uploadPrompt.innerHTML = `
                <div style="font-weight:800;font-size:12px;color:#241506;">点击选择任意文档或截图（支持 Ctrl+V 粘贴）</div>
                <div id="proofValidationStatus" style="font-size:11.5px;color:#4a2f13;margin-top:2px;">未附加文件也可直接完成任务</div>
            `;
            uploadZone.append(fileInput, uploadPrompt);
            uploadZone.addEventListener("click", () => fileInput.click());
            fileInput.addEventListener("change", () => {
                if (fileInput.files?.length) {
                    this._stageProofFiles(Array.from(fileInput.files));
                    fileInput.value = "";
                }
            });
            const stagedRow = document.createElement("div");
            stagedRow.id = "stagedProofsRow";
            stagedRow.className = "staged-proofs-row";
            optFold.append(optSum, uploadZone, stagedRow);
            this.npcDialogBody.appendChild(optFold);

            this._setNpcFooterButtons([
                {
                    id: "confirmTurnInBtn",
                    label: "完成任务",
                    onClick: () => this._completeQuestTurnIn(quest)
                },
                {
                    label: this._openedNpcFromQuestLog ? "再见" : "返回",
                    onClick: () => {
                        if (this._openedNpcFromQuestLog) {
                            this.npcDialogModal.classList.add("is-hidden");
                            this.toggleClassicQuestLog(true);
                        } else {
                            this.sfx.playPageTurn();
                            const activeList = this.state.quests.filter((q) => q.status === "active" && q.npcId === npc.id);
                            this._renderClassicNpcGossipParchment(npc, activeList);
                        }
                    }
                }
            ], false);

            this._refreshStagedProofsDom();
            this._updateConfirmTurnInBtnText(quest);
        } else {
            const footerBtns = [];
            if (this.isMentorMode()) {
                footerBtns.push({
                    label: "再次派发",
                    onClick: async () => {
                        await this._cloneQuestAsActive(quest);
                        this.npcDialogModal.classList.add("is-hidden");
                    }
                });
            }
            footerBtns.push({
                label: "返回",
                onClick: () => {
                    this.npcDialogModal.classList.add("is-hidden");
                    if (this._openedNpcFromQuestLog) {
                        this.toggleClassicQuestLog(true);
                    }
                }
            });
            this._setNpcFooterButtons(footerBtns, footerBtns.length === 1);
        }
    }

    /* ================= Classic WoW "L" Key Quest Log Panel (fcryp & l03ky) ================= */

    toggleClassicQuestLog(forceOpen = null) {
        // i86iq: When Cloud Mentor is selected, pressing L enters Quest Creation page with full NPC selector!
        if (this.isMentorMode()) {
            const isOpen = Boolean(this.questFormModal && !this.questFormModal.classList.contains("is-hidden"));
            const nextOpen = forceOpen !== null ? Boolean(forceOpen) : !isOpen;
            if (nextOpen) {
                this.sfx.playQuestOpen();
                const defNpc = this.currentScene === "cabin"
                    ? "commander"
                    : (this.currentScene === "home" ? "bodin" : "loremaster");
                this.openQuestForm({ defaultNpcId: defNpc, lockedToTalkedNpc: false });
            } else if (isOpen) {
                this.sfx.playQuestClose();
                this.questFormModal.classList.add("is-hidden");
            }
            return;
        }
        if (!this.wowQuestLogModal) return;
        const isHidden = this.wowQuestLogModal.classList.contains("is-hidden");
        const nextOpen = forceOpen !== null ? Boolean(forceOpen) : isHidden;
        if (nextOpen) {
            this.world3d?.clearMoveKeys();
            this.sfx.playQuestOpen();
            this.renderClassicLQuestLog();
            this.wowQuestLogModal.classList.remove("is-hidden");
        } else {
            if (!isHidden) this.sfx.playQuestClose();
            this.wowQuestLogModal.classList.add("is-hidden");
        }
    }

    renderClassicLQuestLog() {
        if (!this.wowLLogList) return;
        const activeQuests = this.state.quests.filter((q) => q.status === "active");
        const completedQuests = this.state.quests.filter((q) => q.status === "completed").slice(0, 15);
        if (this.lLogCountText) {
            this.lLogCountText.textContent = `${activeQuests.length}/40`;
        }

        const qMatch = (q) => {
            if (!this.lLogSearchQuery) return true;
            const hay = `${q.title} ${q.description || ""} ${(q.objectives || []).map((o) => o.text).join(" ")}`.toLowerCase();
            return hay.includes(this.lLogSearchQuery);
        };

        const zones = NPCS.map((n) => ({
            id: `zone_${n.id}`,
            title: `${n.locationBadge} · ${n.name}`,
            quests: activeQuests.filter((q) => q.npcId === n.id && qMatch(q))
        }));
        const matchedCompleted = completedQuests.filter(qMatch);
        if (matchedCompleted.length > 0) {
            zones.push({
                id: "zone_history",
                title: "已完成战绩",
                quests: matchedCompleted
            });
        }

        const levelByRarity = { common: 12, rare: 24, epic: 31, legendary: 38 };
        this.wowLLogList.innerHTML = "";

        let totalRendered = 0;
        for (const z of zones) {
            if (z.quests.length === 0) continue;
            totalRendered += z.quests.length;
            const collapsed = this.lLogCollapsedZones.has(z.id);

            const zBtn = document.createElement("button");
            zBtn.type = "button";
            zBtn.className = "wow-llog-zone-header";
            zBtn.innerHTML = `<span>${z.title}</span><span class="minus">${collapsed ? "+" : "−"}</span>`;
            zBtn.addEventListener("click", () => {
                this.sfx.playPageTurn();
                if (collapsed) this.lLogCollapsedZones.delete(z.id);
                else this.lLogCollapsedZones.add(z.id);
                this.renderClassicLQuestLog();
            });
            this.wowLLogList.appendChild(zBtn);

            if (collapsed) continue;

            for (const q of z.quests) {
                const ready = q.status === "completed" || isQuestObjectivesAllDone(q);
                const item = document.createElement("div");
                item.className = "wow-llog-item" + (this.activeTurnInQuestId === q.id ? " is-selected" : "");

                const head = document.createElement("div");
                head.className = "wow-llog-item-head";

                const tBtn = document.createElement("button");
                tBtn.type = "button";
                tBtn.className = "wow-llog-title-btn";

                const circle = document.createElement("span");
                circle.className = "wow-llog-circle " + (ready ? "is-ready" : "is-prog");
                circle.textContent = ready ? "?" : "•••";

                const lvNum = levelByRarity[q.rarity] || 20;
                const tSpan = document.createElement("span");
                tSpan.className = `wow-llog-qcolor-${q.rarity || "rare"}`;
                tSpan.textContent = `[${lvNum}] ${q.isDaily ? "[日常] " : ""}${q.title}`;

                tBtn.append(circle, tSpan);
                tBtn.addEventListener("click", () => {
                    this.sfx.playPageTurn();
                    this.wowQuestLogModal.classList.add("is-hidden");
                    const npc = NPCS.find((n) => n.id === q.npcId) || NPCS[0];
                    this.openNpcInteraction(npc.id, q.id, { openedFromQuestLog: true, skipOpenSfx: true });
                });

                const chkBtn = document.createElement("button");
                chkBtn.type = "button";
                chkBtn.className = "wow-llog-check";
                chkBtn.title = q.status === "active" ? "切换目标完成标记" : "已完成";
                chkBtn.textContent = ready ? "✓" : "";
                chkBtn.addEventListener("click", async (ev) => {
                    ev.stopPropagation();
                    if (q.status !== "active") return;
                    const nextDone = !ready;
                    (q.objectives || []).forEach((o) => { o.done = nextDone; });
                    this.sfx.playObjectiveTick();
                    await saveGameState(this.state);
                    this.renderAll();
                });

                head.append(tBtn, chkBtn);
                item.appendChild(head);

                const objsBox = document.createElement("div");
                objsBox.className = "wow-llog-objs";
                for (const obj of q.objectives || []) {
                    const line = document.createElement("div");
                    line.className = "wow-llog-obj-line";
                    const cur = (q.status === "completed" || obj.done) ? 1 : 0;
                    line.textContent = `-${cur}/1 ${obj.text}`;
                    objsBox.appendChild(line);
                }
                item.appendChild(objsBox);
                this.wowLLogList.appendChild(item);
            }
        }

        if (totalRendered === 0) {
            const empty = document.createElement("div");
            empty.style.cssText = "padding:32px 16px;text-align:center;color:#9e9180;font-size:13.5px;";
            empty.textContent = this.lLogSearchQuery
                ? "未找到匹配的任务日志。"
                : (this.isMentorMode()
                    ? "当前暂无任务，点击右上角「✦ 派发任务」或前往各 NPC 驻地派发新任务吧！"
                    : "当前暂无待执行任务，请点击左上角头像切换为【云端导师】向各 NPC 派发新任务！");
            this.wowLLogList.appendChild(empty);
        }
    }

    /* ================= Classic WoW Monthly Daily Chronicle Calendar (o8qw0 & snn93) ================= */

    openWowCalendarModal() {
        if (!this.wowCalendarModal) return;
        this.world3d?.clearMoveKeys();
        this.renderWowCalendar();
        this.wowCalendarModal.classList.remove("is-hidden");
    }

    _toDateKey(year, month0, day) {
        return `${year}-${String(month0 + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    _getCalendarEventsForDateKey(dateKey) {
        const events = [];
        if (this.calFilterMode !== "quests") {
            const notes = (this.state.dailyLogs && this.state.dailyLogs[dateKey]) || [];
            for (const n of notes) {
                events.push({ kind: "note", id: n.id, text: n.text, createdAt: n.createdAt });
            }
        }
        if (this.calFilterMode !== "notes") {
            for (const q of this.state.quests || []) {
                if (q.status !== "completed" || !q.completedAt) continue;
                const d = new Date(q.completedAt);
                const qKey = this._toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
                if (qKey === dateKey) {
                    events.push({ kind: "quest", id: q.id, text: `★ ${q.title}`, gold: q.settledPoints });
                }
            }
        }
        return events;
    }

    renderWowCalendar() {
        if (!this.wowCalGrid) return;
        const y = this.calViewYear;
        const m = this.calViewMonth;

        if (this.calMonthNameText) this.calMonthNameText.textContent = `${m + 1}月`;
        if (this.calYearText) this.calYearText.textContent = String(y);

        const firstDayDow = new Date(y, m, 1).getDay(); // 0=Sun..6=Sat
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const prevMonthDays = new Date(y, m, 0).getDate();

        const now = new Date();
        const todayKey = this._toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

        this.wowCalGrid.innerHTML = "";

        for (let idx = 0; idx < 42; idx++) {
            let cellYear = y;
            let cellMonth = m;
            let dayNum = 1;
            let isOther = false;

            if (idx < firstDayDow) {
                isOther = true;
                dayNum = prevMonthDays - firstDayDow + idx + 1;
                cellMonth = m - 1;
                if (cellMonth < 0) {
                    cellMonth = 11;
                    cellYear -= 1;
                }
            } else if (idx >= firstDayDow + daysInMonth) {
                isOther = true;
                dayNum = idx - (firstDayDow + daysInMonth) + 1;
                cellMonth = m + 1;
                if (cellMonth > 11) {
                    cellMonth = 0;
                    cellYear += 1;
                }
            } else {
                dayNum = idx - firstDayDow + 1;
            }

            const dateKey = this._toDateKey(cellYear, cellMonth, dayNum);
            const evs = this._getCalendarEventsForDateKey(dateKey);

            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "wow-cal-cell"
                + (isOther ? " is-other-month" : "")
                + (evs.length > 0 ? " has-records" : "")
                + (dateKey === todayKey ? " is-today" : "")
                + (dateKey === this.calSelectedDateKey ? " is-selected" : "");
            cell.dataset.dateKey = dateKey;

            const numDiv = document.createElement("div");
            numDiv.className = "wow-cal-daynum";
            numDiv.textContent = String(dayNum);

            const evBox = document.createElement("div");
            evBox.className = "wow-cal-events";
            for (const ev of evs.slice(0, 3)) {
                const line = document.createElement("div");
                line.className = "wow-cal-ev-line" + (ev.kind === "quest" ? " is-quest" : "");
                line.textContent = ev.text;
                evBox.appendChild(line);
            }
            if (evs.length > 3) {
                const more = document.createElement("div");
                more.className = "wow-cal-ev-line";
                more.textContent = `还有 ${evs.length - 3} 项...`;
                evBox.appendChild(more);
            }

            cell.append(numDiv, evBox);
            cell.addEventListener("click", () => {
                this.calSelectedDateKey = dateKey;
                if (isOther) {
                    this.calViewYear = cellYear;
                    this.calViewMonth = cellMonth;
                }
                this.renderWowCalendar();
            });
            this.wowCalGrid.appendChild(cell);
        }

        // Render Selected Day Editor & Record List
        if (this.calSelectedDateHeading) {
            this.calSelectedDateHeading.textContent = `${this.calSelectedDateKey} · 当日记录（每天做了什么事情）`;
        }
        if (this.wowCalEntryList) {
            this.wowCalEntryList.innerHTML = "";
            const selectedEvs = this._getCalendarEventsForDateKey(this.calSelectedDateKey);
            if (selectedEvs.length === 0) {
                const empty = document.createElement("div");
                empty.style.cssText = "color:#94a3b8;font-size:12.5px;padding:6px 2px;";
                empty.textContent = "这一天还没有记事，在上方输入框写下你今天做了什么事情吧！";
                this.wowCalEntryList.appendChild(empty);
            } else {
                for (const ev of selectedEvs) {
                    const row = document.createElement("div");
                    row.className = "wow-cal-entry-item";
                    const txt = document.createElement("span");
                    txt.textContent = ev.kind === "quest" ? `${ev.text}（已完成委托 +${ev.gold || 0} 金）` : `• ${ev.text}`;
                    row.appendChild(txt);

                    if (ev.kind === "note") {
                        const delBtn = document.createElement("button");
                        delBtn.type = "button";
                        delBtn.className = "wow-classic-close-x";
                        delBtn.style.width = "22px";
                        delBtn.style.height = "22px";
                        delBtn.style.fontSize = "11px";
                        delBtn.textContent = "✕";
                        delBtn.title = "删除此条记录";
                        delBtn.addEventListener("click", async () => {
                            const arr = this.state.dailyLogs[this.calSelectedDateKey] || [];
                            this.state.dailyLogs[this.calSelectedDateKey] = arr.filter((x) => x.id !== ev.id);
                            await saveGameState(this.state);
                            this.renderWowCalendar();
                        });
                        row.appendChild(delBtn);
                    }
                    this.wowCalEntryList.appendChild(row);
                }
            }
        }
    }

    async _handleAddDailyCalendarNote() {
        if (!this.wowCalNoteInput) return;
        const text = (this.wowCalNoteInput.value || "").trim();
        if (!text) return;
        if (!this.state.dailyLogs || typeof this.state.dailyLogs !== "object") {
            this.state.dailyLogs = {};
        }
        const key = this.calSelectedDateKey;
        if (!Array.isArray(this.state.dailyLogs[key])) {
            this.state.dailyLogs[key] = [];
        }
        this.state.dailyLogs[key].unshift({
            id: `dlog_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            text,
            createdAt: Date.now()
        });
        this.wowCalNoteInput.value = "";
        this.sfx.playObjectiveTick();
        await saveGameState(this.state);
        this.renderWowCalendar();
        this.showLootToast(`已由博丁记入【${key}】日历：${text}`);
    }

    async _stageProofFiles(files) {
        this._stagingInFlight = (this._stagingInFlight || 0) + 1;
        this._updateConfirmTurnInBtnText();
        try {
            for (const file of files.slice(0, 8)) {
                const prepared = await prepareProofFileForStaging(file);
                this.stagedProofs.push({
                    tempId: `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    ...prepared
                });
            }
        } finally {
            this._stagingInFlight = Math.max(0, (this._stagingInFlight || 1) - 1);
            this._refreshStagedProofsDom();
            this._updateConfirmTurnInBtnText();
        }
    }

    _refreshStagedProofsDom() {
        const row = document.getElementById("stagedProofsRow");
        const statusEl = document.getElementById("proofValidationStatus");
        if (!row) return;
        row.innerHTML = "";

        for (const item of this.stagedProofs) {
            if (item.category === "image") {
                const box = document.createElement("div");
                box.className = "staged-proof-item";
                const img = document.createElement("img");
                img.src = item.dataUrl;
                img.alt = item.name;
                const rm = document.createElement("button");
                rm.type = "button";
                rm.className = "staged-proof-rm";
                rm.textContent = "✕";
                rm.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    this.stagedProofs = this.stagedProofs.filter((x) => x.tempId !== item.tempId);
                    this._refreshStagedProofsDom();
                    this._updateConfirmTurnInBtnText();
                });
                box.append(img, rm);
                row.appendChild(box);
            } else {
                const pill = document.createElement("div");
                pill.className = "staged-file-pill";
                pill.innerHTML = `<img src="${ASSET_ICONS.questScroll}" alt="" class="ai-icon-inline" /><span>${item.name} (${formatBytes(item.size)})</span>`;
                const rm = document.createElement("button");
                rm.type = "button";
                rm.style.border = "none";
                rm.style.background = "transparent";
                rm.style.color = "#ef4444";
                rm.style.fontWeight = "900";
                rm.textContent = "✕";
                rm.addEventListener("click", () => {
                    this.stagedProofs = this.stagedProofs.filter((x) => x.tempId !== item.tempId);
                    this._refreshStagedProofsDom();
                    this._updateConfirmTurnInBtnText();
                });
                pill.appendChild(rm);
                row.appendChild(pill);
            }
        }

        if (statusEl) {
            if (this.stagedProofs.length > 0) {
                statusEl.style.color = "#4ade80";
                statusEl.style.fontWeight = "800";
                statusEl.textContent = `已附带 ${this.stagedProofs.length} 份可选文件（交付后同步归档至「打卡资料库」）`;
            } else {
                statusEl.style.color = "var(--ink-sub)";
                statusEl.style.fontWeight = "700";
                statusEl.textContent = "未附加文件也可直接点击下方「快捷交付」一键完成";
            }
        }
    }

    _updateConfirmTurnInBtnText() {
        const btn = document.getElementById("confirmTurnInBtn");
        if (!btn) return;
        if (this._stagingInFlight > 0) {
            btn.disabled = true;
            btn.textContent = "读取中...";
            return;
        }
        btn.disabled = false;
        btn.textContent = this.stagedProofs.length > 0 ? "完成并归档" : "完成任务";
    }

    async _completeQuestTurnIn(quest) {
        if (!quest || quest.status === "completed") return;

        // Strictly settle using locked creation-time options (no tampering or overrides!)
        const settledPoints = Math.max(1, Math.floor(Number(quest.basePoints) || 50));
        const settledXp = Math.max(10, Math.floor(Number(quest.baseXp) || Math.round(settledPoints * 1.2)));
        const settledSkills = {};
        for (const [dimId, rawVal] of Object.entries(quest.skillPlan || {})) {
            const val = Math.max(0, Math.floor(Number(rawVal) || 0));
            if (val > 0) settledSkills[dimId] = val;
        }

        const now = Date.now();
        const monthKey = toMonthKey(now);

        const savedIds = [];
        for (const sp of this.stagedProofs) {
            const rec = await saveProofFileRecord({
                ...sp,
                questId: quest.id,
                questTitle: quest.title,
                npcId: quest.npcId,
                monthKey
            });
            savedIds.push(rec.id);
        }

        if (Array.isArray(quest.objectives)) {
            quest.objectives.forEach((o) => { o.done = true; });
        }
        quest.status = "completed";
        quest.completedAt = now;
        quest.completedMonth = monthKey;
        quest.settledPoints = settledPoints;
        quest.settledXp = settledXp;
        quest.settledSkills = settledSkills;
        quest.settleNote = "";
        quest.proofIds = savedIds;

        const hero = this.state.hero;
        hero.points = (Number(hero.points) || 0) + settledPoints;
        hero.totalEarnedPoints = (Number(hero.totalEarnedPoints) || 0) + settledPoints;
        hero.completedCount = (Number(hero.completedCount) || 0) + 1;

        hero.xp = (Number(hero.xp) || 0) + settledXp;
        let leveledUp = false;
        while (hero.xp >= xpForNextLevel(hero.level)) {
            hero.xp -= xpForNextLevel(hero.level);
            hero.level = (Number(hero.level) || 1) + 1;
            leveledUp = true;
        }

        for (const [dimId, addVal] of Object.entries(settledSkills)) {
            const dim = (this.state.dimensions || []).find((d) => d.id === dimId);
            if (dim) {
                dim.points = (Number(dim.points) || 0) + addVal;
            }
        }

        await saveGameState(this.state);
        this.allVaultFiles = await getAllProofFiles();
        this.stagedProofs = [];
        this.npcDialogModal.classList.add("is-hidden");

        if (leveledUp) {
            this.sfx.playLevelUp();
        } else {
            this.sfx.playQuestTurnIn();
        }

        this._playCampTurnInBeam(settledPoints);
        this.renderAll();

        this.launchGoldenCelebration({
            questTitle: quest.title,
            pointsGained: settledPoints,
            xpGained: settledXp,
            leveledUp,
            newLevel: hero.level,
            skillGains: settledSkills
        });
    }

    _playCampTurnInBeam(points) {
        const beam = document.createElement("div");
        beam.className = "turnin-beam";
        beam.style.left = "50%";
        beam.style.top = "62%";

        const gain = document.createElement("div");
        gain.className = "floating-gain";
        gain.style.left = "50%";
        gain.style.top = "52%";
        gain.textContent = `+${points} 金!`;

        this.campEffectsLayer.append(beam, gain);
        setTimeout(() => {
            beam.remove();
            gain.remove();
        }, 1600);
    }

    /* ================= Uplifting Golden Flash & Level-Up Celebration ================= */

    launchGoldenCelebration({ questTitle, pointsGained, xpGained, leveledUp, newLevel, skillGains = {} }) {
        this.celebEyebrow.textContent = leveledUp
            ? "LEVEL UP · 现实与英雄同步晋升"
            : "QUEST COMPLETED · 委托凯旋";
        this.celebHeadline.textContent = leveledUp
            ? `圣光闪耀！晋升至 Lv.${newLevel}`
            : "圣光闪耀！委托圆满凯旋";
        this.celebQuestName.textContent = `已完成：【${questTitle}】`;

        if (leveledUp) {
            this.celebLevelUpBox.textContent = `解锁新军衔：Lv.${newLevel} ${getHeroRankTitle(newLevel)}`;
            this.celebLevelUpBox.classList.remove("is-hidden");
        } else {
            this.celebLevelUpBox.classList.add("is-hidden");
        }

        this.celebRewardsRow.innerHTML = `
            <span class="celeb-gain-pill" style="display:inline-flex;align-items:center;gap:6px;">
                <img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" />
                <span>+${pointsGained} 金</span>
            </span>
            <span class="celeb-gain-pill" style="color:#e9d5ff; border-color:#a855f7; background:rgba(147,51,234,0.18);">角色经验 +${xpGained} XP</span>
        `;

        this.celebSkillsRow.innerHTML = "";
        for (const [dimId, val] of Object.entries(skillGains)) {
            if (!val) continue;
            const dim = (this.state.dimensions || []).find((d) => d.id === dimId);
            if (!dim) continue;
            const pill = document.createElement("span");
            pill.className = "celeb-skill-pill";
            pill.style.display = "inline-flex";
            pill.style.alignItems = "center";
            pill.style.gap = "6px";
            const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;
            pill.innerHTML = `<img src="${iconSrc}" alt="" class="ai-icon-inline" /><span>${dim.name} +${val}</span>`;
            this.celebSkillsRow.appendChild(pill);
        }

        this.celebrationOverlay.classList.remove("is-hidden");
        this._startGoldenParticlesCanvas(leveledUp);
    }

    _startGoldenParticlesCanvas(leveledUp) {
        if (this._celebAnimId) cancelAnimationFrame(this._celebAnimId);
        const canvas = this.celebrationCanvas;
        const w = (canvas.width = window.innerWidth || 1280);
        const h = (canvas.height = window.innerHeight || 800);
        const ctx = canvas.getContext("2d");

        const particles = Array.from({ length: leveledUp ? 135 : 95 }, () => ({
            x: w * 0.5 + (Math.random() - 0.5) * 360,
            y: h * 0.65 + (Math.random() - 0.5) * 220,
            vx: (Math.random() - 0.5) * 5.0,
            vy: -2.2 - Math.random() * 5.4,
            r: 2.5 + Math.random() * 4.5,
            alpha: 0.72 + Math.random() * 0.28,
            kind: Math.random() > 0.28 ? "gold" : "leaf"
        }));

        let frame = 0;
        const tick = () => {
            if (this.celebrationOverlay.classList.contains("is-hidden")) return;
            frame += 1;
            ctx.clearRect(0, 0, w, h);

            const pillarAlpha = Math.max(0.08, 0.5 - frame * 0.0025);
            const grad = ctx.createLinearGradient(w * 0.5 - 140, 0, w * 0.5 + 140, 0);
            grad.addColorStop(0, "rgba(250, 204, 21, 0)");
            grad.addColorStop(0.5, `rgba(254, 240, 138, ${pillarAlpha})`);
            grad.addColorStop(1, "rgba(250, 204, 21, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(w * 0.5 - 140, 0, 280, h);

            if (frame < 75) {
                const rad = frame * 8.5;
                ctx.beginPath();
                ctx.arc(w * 0.5, h * 0.48, rad, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 0.78 - frame / 75)})`;
                ctx.lineWidth = 4;
                ctx.stroke();
            }

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= 0.0045;
                if (p.alpha <= 0 || p.y < -20) {
                    p.x = w * 0.5 + (Math.random() - 0.5) * 300;
                    p.y = h * 0.85;
                    p.alpha = 0.85;
                }
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.kind === "gold"
                    ? `rgba(253, 224, 71, ${p.alpha})`
                    : `rgba(110, 231, 183, ${p.alpha})`;
                ctx.fill();
            }

            this._celebAnimId = requestAnimationFrame(tick);
        };
        this._celebAnimId = requestAnimationFrame(tick);
    }

    closeCelebration() {
        this.celebrationOverlay.classList.add("is-hidden");
        if (this._celebAnimId) {
            cancelAnimationFrame(this._celebAnimId);
            this._celebAnimId = null;
        }
    }

    /* ================= Directory 2: View My Personal Attributes Panel ("查看我的属性") ================= */

    renderSkills() {
        const dims = this.state.dimensions || [];
        this.dimensionsList.innerHTML = "";

        for (const dim of dims) {
            const pts = Number(dim.points) || 0;
            const dimLv = Math.floor(pts / 20) + 1;
            const inLvPts = pts % 20;
            const pct = Math.min(100, Math.round((inLvPts / 20) * 100));
            const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;

            const card = document.createElement("div");
            card.className = "wow-classic-skill-item";

            const head = document.createElement("div");
            head.className = "wow-classic-skill-head";

            const left = document.createElement("span");
            left.style.cssText = "display:inline-flex;align-items:center;gap:6px;";
            left.innerHTML = `
                <img src="${iconSrc}" alt="${dim.name}" style="width:20px;height:20px;border-radius:3px;border:1px solid #4a2e10;object-fit:cover;" />
                <span>${dim.name}</span>
                <span style="font-size:11.5px;color:#5c3208;">(等级 ${dimLv})</span>
            `;

            const right = document.createElement("div");
            right.style.cssText = "display:inline-flex;align-items:center;gap:6px;";
            const totalSpan = document.createElement("span");
            totalSpan.style.cssText = "font-size:12px;color:#3b1e06;";
            totalSpan.textContent = `总计 ${pts}`;
            right.appendChild(totalSpan);

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-classic-red-btn";
            editBtn.style.cssText = "min-width:44px;height:22px;padding:0 8px;font-size:11px;";
            editBtn.textContent = "编辑";
            editBtn.addEventListener("click", () => this.openDimensionForm(dim));
            right.appendChild(editBtn);

            if (dims.length > 3) {
                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.className = "wow-classic-red-btn";
                delBtn.style.cssText = "min-width:26px;height:22px;padding:0 6px;font-size:11px;";
                delBtn.textContent = "✕";
                delBtn.title = "删除此属性";
                delBtn.addEventListener("click", async () => {
                    if (confirm(`确定删除属性维度「${dim.name}」吗？`)) {
                        this.state.dimensions = this.state.dimensions.filter((d) => d.id !== dim.id);
                        this.renderAll();
                        await saveGameState(this.state);
                    }
                });
                right.appendChild(delBtn);
            }

            head.append(left, right);
            card.appendChild(head);

            const barOuter = document.createElement("div");
            barOuter.className = "wow-classic-skill-bar-outer";
            barOuter.innerHTML = `
                <div class="wow-classic-skill-bar-fill" style="width:${pct}%;"></div>
                <span class="wow-classic-skill-bar-text">${inLvPts} / 20</span>
            `;
            card.appendChild(barOuter);

            if (dim.desc) {
                const dEl = document.createElement("div");
                dEl.style.cssText = "font-size:11.5px;color:#4a2b0d;margin-top:4px;";
                dEl.textContent = dim.desc;
                card.appendChild(dEl);
            }

            this.dimensionsList.appendChild(card);
        }

        this._renderAstrolabeCanvas(dims);
    }

    _renderAstrolabeCanvas(dims, targetCanvas = null, customMaxR = 110) {
        const canvas = targetCanvas || this.astrolabeCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2;
        const maxR = customMaxR;

        ctx.clearRect(0, 0, W, H);
        const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR * 1.42);
        bgGrad.addColorStop(0, "rgba(30, 58, 138, 0.42)");
        bgGrad.addColorStop(0.55, "rgba(15, 23, 42, 0.56)");
        bgGrad.addColorStop(1, "rgba(6, 9, 18, 0.82)");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Outer Celestial Degree Tick Marks (36 engraved golden astrolabe ticks)
        const outerRingR = maxR + 10;
        ctx.save();
        ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
        for (let t = 0; t < 36; t++) {
            const ang = (t / 36) * Math.PI * 2;
            const innerTick = t % 3 === 0 ? outerRingR - 6 : outerRingR - 3;
            ctx.lineWidth = t % 3 === 0 ? 1.5 : 0.9;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * innerTick, cy + Math.sin(ang) * innerTick);
            ctx.lineTo(cx + Math.cos(ang) * outerRingR, cy + Math.sin(ang) * outerRingR);
            ctx.stroke();
        }
        ctx.restore();

        // 4 Concentric Engraved Arcane Rings (25%, 50%, 75%, 100%)
        for (const ringFrac of [0.25, 0.5, 0.75, 1.0]) {
            ctx.beginPath();
            ctx.arc(cx, cy, maxR * ringFrac, 0, Math.PI * 2);
            ctx.strokeStyle = ringFrac === 1.0 ? "rgba(250, 204, 21, 0.48)" : "rgba(148, 163, 184, 0.20)";
            ctx.lineWidth = ringFrac === 1.0 ? 1.6 : 1.0;
            if (ringFrac !== 1.0 && ringFrac !== 0.5) ctx.setLineDash([3, 4]);
            else ctx.setLineDash([]);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        const N = Math.max(3, dims.length);
        const maxVal = Math.max(20, ...dims.map((d) => Number(d.points) || 0));
        const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;

        // Spokes from center sunwell core
        ctx.strokeStyle = "rgba(250, 204, 21, 0.30)";
        ctx.lineWidth = 1.2;
        dims.forEach((_, i) => {
            const a = angleAt(i);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
            ctx.stroke();
        });

        // Glowing Golden-Arcane Azerothian Constellation Polygon
        ctx.beginPath();
        dims.forEach((d, i) => {
            const a = angleAt(i);
            const ratio = Math.max(0.18, Math.min(1, (Number(d.points) || 0) / maxVal));
            const px = cx + Math.cos(a) * maxR * ratio;
            const py = cy + Math.sin(a) * maxR * ratio;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });
        ctx.closePath();
        const polyGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
        polyGrad.addColorStop(0, "rgba(56, 189, 248, 0.44)");
        polyGrad.addColorStop(0.65, "rgba(250, 204, 21, 0.34)");
        polyGrad.addColorStop(1, "rgba(245, 158, 11, 0.22)");
        ctx.fillStyle = polyGrad;
        ctx.fill();
        ctx.save();
        ctx.shadowColor = "rgba(250, 204, 21, 0.75)";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = "#fde047";
        ctx.stroke();
        ctx.restore();

        // Center Sunwell Core Star
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = "#fef08a";
        ctx.fill();

        ctx.font = "bold 12.5px 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        dims.forEach((d, i) => {
            const a = angleAt(i);
            const pts = Number(d.points) || 0;
            const ratio = Math.max(0.18, Math.min(1, pts / maxVal));
            const px = cx + Math.cos(a) * maxR * ratio;
            const py = cy + Math.sin(a) * maxR * ratio;

            // Dual-halo socketed gem node
            ctx.beginPath();
            ctx.arc(px, py, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(250, 204, 21, 0.24)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(px, py, 5.0, 0, Math.PI * 2);
            ctx.fillStyle = d.color || "#38bdf8";
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = "#fef08a";
            ctx.stroke();

            const lx = cx + Math.cos(a) * (maxR + 34);
            const ly = cy + Math.sin(a) * (maxR + 30);
            const label = `${d.name} ${pts}`;
            const tw = ctx.measureText(label).width + 14;
            ctx.fillStyle = "rgba(13, 18, 30, 0.94)";
            ctx.beginPath();
            ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 9);
            ctx.fill();
            ctx.strokeStyle = "#d4af37";
            ctx.lineWidth = 1.3;
            ctx.stroke();

            ctx.fillStyle = "#fde68a";
            ctx.fillText(label, lx, ly);
        });
    }

    _populateIconPickerStrip(containerEl, hiddenInput, previewImg) {
        containerEl.innerHTML = "";
        for (const item of PRESET_GALLERY_ICONS) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "icon-pick-btn" + (hiddenInput.value === item.url ? " is-picked" : "");
            btn.title = item.label;
            const img = document.createElement("img");
            img.src = item.url;
            img.alt = item.label;
            btn.appendChild(img);
            btn.addEventListener("click", () => {
                hiddenInput.value = item.url;
                previewImg.src = item.url;
                containerEl.querySelectorAll(".icon-pick-btn").forEach((b) => b.classList.toggle("is-picked", b === btn));
            });
            containerEl.appendChild(btn);
        }
    }

    openDimensionForm(dim = null) {
        this.world3d?.clearMoveKeys();
        const idEl = document.getElementById("dimFormId");
        const nameEl = document.getElementById("dimFormName");
        const colorEl = document.getElementById("dimFormColor");
        const descEl = document.getElementById("dimFormDesc");

        if (dim) {
            this.dimFormModalTitle.textContent = "编辑个人属性维度";
            idEl.value = dim.id;
            nameEl.value = dim.name || "";
            this.dimFormIconUrl.value = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;
            colorEl.value = dim.color || "#38a169";
            descEl.value = dim.desc || "";
        } else {
            this.dimFormModalTitle.textContent = "新增个人属性维度";
            idEl.value = "";
            nameEl.value = "";
            this.dimFormIconUrl.value = ASSET_ICONS.skills.custom;
            colorEl.value = "#38a169";
            descEl.value = "";
        }
        this.dimFormIconPreview.src = this.dimFormIconUrl.value;
        this._populateIconPickerStrip(this.dimIconPickerStrip, this.dimFormIconUrl, this.dimFormIconPreview);
        this.dimensionFormModal.classList.remove("is-hidden");
        setTimeout(() => nameEl.focus(), 40);
    }

    async _handleSaveDimensionForm() {
        const id = document.getElementById("dimFormId").value.trim();
        const name = document.getElementById("dimFormName").value.trim();
        if (!name) return;
        const iconUrl = this.dimFormIconUrl.value || ASSET_ICONS.skills.custom;
        const color = document.getElementById("dimFormColor").value || "#38a169";
        const desc = document.getElementById("dimFormDesc").value.trim();

        if (id) {
            const target = this.state.dimensions.find((d) => d.id === id);
            if (target) Object.assign(target, { name, iconUrl, color, desc });
        } else {
            this.state.dimensions.push({
                id: `dim_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                name,
                iconUrl,
                color,
                desc,
                points: 0
            });
        }
        this.dimensionFormModal.classList.add("is-hidden");
        this.renderAll();
        await saveGameState(this.state);
    }

    /* ================= Directory 3: Quest Notebook & Monthly History Retrieval ================= */

    renderQuestLog() {
        const isHistory = this.questFilter === "completed";
        this.monthlySummaryBar.classList.toggle("is-hidden", !isHistory);

        const allCompleted = this.state.quests.filter((q) => q.status === "completed");
        if (isHistory) {
            this._populateMonthDropdown(this.historyMonthSelect, allCompleted.map((q) => q.completedMonth || toMonthKey(q.completedAt)), this.selectedHistoryMonth);
            this.selectedHistoryMonth = this.historyMonthSelect.value || "all";
        }

        let list = this.state.quests.filter((q) => q.status === this.questFilter);
        if (isHistory) {
            if (this.selectedHistoryMonth !== "all") {
                list = list.filter((q) => (q.completedMonth || toMonthKey(q.completedAt)) === this.selectedHistoryMonth);
            }
            if (this.historySearchQuery) {
                list = list.filter((q) =>
                    `${q.title} ${q.description || ""} ${q.settleNote || ""}`.toLowerCase().includes(this.historySearchQuery)
                );
            }
            this._renderMonthlySummaryBadges(list);
        }

        list.sort((a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt));

        if (!this.selectedQuestId || !list.some((q) => q.id === this.selectedQuestId)) {
            this.selectedQuestId = list[0]?.id || "";
        }

        this.questListStack.innerHTML = "";
        if (list.length === 0) {
            const empty = document.createElement("div");
            empty.style.color = "var(--ink-sub)";
            empty.style.padding = "18px 8px";
            empty.style.textAlign = "center";
            empty.textContent = isHistory
                ? "该月份暂无已交付的历史委托记录。"
                : "当前没有进行中的委托，点击上方按钮自建主线工作或小院运动目标吧！";
            this.questListStack.appendChild(empty);
        }

        for (const q of list) {
            const npc = NPCS.find((n) => n.id === q.npcId) || NPCS[0];
            const ready = q.status === "active" && isQuestObjectivesAllDone(q);

            const row = document.createElement("button");
            row.type = "button";
            row.className = "quest-row-btn" + (q.id === this.selectedQuestId ? " is-selected" : "");
            row.dataset.rarity = q.rarity || "common";

            const iconImg = document.createElement("img");
            iconImg.className = "ai-icon-inline";
            iconImg.src = q.status === "completed" ? ASSET_ICONS.goldCoin : (ready ? ASSET_ICONS.markerTurnIn : ASSET_ICONS.questScroll);
            iconImg.alt = "";

            const main = document.createElement("div");
            main.className = "q-row-main";

            const title = document.createElement("div");
            title.className = `q-row-title rarity-${q.rarity || "common"}`;
            title.textContent = `${q.isDaily ? "[日常] " : ""}${q.title}`;

            const sub = document.createElement("div");
            sub.className = "q-row-sub";
            if (q.status === "completed") {
                sub.textContent = `${formatDateTime(q.completedAt)} · ${npc.locationBadge} ${npc.name}`;
            } else {
                const doneCnt = (q.objectives || []).filter((o) => o.done).length;
                const totalCnt = (q.objectives || []).length;
                sub.textContent = `${npc.locationBadge} · ${npc.name} (${doneCnt}/${totalCnt})`;
            }
            main.append(title, sub);

            const pts = document.createElement("span");
            pts.className = "q-row-pts";
            pts.textContent = q.status === "completed" ? `+${q.settledPoints}` : `${q.basePoints}`;

            row.append(iconImg, main, pts);
            row.addEventListener("click", () => {
                this.sfx.playPageTurn();
                this.selectedQuestId = q.id;
                this.renderQuestLog();
            });
            this.questListStack.appendChild(row);
        }

        const selected = list.find((q) => q.id === this.selectedQuestId);
        this._renderQuestDetailParchment(selected);
    }

    _populateMonthDropdown(selectEl, monthKeys, currentVal) {
        const uniqueMonths = Array.from(new Set(monthKeys.filter(Boolean))).sort().reverse();
        const curMonth = toMonthKey(Date.now());
        if (!uniqueMonths.includes(curMonth)) uniqueMonths.unshift(curMonth);

        selectEl.innerHTML = "";
        const allOpt = document.createElement("option");
        allOpt.value = "all";
        allOpt.textContent = "全部历史月份";
        selectEl.appendChild(allOpt);

        for (const mk of uniqueMonths) {
            const opt = document.createElement("option");
            opt.value = mk;
            opt.textContent = formatMonthLabel(mk);
            selectEl.appendChild(opt);
        }
        selectEl.value = uniqueMonths.includes(currentVal) || currentVal === "all" ? currentVal : "all";
    }

    _renderMonthlySummaryBadges(filteredCompleted) {
        const totalGold = filteredCompleted.reduce((s, q) => s + (Number(q.settledPoints) || 0), 0);
        const totalXp = filteredCompleted.reduce((s, q) => s + (Number(q.settledXp) || 0), 0);
        const totalFiles = filteredCompleted.reduce((s, q) => s + ((q.proofIds || []).length), 0);

        this.monthlyStatsBadges.innerHTML = `
            <span class="month-stat-pill">完成委托 ${filteredCompleted.length} 项</span>
            <span class="month-stat-pill" style="color:#facc15;">斩获 ${totalGold} 金</span>
            <span class="month-stat-pill" style="color:#c084fc;">累计经验 ${totalXp} XP</span>
            <span class="month-stat-pill" style="color:#38bdf8;">归档战报 ${totalFiles} 份</span>
        `;
    }

    async _renderQuestDetailParchment(q) {
        this.questDetailPane.innerHTML = "";
        if (!q) {
            this.questDetailPane.innerHTML = `
                <div style="padding: 40px 12px; text-align: center; color: var(--ink-sub);">
                    <h3 style="margin: 0 0 8px; color: var(--wood-dark);">云端开悟 · 委托卷轴</h3>
                    <p style="margin: 0;">在左侧选择一项委托查看详情；如需向各 NPC 派发新任务，请点击左上角切换至【云端导师】。</p>
                </div>
            `;
            return;
        }

        const npc = NPCS.find((n) => n.id === q.npcId) || NPCS[0];

        const head = document.createElement("div");
        head.className = "parchment-head";

        const tags = document.createElement("div");
        tags.className = "parchment-tags";
        const rTag = document.createElement("span");
        rTag.className = "parchment-tag";
        rTag.textContent = RARITY_LABELS[q.rarity] || "轻松日常";
        const cTag = document.createElement("span");
        cTag.className = "parchment-tag";
        cTag.textContent = q.isDaily ? "日常任务" : "主线任务";
        tags.append(rTag, cTag);

        if (q.completedMonth) {
            const mTag = document.createElement("span");
            mTag.className = "parchment-tag";
            mTag.textContent = `完成月份：${formatMonthLabel(q.completedMonth)}`;
            tags.appendChild(mTag);
        }

        const title = document.createElement("h2");
        title.className = "parchment-title";
        title.textContent = q.title;
        head.append(tags, title);
        this.questDetailPane.appendChild(head);

        if (q.description) {
            const dTitle = document.createElement("div");
            dTitle.className = "parchment-section-title";
            dTitle.textContent = "任务内容";
            const desc = document.createElement("p");
            desc.className = "parchment-desc";
            desc.textContent = q.description;
            this.questDetailPane.append(dTitle, desc);
        }

        const oTitle = document.createElement("div");
        oTitle.className = "parchment-section-title";
        oTitle.textContent = "任务目标";
        const oList = document.createElement("div");
        oList.className = "turnin-objectives-readonly";

        for (const obj of q.objectives || []) {
            const row = document.createElement("div");
            row.className = "turnin-obj-line";
            const bullet = document.createElement("span");
            bullet.className = "turnin-obj-bullet";
            bullet.textContent = q.status === "completed" ? "✓" : "◆";
            const txt = document.createElement("span");
            txt.textContent = obj.text;
            row.append(bullet, txt);
            oList.appendChild(row);
        }
        this.questDetailPane.append(oTitle, oList);

        const rTitle = document.createElement("div");
        rTitle.className = "parchment-section-title";
        rTitle.textContent = "任务奖赏";

        const rBox = document.createElement("div");
        rBox.className = "parchment-reward-box";
        const ptsVal = q.status === "completed" ? q.settledPoints : q.basePoints;
        const xpVal = q.status === "completed" ? (q.settledXp || 0) : (q.baseXp || Math.round(ptsVal * 1.2));
        rBox.innerHTML = `<img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" /><span>${ptsVal} 金  ·  ${xpVal} 经验</span>`;
        this.questDetailPane.append(rTitle, rBox);

        if (q.status === "completed") {
            if (q.settleNote) {
                const noteP = document.createElement("p");
                noteP.className = "parchment-desc";
                noteP.style.marginTop = "10px";
                noteP.textContent = `备注：${q.settleNote}`;
                this.questDetailPane.appendChild(noteP);
            }

            const proofs = await getProofFilesByIds(q.proofIds || []);
            if (proofs.length > 0) {
                const pTitle = document.createElement("div");
                pTitle.className = "parchment-section-title";
                pTitle.textContent = "归档文件";
                const grid = document.createElement("div");
                grid.style.display = "flex";
                grid.style.flexWrap = "wrap";
                grid.style.gap = "10px";
                grid.style.marginTop = "8px";
                this.questDetailPane.append(pTitle, grid);

                for (const pf of proofs) {
                    if (pf.category === "image") {
                        const btn = document.createElement("button");
                        btn.type = "button";
                        btn.className = "proof-thumb-card";
                        btn.style.width = "130px";
                        const img = document.createElement("img");
                        img.src = pf.dataUrl;
                        img.alt = pf.name;
                        btn.appendChild(img);
                        btn.addEventListener("click", () => this.openFilePreview(pf));
                        grid.appendChild(btn);
                    } else {
                        const fBtn = document.createElement("button");
                        fBtn.type = "button";
                        fBtn.className = "staged-file-pill";
                        fBtn.innerHTML = `<img src="${ASSET_ICONS.questScroll}" alt="" class="ai-icon-inline" /><span>${pf.name} (${formatBytes(pf.size)})</span>`;
                        fBtn.addEventListener("click", () => this.openFilePreview(pf));
                        grid.appendChild(fBtn);
                    }
                }
            }

            if (this.isMentorMode()) {
                const actBar = document.createElement("div");
                actBar.className = "parchment-actions";
                const repeatBtn = document.createElement("button");
                repeatBtn.type = "button";
                repeatBtn.className = "wow-btn-crimson";
                repeatBtn.textContent = "✦ 云端导师：再次派发此任务";
                repeatBtn.addEventListener("click", () => this._cloneQuestAsActive(q));
                actBar.appendChild(repeatBtn);
                this.questDetailPane.appendChild(actBar);
            }
        } else if (!this.isMentorMode()) {
            const actBar = document.createElement("div");
            actBar.className = "parchment-actions";

            const quickTurnInBtn = document.createElement("button");
            quickTurnInBtn.type = "button";
            quickTurnInBtn.className = "wow-btn-gold";
            quickTurnInBtn.textContent = `完成任务 (+${q.basePoints} 金)`;
            quickTurnInBtn.addEventListener("click", () => {
                this.stagedProofs = [];
                this._completeQuestTurnIn(q);
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "wow-btn-stone wow-btn-sm";
            delBtn.textContent = "放弃任务";
            delBtn.addEventListener("click", async () => {
                if (confirm(`确定要放弃任务「${q.title}」吗？`)) {
                    this.state.quests = this.state.quests.filter((x) => x.id !== q.id);
                    await saveGameState(this.state);
                    this.renderAll();
                }
            });

            actBar.append(quickTurnInBtn, delBtn);
            this.questDetailPane.appendChild(actBar);
        }
    }

    async _cloneQuestAsActive(sourceQuest) {
        if (!this.isMentorMode()) {
            this.showLootToast("主角模式不可建立任务，请点击左上角切换为【云端导师】后再派发任务！");
            return;
        }
        const cloned = {
            id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: sourceQuest.title,
            description: sourceQuest.description || "",
            rarity: sourceQuest.rarity || "epic",
            isDaily: Boolean(sourceQuest.isDaily),
            npcId: sourceQuest.npcId || "commander",
            basePoints: Number(sourceQuest.basePoints) || 100,
            baseXp: Number(sourceQuest.baseXp) || 120,
            skillPlan: { ...(sourceQuest.skillPlan || sourceQuest.settledSkills || {}) },
            objectives: (sourceQuest.objectives || []).map((o, idx) => ({
                id: `obj_${Date.now()}_${idx}`,
                text: o.text,
                done: false
            })),
            status: "active",
            createdAt: Date.now(),
            completedAt: 0,
            completedMonth: "",
            settledPoints: 0,
            settledXp: 0,
            settledSkills: {},
            settleNote: "",
            proofIds: []
        };
        this.state.quests.unshift(cloned);
        await saveGameState(this.state);
        this.sfx.playQuestAccept();
        this.questFilter = "active";
        document.querySelectorAll(".filter-pill").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.qfilter === "active");
        });
        this.selectedQuestId = cloned.id;
        this.renderAll();
    }

    openQuestForm({ quest = null, defaultNpcId = "commander", lockedToTalkedNpc = false } = {}) {
        this.world3d?.clearMoveKeys();
        if (!this.isMentorMode()) {
            this.showLootToast("当前为【主角】模式，无法创建任务；请点击左上角头像切换【云端导师】向各 NPC 派发任务！");
            return;
        }
        const idField = document.getElementById("qFormId");
        const titleField = document.getElementById("qFormTitle");
        const npcField = document.getElementById("qFormNpc");
        const lockedBanner = document.getElementById("qFormLockedNpcBanner");
        const lockedAvatar = document.getElementById("qFormLockedNpcAvatar");
        const lockedText = document.getElementById("qFormLockedNpcText");
        const rarityField = document.getElementById("qFormRarity");
        const ptsField = document.getElementById("qFormPoints");
        const xpField = document.getElementById("qFormXp");
        const dailyField = document.getElementById("qFormDaily");
        const objField = document.getElementById("qFormObjectives");
        const descField = document.getElementById("qFormDesc");

        const primaryDimByNpc = {
            commander: "specialty",
            innkeeper: "family",
            loremaster: "physique",
            guard: "physique",
            quartermaster: "specialty",
            weaponsmith: "specialty",
            bodin: "family"
        };

        const selectableNpcs = NPCS.filter((n) => n.id !== "quartermaster" || quest?.npcId === "quartermaster");
        const validNpcIds = selectableNpcs.map((n) => n.id);
        const allNpcIds = NPCS.map((n) => n.id);
        let resolvedNpcId = quest?.npcId && allNpcIds.includes(quest.npcId)
            ? quest.npcId
            : (validNpcIds.includes(defaultNpcId) ? defaultNpcId : selectableNpcs[0].id);

        const renderSkillPlanForNpc = (npcId, existingPlan = null) => {
            const prefDim = primaryDimByNpc[npcId] || "specialty";
            const plan = existingPlan || {};
            this.qFormSkillPlanGrid.innerHTML = "";
            for (const dim of this.state.dimensions || []) {
                const chip = document.createElement("label");
                chip.className = "skill-plan-chip";
                const defaultDimVal = dim.id === prefDim ? 5 : 0;
                const val = Number(plan[dim.id] ?? (existingPlan ? 0 : defaultDimVal));
                const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;
                chip.innerHTML = `
                    <span style="display:inline-flex;align-items:center;gap:5px;">
                        <img src="${iconSrc}" alt="" class="ai-icon-inline" />
                        <span>${dim.name}</span>
                    </span>
                    <input type="number" min="0" max="999" value="${val}" data-qform-dim="${dim.id}" />
                `;
                this.qFormSkillPlanGrid.appendChild(chip);
            }
        };

        const applySelectedNpc = (nextNpcId, updateDefaults = false) => {
            resolvedNpcId = validNpcIds.includes(nextNpcId) ? nextNpcId : selectableNpcs[0].id;
            const npcObj = NPCS.find((n) => n.id === resolvedNpcId) || selectableNpcs[0];
            if (npcField) npcField.value = resolvedNpcId;
            if (this.qFormNpcSelect && this.qFormNpcSelect.value !== resolvedNpcId) {
                this.qFormNpcSelect.value = resolvedNpcId;
            }
            if (this.qFormNpcCardsRow) {
                this.qFormNpcCardsRow.querySelectorAll(".qform-npc-card-btn").forEach((btn) => {
                    const active = btn.dataset.npcPick === resolvedNpcId;
                    btn.classList.toggle("is-selected", active);
                    btn.setAttribute("aria-checked", active ? "true" : "false");
                });
            }
            if (lockedAvatar) lockedAvatar.src = npcObj.avatar;
            if (lockedText) lockedText.textContent = `【${npcObj.name}】 · ${npcObj.locationBadge}`;
            if (!quest) {
                this.questFormTitle.textContent = `✦ 云端导师 · 派发任务给【${npcObj.name}】`;
                if (updateDefaults) {
                    const isDailyNpc = ["loremaster", "guard", "innkeeper", "bodin"].includes(resolvedNpcId);
                    rarityField.value = resolvedNpcId === "quartermaster" ? "legendary" : (isDailyNpc ? "rare" : "epic");
                    ptsField.value = resolvedNpcId === "quartermaster" ? "180" : (isDailyNpc ? "60" : "100");
                    xpField.value = resolvedNpcId === "quartermaster" ? "200" : (isDailyNpc ? "80" : "120");
                    dailyField.value = isDailyNpc ? "1" : "0";
                    renderSkillPlanForNpc(resolvedNpcId, null);
                }
            }
        };

        // i86iq vs pnd6m:
        // - Talking directly to a 3D NPC passes lockedToTalkedNpc=true -> lock to that NPC banner
        // - Pressing L as Cloud Mentor (or opening create quest panel directly) passes lockedToTalkedNpc=false -> show full NPC selector!
        if (lockedToTalkedNpc) {
            if (this.qFormNpcPickerGroup) this.qFormNpcPickerGroup.classList.add("is-hidden");
            if (lockedBanner) lockedBanner.classList.remove("is-hidden");
        } else {
            if (lockedBanner) lockedBanner.classList.add("is-hidden");
            if (this.qFormNpcPickerGroup) this.qFormNpcPickerGroup.classList.remove("is-hidden");
            if (this.qFormNpcSelect) {
                this.qFormNpcSelect.innerHTML = selectableNpcs
                    .map((n) => `<option value="${n.id}">【${n.name}】 · ${n.locationBadge}（${n.roleTag}）</option>`)
                    .join("");
                this.qFormNpcSelect.onchange = () => {
                    this.sfx.playSelectTarget();
                    applySelectedNpc(this.qFormNpcSelect.value, !quest);
                };
            }
            if (this.qFormNpcCardsRow) {
                this.qFormNpcCardsRow.innerHTML = "";
                for (const n of selectableNpcs) {
                    const cardBtn = document.createElement("button");
                    cardBtn.type = "button";
                    cardBtn.className = "qform-npc-card-btn";
                    cardBtn.dataset.npcPick = n.id;
                    cardBtn.setAttribute("role", "radio");
                    cardBtn.innerHTML = `
                        <img src="${n.avatar}" alt="" class="qform-npc-card-avatar" />
                        <span class="qform-npc-card-meta">
                            <span class="qform-npc-card-name">${n.name}</span>
                            <span class="qform-npc-card-loc">${n.locationBadge.replace(/^闪金镇[·]?/, "")}</span>
                        </span>
                    `;
                    cardBtn.addEventListener("click", () => {
                        this.sfx.playSelectTarget();
                        applySelectedNpc(n.id, !quest);
                    });
                    this.qFormNpcCardsRow.appendChild(cardBtn);
                }
            }
        }

        renderSkillPlanForNpc(resolvedNpcId, quest?.skillPlan || null);

        if (quest) {
            this.questFormTitle.textContent = "✦ 云端导师 · 编辑派发任务";
            idField.value = quest.id;
            titleField.value = quest.title || "";
            rarityField.value = quest.rarity || "epic";
            ptsField.value = String(quest.basePoints || 100);
            xpField.value = String(quest.baseXp || 120);
            dailyField.value = quest.isDaily ? "1" : "0";
            objField.value = (quest.objectives || []).map((o) => o.text).join("\n");
            descField.value = quest.description || "";
            applySelectedNpc(resolvedNpcId, false);
        } else {
            idField.value = "";
            titleField.value = "";
            objField.value = "";
            descField.value = "";
            applySelectedNpc(resolvedNpcId, true);
        }

        this.questFormModal.classList.remove("is-hidden");
        setTimeout(() => titleField.focus(), 40);
    }

    async _handleSaveQuestForm() {
        if (!this.isMentorMode()) return;
        const qId = document.getElementById("qFormId").value.trim();
        const title = document.getElementById("qFormTitle").value.trim();
        if (!title) return;
        const npcId = document.getElementById("qFormNpc").value || "commander";
        const rarity = document.getElementById("qFormRarity").value || "epic";
        const basePoints = Math.max(1, Math.floor(Number(document.getElementById("qFormPoints").value) || 50));
        const baseXp = Math.max(10, Math.floor(Number(document.getElementById("qFormXp").value) || 100));
        const isDaily = document.getElementById("qFormDaily").value === "1";
        const rawLines = document.getElementById("qFormObjectives").value
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
        const description = document.getElementById("qFormDesc").value.trim();

        const skillPlan = {};
        this.qFormSkillPlanGrid.querySelectorAll("[data-qform-dim]").forEach((inp) => {
            const v = Math.max(0, Math.floor(Number(inp.value) || 0));
            if (v > 0) skillPlan[inp.dataset.qformDim] = v;
        });

        const lines = rawLines.length > 0 ? rawLines : [title];

        if (qId) {
            const existing = this.state.quests.find((x) => x.id === qId);
            if (existing) {
                const prevDoneMap = new Map((existing.objectives || []).map((o) => [o.text, o.done]));
                Object.assign(existing, {
                    title,
                    npcId,
                    rarity,
                    basePoints,
                    baseXp,
                    skillPlan,
                    isDaily,
                    description,
                    objectives: lines.map((line, i) => ({
                        id: `obj_${Date.now()}_${i}`,
                        text: line,
                        done: Boolean(prevDoneMap.get(line))
                    }))
                });
            }
        } else {
            const created = {
                id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title,
                description,
                rarity,
                isDaily,
                npcId,
                basePoints,
                baseXp,
                skillPlan,
                objectives: lines.map((line, i) => ({
                    id: `obj_${Date.now()}_${i}`,
                    text: line,
                    done: false
                })),
                status: "active",
                createdAt: Date.now(),
                completedAt: 0,
                completedMonth: "",
                settledPoints: 0,
                settledXp: 0,
                settledSkills: {},
                settleNote: "",
                proofIds: []
            };
            this.state.quests.unshift(created);
            this.selectedQuestId = created.id;
        }

        const assignedNpc = NPCS.find((n) => n.id === npcId) || NPCS[0];
        if (this.state.mentor) {
            this.state.mentor.dispatchedCount = (Number(this.state.mentor.dispatchedCount) || 0) + (qId ? 0 : 1);
        }
        this.sfx.playQuestAccept();
        this.questFormModal.classList.add("is-hidden");
        this.showLootToast(`✦ 云端导师已向【${assignedNpc.name}】派发任务：【${title}】（切换主角即可前往执行交付！）`);
        this.renderAll();
        await saveGameState(this.state);
    }

    /* ================= Directory 4: Standalone Proof File Repository (打卡资料库) ================= */

    renderVault() {
        this._populateMonthDropdown(
            this.vaultMonthSelect,
            this.allVaultFiles.map((f) => f.monthKey || toMonthKey(f.createdAt)),
            this.vaultFilterMonth
        );
        this.vaultFilterMonth = this.vaultMonthSelect.value || "all";

        const filtered = this.allVaultFiles.filter((f) => {
            if (this.vaultFilterType !== "all" && f.category !== this.vaultFilterType) return false;
            const fMonth = f.monthKey || toMonthKey(f.createdAt);
            if (this.vaultFilterMonth !== "all" && fMonth !== this.vaultFilterMonth) return false;
            if (this.vaultSearchQuery) {
                const hay = `${f.name || ""} ${f.questTitle || ""}`.toLowerCase();
                if (!hay.includes(this.vaultSearchQuery)) return false;
            }
            return true;
        });

        this.vaultFilesGrid.innerHTML = "";
        if (filtered.length === 0) {
            this.vaultFilesGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 48px 18px; background: var(--cream-surface); border: 2px solid var(--wood-border); border-radius: 20px; color: var(--ink-sub);">
                    <h3 style="margin: 0 0 8px; color: var(--wood-dark);">打卡资料库暂无匹配文件</h3>
                    <p style="margin: 0;">向旅馆治安官·杜汉或闪金镇精灵游侠导师·塞林交任务时上传的任何截图、PDF、Office 文档、代码或音视频都会自动归档至此，随时查阅与下载。</p>
                </div>
            `;
            return;
        }

        for (const f of filtered) {
            const card = document.createElement("article");
            card.className = "vault-file-card";

            const preview = document.createElement("div");
            preview.className = "vault-preview-box";
            if (f.category === "image") {
                const img = document.createElement("img");
                img.src = f.dataUrl;
                img.alt = f.name;
                preview.appendChild(img);
            } else {
                const scrollImg = document.createElement("img");
                scrollImg.src = ASSET_ICONS.questScroll;
                scrollImg.alt = "";
                scrollImg.style.width = "64px";
                scrollImg.style.height = "64px";
                scrollImg.style.borderRadius = "12px";
                scrollImg.style.border = "2px solid var(--wood-border)";
                scrollImg.style.marginBottom = "6px";

                const ext = (String(f.name).split(".").pop() || "FILE").toUpperCase().slice(0, 6);
                const catSub = document.createElement("div");
                catSub.style.fontSize = "12px";
                catSub.style.color = "var(--wood-dark)";
                catSub.style.fontWeight = "800";
                catSub.textContent = `${ext} · ${FILE_CAT_LABELS[f.category] || "打卡档案"}`;
                preview.append(scrollImg, catSub);
            }
            preview.addEventListener("click", () => this.openFilePreview(f));
            card.appendChild(preview);

            const body = document.createElement("div");
            body.className = "vault-card-body";

            const nameEl = document.createElement("div");
            nameEl.className = "vault-file-name";
            nameEl.textContent = f.name;

            const metaEl = document.createElement("div");
            metaEl.className = "vault-file-meta";
            metaEl.textContent = `所属委托：${f.questTitle || "未命名委托"} · ${formatBytes(f.size)} · ${formatDateTime(f.createdAt)}`;

            const actions = document.createElement("div");
            actions.className = "vault-file-actions";

            const viewBtn = document.createElement("button");
            viewBtn.type = "button";
            viewBtn.className = "wow-btn-stone wow-btn-sm";
            viewBtn.style.flex = "1 1 auto";
            viewBtn.textContent = "在线查看";
            viewBtn.addEventListener("click", () => this.openFilePreview(f));

            const dlLink = document.createElement("a");
            dlLink.className = "wow-btn-gold wow-btn-sm";
            dlLink.style.textDecoration = "none";
            dlLink.href = f.dataUrl;
            dlLink.download = f.name;
            dlLink.textContent = "下载";

            actions.append(viewBtn, dlLink);
            body.append(nameEl, metaEl, actions);
            card.appendChild(body);
            this.vaultFilesGrid.appendChild(card);
        }
    }

    openFilePreview(fileRec) {
        this.previewFileTitle.textContent = `${fileRec.name} (${formatBytes(fileRec.size)})`;
        this.previewDownloadBtn.href = fileRec.dataUrl;
        this.previewDownloadBtn.download = fileRec.name;
        this.previewFileBody.innerHTML = "";

        if (fileRec.category === "image") {
            const img = document.createElement("img");
            img.src = fileRec.dataUrl;
            img.alt = fileRec.name;
            img.style.maxWidth = "100%";
            img.style.maxHeight = "74dvh";
            this.previewFileBody.appendChild(img);
        } else if (fileRec.mime?.startsWith("video/")) {
            const video = document.createElement("video");
            video.src = fileRec.dataUrl;
            video.controls = true;
            video.autoplay = true;
            video.style.maxWidth = "100%";
            video.style.maxHeight = "74dvh";
            this.previewFileBody.appendChild(video);
        } else if (fileRec.mime?.startsWith("audio/")) {
            const audio = document.createElement("audio");
            audio.src = fileRec.dataUrl;
            audio.controls = true;
            audio.autoplay = true;
            this.previewFileBody.appendChild(audio);
        } else if (fileRec.textPreview) {
            const pre = document.createElement("pre");
            pre.className = "preview-text-pre";
            pre.textContent = fileRec.textPreview;
            this.previewFileBody.appendChild(pre);
        } else if (fileRec.mime === "application/pdf") {
            const frame = document.createElement("iframe");
            frame.src = fileRec.dataUrl;
            frame.style.width = "100%";
            frame.style.height = "72dvh";
            frame.style.border = "none";
            this.previewFileBody.appendChild(frame);
        } else {
            const info = document.createElement("div");
            info.style.textAlign = "center";
            info.style.padding = "32px";
            info.innerHTML = `
                <img src="${ASSET_ICONS.questScroll}" alt="" style="width:72px;height:72px;border-radius:14px;border:2px solid var(--wood-border);margin-bottom:12px;" />
                <div style="font-weight: 800; margin-bottom: 6px; color: var(--wood-dark);">${fileRec.name}</div>
                <div style="color: var(--ink-sub); font-size: 13px;">所属委托：${fileRec.questTitle || ""} · 点击右上角「下载原文件」即可在本地打开</div>
            `;
            this.previewFileBody.appendChild(info);
        }
        this.filePreviewModal.classList.remove("is-hidden");
    }

    closeFilePreview() {
        this.filePreviewModal.classList.add("is-hidden");
        this.previewFileBody.innerHTML = "";
    }

    /* ================= Directory 5: Tree-Top Squirrel Real-Life Gift Shop ================= */

    renderShop() {
        this.rewardsGrid.innerHTML = "";
        const curPoints = Number(this.state.hero.points) || 0;

        for (const rw of this.state.rewards) {
            const isOwnedTiger = rw.id === "rw_tiger_mount" && Boolean(this.state.hero.ownsTigerMount);
            const soldOut = rw.stock === 0;
            const canAfford = !soldOut && curPoints >= rw.cost;
            const iconSrc = rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default;

            const card = document.createElement("div");
            card.className = "reward-card";
            card.dataset.rarity = rw.rarity || "epic";

            const top = document.createElement("div");
            top.className = "reward-top";

            const iconSlot = document.createElement("div");
            iconSlot.className = "reward-icon-slot";
            const rImg = document.createElement("img");
            rImg.src = iconSrc;
            rImg.alt = rw.title;
            iconSlot.appendChild(rImg);

            const titleWrap = document.createElement("div");
            titleWrap.style.flex = "1 1 auto";
            const tEl = document.createElement("h3");
            tEl.className = `reward-title rarity-${rw.rarity || "epic"}`;
            tEl.textContent = rw.title;
            const stockEl = document.createElement("div");
            stockEl.style.fontSize = "11.5px";
            stockEl.style.color = isOwnedTiger ? "#4ade80" : "var(--ink-sub)";
            stockEl.textContent = isOwnedTiger
                ? "已永久拥有 3D 虚拟坐骑（停驻过桥对岸自家空地）"
                : (rw.stock === -1 ? "库存：不限次数" : `剩余库存：${rw.stock}`);
            titleWrap.append(tEl, stockEl);

            top.append(iconSlot, titleWrap);
            card.appendChild(top);

            if (rw.description) {
                const desc = document.createElement("p");
                desc.className = "reward-desc";
                desc.textContent = rw.description;
                card.appendChild(desc);
            }

            const footer = document.createElement("div");
            footer.className = "reward-footer";

            const costSpan = document.createElement("span");
            costSpan.className = "reward-cost";
            costSpan.style.display = "inline-flex";
            costSpan.style.alignItems = "center";
            costSpan.style.gap = "5px";
            costSpan.innerHTML = `<img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" /><span>${rw.cost} 金</span>`;

            const btns = document.createElement("div");
            btns.style.display = "flex";
            btns.style.gap = "6px";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-btn-stone wow-btn-sm";
            editBtn.textContent = "编辑";
            editBtn.addEventListener("click", () => this.openRewardForm(rw));

            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            if (isOwnedTiger) {
                buyBtn.className = "wow-btn-gold wow-btn-sm";
                buyBtn.textContent = "立即骑乘战虎";
                buyBtn.addEventListener("click", () => this.toggleHeroTigerMount(true));
                btns.append(editBtn, buyBtn);
            } else {
                buyBtn.className = canAfford ? "wow-btn-gold wow-btn-sm" : "wow-btn-stone wow-btn-sm";
                buyBtn.disabled = !canAfford;
                buyBtn.textContent = soldOut ? "已兑完" : (canAfford ? "立即购买" : `差 ${rw.cost - curPoints} 金`);
                buyBtn.addEventListener("click", () => this._redeemReward(rw));

                if (rw.id !== "rw_tiger_mount") {
                    const delBtn = document.createElement("button");
                    delBtn.type = "button";
                    delBtn.className = "wow-btn-stone wow-btn-sm";
                    delBtn.textContent = "✕";
                    delBtn.title = "下架此礼物";
                    delBtn.addEventListener("click", async () => {
                        if (confirm(`确定下架礼物「${rw.title}」吗？`)) {
                            this.state.rewards = this.state.rewards.filter((x) => x.id !== rw.id);
                            this.renderAll();
                            await saveGameState(this.state);
                        }
                    });
                    btns.append(editBtn, delBtn, buyBtn);
                } else {
                    btns.append(editBtn, buyBtn);
                }
            }

            footer.append(costSpan, btns);
            card.appendChild(footer);
            this.rewardsGrid.appendChild(card);
        }

        this.redemptionList.innerHTML = "";
        const reds = this.state.redemptions || [];
        if (reds.length === 0) {
            const empty = document.createElement("div");
            empty.style.color = "var(--ink-sub)";
            empty.style.fontSize = "13px";
            empty.textContent = "暂未兑换过礼物。完成委托向杜汉或暴风城卫兵快捷交付赚取金，攒够 1000 金即可购买迅捷暗夜装甲战虎虚拟坐骑！";
            this.redemptionList.appendChild(empty);
            return;
        }

        for (const rec of reds) {
            const row = document.createElement("div");
            row.className = "redemption-row";
            const iconSrc = rec.iconUrl || ASSET_ICONS.rewards[rec.rewardId] || ASSET_ICONS.rewards.default;

            const left = document.createElement("div");
            left.style.display = "flex";
            left.style.alignItems = "center";
            left.style.gap = "8px";
            left.innerHTML = `
                <img src="${iconSrc}" alt="" class="ai-icon-inline" />
                <strong>${rec.title}</strong>
                <span style="color: var(--ink-sub); font-size: 12px;">
                    消耗 ${rec.cost} 金 · ${formatDateTime(rec.redeemedAt)}
                </span>
            `;

            const toggleClaimBtn = document.createElement("button");
            toggleClaimBtn.type = "button";
            if (rec.rewardId === "rw_tiger_mount") {
                toggleClaimBtn.className = "wow-btn-gold wow-btn-sm";
                toggleClaimBtn.textContent = "骑乘战虎";
                toggleClaimBtn.addEventListener("click", () => this.toggleHeroTigerMount(true));
            } else {
                toggleClaimBtn.className = rec.fulfilledInRealLife ? "wow-btn-stone wow-btn-sm" : "wow-btn-gold wow-btn-sm";
                toggleClaimBtn.textContent = rec.fulfilledInRealLife ? "现实已兑现" : "标记现实已兑现";
                toggleClaimBtn.addEventListener("click", async () => {
                    rec.fulfilledInRealLife = !rec.fulfilledInRealLife;
                    this.renderShop();
                    await saveGameState(this.state);
                });
            }

            row.append(left, toggleClaimBtn);
            this.redemptionList.appendChild(row);
        }
    }

    async _redeemReward(rw) {
        if (this.state.hero.points < rw.cost) return;
        if (rw.stock === 0) return;

        this.state.hero.points -= rw.cost;
        if (rw.stock > 0) rw.stock -= 1;

        const isTigerMount = rw.id === "rw_tiger_mount" || Boolean(rw.isVirtualMount);
        if (isTigerMount) {
            this.state.hero.ownsTigerMount = true;
        }

        this.state.redemptions.unshift({
            id: `red_${Date.now()}`,
            rewardId: rw.id,
            title: rw.title,
            iconUrl: rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default,
            cost: rw.cost,
            redeemedAt: Date.now(),
            fulfilledInRealLife: isTigerMount
        });

        if (isTigerMount) {
            this.sfx.playLevelUp();
            this.sfx.playTigerRoar();
            this.showLootToast(`传说虚拟礼物解锁！消耗 ${rw.cost} 金获得了【${rw.title}】！已自动为你骑乘并停驻在过桥对岸自家空地！`);
            if (this.world3d) {
                this.world3d.setTigerMountState({ owned: true, mounted: this.currentScene === "yard" });
            }
        } else {
            this.sfx.playRedeemLoot();
            this.showLootToast(`礼物入手！在古树哨塔军需官铜须处消耗 ${rw.cost} 金兑换了【${rw.title}】！`);
        }
        this.renderAll();
        await saveGameState(this.state);
    }

    openRewardForm(reward = null) {
        this.world3d?.clearMoveKeys();
        const idEl = document.getElementById("rFormId");
        const titleEl = document.getElementById("rFormTitle");
        const costEl = document.getElementById("rFormCost");
        const stockEl = document.getElementById("rFormStock");
        const rarityEl = document.getElementById("rFormRarity");
        const descEl = document.getElementById("rFormDesc");

        if (reward) {
            this.rewardFormTitle.textContent = "✦ 编辑军需官礼物奖赏";
            idEl.value = reward.id;
            titleEl.value = reward.title || "";
            costEl.value = String(reward.cost || 100);
            stockEl.value = String(reward.stock ?? -1);
            this.rFormIconUrl.value = reward.iconUrl || ASSET_ICONS.rewards[reward.id] || ASSET_ICONS.rewards.default;
            rarityEl.value = reward.rarity || "epic";
            descEl.value = reward.description || "";
        } else {
            this.rewardFormTitle.textContent = "✦ 云端导师 · 上架新的礼物奖赏";
            idEl.value = "";
            titleEl.value = "";
            costEl.value = "200";
            stockEl.value = "-1";
            this.rFormIconUrl.value = ASSET_ICONS.rewards.default;
            rarityEl.value = "epic";
            descEl.value = "";
        }
        this.rFormIconPreview.src = this.rFormIconUrl.value;
        this._populateIconPickerStrip(this.rIconPickerStrip, this.rFormIconUrl, this.rFormIconPreview);
        this.rewardFormModal.classList.remove("is-hidden");
        setTimeout(() => titleEl.focus(), 40);
    }

    async _handleSaveRewardForm() {
        const id = document.getElementById("rFormId").value.trim();
        const title = document.getElementById("rFormTitle").value.trim();
        if (!title) return;
        const cost = Math.max(1, Math.floor(Number(document.getElementById("rFormCost").value) || 100));
        const stockRaw = Math.floor(Number(document.getElementById("rFormStock").value));
        const stock = Number.isFinite(stockRaw) ? stockRaw : -1;
        const iconUrl = this.rFormIconUrl.value || ASSET_ICONS.rewards.default;
        const rarity = document.getElementById("rFormRarity").value || "epic";
        const description = document.getElementById("rFormDesc").value.trim();

        if (id) {
            const target = this.state.rewards.find((x) => x.id === id);
            if (target) Object.assign(target, { title, cost, stock, iconUrl, rarity, description });
            this.sfx.playUiClick();
            this.showLootToast(`✦ 已更新军需官礼物奖赏：【${title}】（${cost} 金）`);
        } else {
            this.state.rewards.unshift({
                id: `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title,
                cost,
                stock,
                iconUrl,
                rarity,
                description
            });
            this.sfx.playQuestAccept();
            this.showLootToast(`✦ 已在【铁匠阿古斯 · 军需官】处上架新礼物奖赏：【${title}】（${cost} 金）！`);
        }
        this.rewardFormModal.classList.add("is-hidden");
        this.renderAll();
        await saveGameState(this.state);
    }

    /* ================= Classic WoW 16-Slot Backpack System (Hotkey "B" Toggle — a3ktc) ================= */

    toggleClassicBackpack(forceOpen = null) {
        if (!this.wowBackpackModal) return;
        const currentlyOpen = !this.wowBackpackModal.classList.contains("is-hidden");
        const shouldOpen = forceOpen === null ? !currentlyOpen : Boolean(forceOpen);
        if (shouldOpen) {
            this.world3d?.clearMoveKeys();
            this.sfx.playQuestOpen();
            this.renderClassicBackpack();
            this.wowBackpackModal.classList.remove("is-hidden");
        } else {
            this.sfx.playQuestClose();
            this.wowBackpackModal.classList.add("is-hidden");
        }
        this._syncCornerBagButtonUi();
    }

    _syncCornerBagButtonUi() {
        if (!this.cornerBagToggleBtn || !this.wowBackpackModal) return;
        const open = !this.wowBackpackModal.classList.contains("is-hidden");
        this.cornerBagToggleBtn.classList.toggle("is-bag-open", open);
        this.cornerBagToggleBtn.setAttribute("aria-pressed", open ? "true" : "false");
    }

    _buildBackpackItems() {
        const items = [
            {
                key: "item_hearthstone",
                title: "炉石",
                rarity: "rare",
                tag: "灵魂绑定 · 读条施法回城",
                iconUrl: ASSET_ICONS.skills.family,
                count: 1,
                actionLabel: "使用炉石",
                desc: "绑定至【闪金镇·十字路口】。点击开始吟唱炉石法术读条（移动会打断施法），读条完成后传送回闪金镇中心十字路口！",
                kind: "hearthstone"
            },
            {
                key: "item_quest_notes",
                title: "任务笔记",
                rarity: "epic",
                tag: "随身卷轴 · 点击直开任务面板",
                iconUrl: ASSET_ICONS.questScroll,
                count: 1,
                actionLabel: "打开任务面板",
                desc: "完整记录着你的所有待办委托与导师指令。点击此笔记即可直接打开【任务面板 (L)】！",
                kind: "quest_notes",
                openOnSingleClick: true
            },
            {
                key: "item_arcane_tome",
                title: "奥术大法师秘典",
                rarity: "epic",
                tag: "灵魂绑定 · 角色修为",
                iconUrl: ASSET_ICONS.skills.vision,
                count: 1,
                actionLabel: "翻阅属性",
                desc: "记载着你的多维属性熟练度与星界奥术星盘。点击立即打开【角色属性】面板。",
                kind: "attributes"
            },
            {
                key: "item_chronicle_watch",
                title: "每日记事怀表",
                rarity: "rare",
                tag: "灵魂绑定 · 随身日历",
                iconUrl: ASSET_ICONS.goldCoin,
                count: 1,
                actionLabel: "打开日历",
                desc: "与管家博丁同步的随身记事怀表。点击随时翻阅并记录【每日记事日历】。",
                kind: "calendar"
            },
            {
                key: "item_gatling_pea",
                title: "机枪射手植物卡",
                rarity: "legendary",
                tag: "四管豌豆卫士 · 放置到我站的位置 (G)",
                iconUrl: this._getGatlingPeaIconDataUrl(),
                count: 1,
                actionLabel: "放置到我站的位置",
                desc: "头戴钢盔的四管旋转【机枪射手】！走到任意地点点击使用（或直接按快捷键 G），即可把机枪射手放置到你当前站立的位置并自动四连发射击。",
                kind: "gatling_pea"
            }
        ];

        if (this.state?.hero?.ownsTigerMount) {
            const isMounted = Boolean(this.world3d?.isHeroMountedOnTiger && this.currentScene === "yard");
            items.push({
                key: "item_tiger_reins",
                title: "迅捷暗夜装甲战虎缰绳",
                rarity: "legendary",
                tag: "传说坐骑 · 灵魂绑定",
                iconUrl: ASSET_ICONS.rewards.rw_tiger_mount,
                count: 1,
                actionLabel: isMounted ? "解散战虎" : "召唤战虎",
                desc: "魔兽世界经典暗夜精灵装甲剑齿虎坐骑！在户外点击使用即可随时召唤或解散战虎飞驰。",
                kind: "mount"
            });
        }

        // Stack redeemed real-life gifts from Quartermaster Argus (excluding virtual tiger mount already represented by reins)
        const grouped = new Map();
        for (const red of this.state?.redemptions || []) {
            if (red.rewardId === "rw_tiger_mount") continue;
            const rwMeta = (this.state?.rewards || []).find((r) => r.id === red.rewardId);
            const rarity = rwMeta?.rarity || "epic";
            const statusKey = `${red.rewardId || red.title}__${red.fulfilledInRealLife ? "done" : "ready"}`;
            if (!grouped.has(statusKey)) {
                grouped.set(statusKey, {
                    key: `red_group_${statusKey}`,
                    title: red.title,
                    rarity,
                    tag: red.fulfilledInRealLife ? "军需官奖赏 · 现实已兑现" : "军需官奖赏 · 待现实兑现",
                    iconUrl: red.iconUrl || rwMeta?.iconUrl || ASSET_ICONS.rewards.default,
                    count: 0,
                    fulfilled: Boolean(red.fulfilledInRealLife),
                    firstRecordId: red.id,
                    actionLabel: red.fulfilledInRealLife ? "设为待兑现" : "标记已兑现",
                    desc: rwMeta?.description
                        ? `${rwMeta.description}（购于 ${formatDateTime(red.redeemedAt)}，单价 ${red.cost} 金）`
                        : `在军需官阿古斯处消耗 ${red.cost} 金兑换的礼物奖赏（${formatDateTime(red.redeemedAt)}）。`,
                    kind: "redemption"
                });
            }
            grouped.get(statusKey).count += 1;
        }

        for (const g of grouped.values()) {
            items.push(g);
        }

        if (this.backpackSortByRarity) {
            const rank = { legendary: 4, epic: 3, rare: 2, common: 1 };
            items.sort((a, b) => (rank[b.rarity] || 0) - (rank[a.rarity] || 0));
        }

        return items.slice(0, 16);
    }

    renderClassicBackpack() {
        if (!this.wowBackpackGrid) return;
        const items = this._buildBackpackItems();
        const totalSlots = 16;

        if (this.wowBackpackSlotCount) {
            this.wowBackpackSlotCount.textContent = `已装 ${items.length} / ${totalSlots} 格`;
        }
        if (this.wowBackpackGoldText) {
            this.wowBackpackGoldText.textContent = String(this.state?.hero?.points || 0);
        }

        let selectedItem = items.find((it) => it.key === this.selectedBackpackKey) || items[0] || null;
        if (selectedItem && this.selectedBackpackKey !== "empty") {
            this.selectedBackpackKey = selectedItem.key;
        }

        this.wowBackpackGrid.innerHTML = "";
        for (let i = 0; i < totalSlots; i++) {
            const item = items[i] || null;
            const slotBtn = document.createElement("button");
            slotBtn.type = "button";
            slotBtn.className = "wow-bp-slot";
            slotBtn.setAttribute("role", "gridcell");

            if (item) {
                slotBtn.classList.add(`rarity-${item.rarity || "common"}`);
                if (selectedItem && selectedItem.key === item.key && this.selectedBackpackKey !== "empty") {
                    slotBtn.classList.add("is-selected");
                }
                slotBtn.title = `${item.title} (${item.tag})`;
                const img = document.createElement("img");
                img.src = item.iconUrl;
                img.alt = item.title;
                slotBtn.appendChild(img);

                if (item.fulfilled) {
                    const doneTag = document.createElement("span");
                    doneTag.className = "wow-bp-done-tag";
                    doneTag.textContent = "已兑";
                    slotBtn.appendChild(doneTag);
                }
                if (item.count > 1) {
                    const badge = document.createElement("span");
                    badge.className = "wow-bp-stack-badge";
                    badge.textContent = `×${item.count}`;
                    slotBtn.appendChild(badge);
                }

                slotBtn.addEventListener("click", () => {
                    this.sfx.playUiClick();
                    this.selectedBackpackKey = item.key;
                    if (item.openOnSingleClick) {
                        this._useBackpackItem(item);
                        return;
                    }
                    this.renderClassicBackpack();
                });
                slotBtn.addEventListener("dblclick", () => {
                    this._useBackpackItem(item);
                });
            } else {
                const emptyKey = `empty_${i}`;
                if (this.selectedBackpackKey === emptyKey) {
                    slotBtn.classList.add("is-selected");
                }
                slotBtn.title = `空行囊槽位 #${i + 1}`;
                const dot = document.createElement("span");
                dot.className = "wow-bp-slot-empty-dot";
                slotBtn.appendChild(dot);
                slotBtn.addEventListener("click", () => {
                    this.sfx.playUiClick();
                    this.selectedBackpackKey = emptyKey;
                    this._renderBackpackInspector(null, i + 1);
                    this.wowBackpackGrid.querySelectorAll(".wow-bp-slot").forEach((el, idx) => {
                        el.classList.toggle("is-selected", idx === i);
                    });
                });
            }
            this.wowBackpackGrid.appendChild(slotBtn);
        }

        if (String(this.selectedBackpackKey).startsWith("empty_")) {
            const slotNum = Number(String(this.selectedBackpackKey).split("_")[1] || 0) + 1;
            this._renderBackpackInspector(null, slotNum);
        } else {
            this._renderBackpackInspector(selectedItem, 1);
        }
    }

    _renderBackpackInspector(item, slotNum = 1) {
        if (!this.wowBpInspTitle) return;
        const rarityColors = {
            legendary: "#fb923c",
            epic: "#d8b4fe",
            rare: "#7dd3fc",
            common: "#86efac"
        };
        if (!item) {
            this.wowBpInspIcon.src = ASSET_ICONS.goldCoin;
            this.wowBpInspTitle.textContent = `空行囊槽位（第 ${slotNum} 格）`;
            this.wowBpInspTitle.style.color = "#94a3b8";
            this.wowBpInspTag.textContent = "可存放军需官兑换的心愿礼物与战利品";
            this.wowBpInspDesc.textContent = "前往闪金镇西北铁匠铺与【铁匠阿古斯 · 军需官】对话，用任务赚取的金币兑换战虎坐骑或现实礼物后会自动收入此行囊。";
            if (this.wowBpUseItemBtn) {
                this.wowBpUseItemBtn.classList.add("is-hidden");
                this.wowBpUseItemBtn.onclick = null;
            }
            return;
        }

        this.wowBpInspIcon.src = item.iconUrl;
        this.wowBpInspTitle.textContent = item.count > 1 ? `${item.title} ×${item.count}` : item.title;
        this.wowBpInspTitle.style.color = rarityColors[item.rarity] || "#fde047";
        this.wowBpInspTag.textContent = item.tag;
        this.wowBpInspDesc.textContent = item.desc;
        if (this.wowBpUseItemBtn) {
            this.wowBpUseItemBtn.classList.remove("is-hidden");
            this.wowBpUseItemBtn.textContent = item.actionLabel || "使用物品";
            this.wowBpUseItemBtn.onclick = () => this._useBackpackItem(item);
        }
    }

    async _useBackpackItem(item) {
        if (!item) return;
        if (item.kind === "quest_notes") {
            this.toggleClassicBackpack(false);
            if (this.isMentorMode()) {
                this.sfx.playQuestOpen();
                const defNpc = this.currentScene === "cabin" ? "commander" : "loremaster";
                this.openQuestForm({ defaultNpcId: defNpc });
            } else {
                this.toggleClassicQuestLog(true);
            }
            return;
        }
        if (item.kind === "hearthstone") {
            this.toggleClassicBackpack(false);
            if (this.activeTab !== "camp") {
                await this.switchTab("camp");
            }
            this._beginWowHearthstoneCast();
            return;
        }
        if (item.kind === "attributes") {
            this.toggleClassicBackpack(false);
            this.sfx.playQuestOpen();
            this.openHomeAttributesMirror();
            return;
        }
        if (item.kind === "calendar") {
            this.toggleClassicBackpack(false);
            this.sfx.playQuestOpen();
            this.openWowCalendarModal();
            return;
        }
        if (item.kind === "mount") {
            this.toggleClassicBackpack(false);
            this.toggleHeroTigerMount();
            return;
        }
        if (item.kind === "gatling_pea") {
            this.toggleClassicBackpack(false);
            if (this.activeTab !== "camp") {
                await this.switchTab("camp");
            }
            await this.deployGatlingPeaHere();
            return;
        }
        if (item.kind === "redemption") {
            const rec = (this.state?.redemptions || []).find((r) => r.id === item.firstRecordId);
            if (rec) {
                rec.fulfilledInRealLife = !rec.fulfilledInRealLife;
                this.sfx.playRedeemLoot();
                this.showLootToast(
                    rec.fulfilledInRealLife
                        ? `✦ 已使用并标记奖赏【${rec.title}】为现实已兑现！`
                        : `已将奖赏【${rec.title}】恢复为待现实兑现状态。`
                );
                this.renderAll();
                await saveGameState(this.state);
            }
        }
    }

    async deployGatlingPeaHere() {
        if (!this.world3d || !this.world3d.deployGatlingPeaAtHeroPosition) return null;
        const pose = this.world3d.deployGatlingPeaAtHeroPosition();
        if (!pose) return null;
        if (this.state?.hero) {
            this.state.hero.gatlingPeaPose = pose;
            await saveGameState(this.state);
        }
        this.sfx.playGatlingPeaBurst(4);
        this.showLootToast("✦ 已在你当前站立位置放置【机枪射手】！（点击它可触发八连发超强齐射，按 G 可随时重放）");
        return pose;
    }

    _getGatlingPeaIconDataUrl() {
        if (this._gatlingPeaIconCache) return this._gatlingPeaIconCache;
        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext("2d");
        if (!ctx) return ASSET_ICONS.goldCoin;

        // Deep forest emerald backdrop
        const bg = ctx.createRadialGradient(30, 28, 6, 32, 32, 36);
        bg.addColorStop(0, "#1f4e28");
        bg.addColorStop(1, "#0b1f12");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 64, 64);

        // Leafy stem base
        ctx.strokeStyle = "#22a538";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(26, 58);
        ctx.quadraticCurveTo(22, 46, 26, 36);
        ctx.stroke();

        ctx.fillStyle = "#34c749";
        ctx.beginPath();
        ctx.ellipse(18, 56, 9, 4.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(34, 56, 9, 4.5, 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Lime pea head
        const headGrad = ctx.createRadialGradient(23, 27, 3, 26, 31, 15);
        headGrad.addColorStop(0, "#b8ff66");
        headGrad.addColorStop(0.6, "#57d131");
        headGrad.addColorStop(1, "#278718");
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(26, 31, 13.5, 0, Math.PI * 2);
        ctx.fill();

        // Snout & 4 gunmetal Gatling barrels
        ctx.fillStyle = "#45b827";
        ctx.beginPath();
        ctx.ellipse(41, 32, 7.5, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(46, 32, 6.2, 0, Math.PI * 2);
        ctx.fill();

        const barrelOffsets = [[-3, -2.5], [-3, 2.5], [1, -3.5], [1, 3.5]];
        for (const [bx, by] of barrelOffsets) {
            ctx.fillStyle = "#64748b";
            ctx.fillRect(45 + bx, 30.6 + by, 13, 2.8);
            ctx.fillStyle = "#cbd5e1";
            ctx.fillRect(56 + bx, 30.2 + by, 2.4, 3.6);
        }

        // Fierce eye & brow
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.arc(31.5, 28.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(32.3, 27.6, 1.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#14380c";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(27.5, 24.5);
        ctx.lineTo(35.0, 26.8);
        ctx.stroke();

        // Olive-steel military helmet + rim
        const helmGrad = ctx.createLinearGradient(12, 12, 38, 25);
        helmGrad.addColorStop(0, "#7c8b6f");
        helmGrad.addColorStop(0.55, "#4b5742");
        helmGrad.addColorStop(1, "#2b3326");
        ctx.fillStyle = helmGrad;
        ctx.beginPath();
        ctx.arc(25.5, 24, 14.2, Math.PI * 1.03, Math.PI * 2.02);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#94a386";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(9.5, 24.2);
        ctx.quadraticCurveTo(26, 21.5, 41.5, 24.5);
        ctx.stroke();

        // Golden legendary border frame
        ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, 61, 61);

        this._gatlingPeaIconCache = c.toDataURL("image/png");
        return this._gatlingPeaIconCache;
    }

    _beginWowHearthstoneCast() {
        if (this._castBarHideTimer) {
            clearTimeout(this._castBarHideTimer);
            this._castBarHideTimer = null;
        }
        const castDurationSec = 3.2;
        if (this.wowCastBarWrap) {
            this.wowCastBarWrap.classList.remove("is-hidden", "is-complete", "is-interrupted");
            if (this.wowCastBarIcon) this.wowCastBarIcon.src = ASSET_ICONS.skills.family;
            if (this.wowCastBarLabel) this.wowCastBarLabel.textContent = "炉石";
            if (this.wowCastBarTime) this.wowCastBarTime.textContent = `${castDurationSec.toFixed(1)} 秒`;
            if (this.wowCastBarFill) this.wowCastBarFill.style.width = "0%";
            if (this.wowCastBarSpark) {
                this.wowCastBarSpark.style.left = "0%";
                this.wowCastBarSpark.style.display = "";
            }
        }
        this.sfx.playDruidShapeshift?.() || this.sfx.playPageTurn();

        if (!this.world3d || !this.world3d.webglReady) {
            this.setScene("yard");
            if (this.wowCastBarWrap) this.wowCastBarWrap.classList.add("is-hidden");
            this.showLootToast("✦ 炉石圣光闪耀！你已回到【闪金镇·中心十字路口】！");
            return;
        }

        this.world3d.startHearthstoneCast({
            duration: castDurationSec,
            onProgress: (elapsedSec, totalSec) => {
                if (!this.wowCastBarWrap) return;
                const pct = Math.max(0, Math.min(100, (elapsedSec / totalSec) * 100));
                const rem = Math.max(0, totalSec - elapsedSec);
                if (this.wowCastBarFill) this.wowCastBarFill.style.width = `${pct.toFixed(1)}%`;
                if (this.wowCastBarSpark) this.wowCastBarSpark.style.left = `${pct.toFixed(1)}%`;
                if (this.wowCastBarTime) this.wowCastBarTime.textContent = `${rem.toFixed(1)} 秒`;
            },
            onInterrupt: () => {
                this.sfx.playQuestClose();
                if (this.wowCastBarWrap) {
                    this.wowCastBarWrap.classList.add("is-interrupted");
                    if (this.wowCastBarLabel) this.wowCastBarLabel.textContent = "炉石 · 已打断";
                    if (this.wowCastBarTime) this.wowCastBarTime.textContent = "移动打断";
                    if (this.wowCastBarSpark) this.wowCastBarSpark.style.display = "none";
                    this._castBarHideTimer = setTimeout(() => {
                        this.wowCastBarWrap?.classList.add("is-hidden");
                    }, 650);
                }
            },
            onComplete: () => {
                this.sfx.playQuestAccept();
                this.world3d._updateCameraAndZones(1.0);
                if (this.wowCastBarWrap) {
                    this.wowCastBarWrap.classList.add("is-complete");
                    if (this.wowCastBarFill) this.wowCastBarFill.style.width = "100%";
                    if (this.wowCastBarSpark) this.wowCastBarSpark.style.display = "none";
                    if (this.wowCastBarLabel) this.wowCastBarLabel.textContent = "炉石 · 施法完成";
                    if (this.wowCastBarTime) this.wowCastBarTime.textContent = "0.0 秒";
                    this._castBarHideTimer = setTimeout(() => {
                        this.wowCastBarWrap?.classList.add("is-hidden");
                    }, 550);
                }
                this.showLootToast("✦ 炉石读条完成！圣光闪耀，你已传送回【闪金镇·中心十字路口】！");
            }
        });
    }

    /* ================= Toast & Backup ================= */

    showLootToast(message) {
        if (this._toastTimer) clearTimeout(this._toastTimer);
        this.lootToast.textContent = message;
        this.lootToast.classList.remove("is-hidden");
        this._toastTimer = setTimeout(() => {
            this.lootToast.classList.add("is-hidden");
        }, 4200);
    }

    async _handleExportBackup() {
        const jsonStr = await exportFullBackupJson(this.state);
        const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `cozy-forest-quest-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    async _handleImportBackup() {
        const file = this.importBackupInput.files?.[0];
        if (!file) return;
        try {
            const raw = await file.text();
            this.state = await importFullBackupJson(raw);
            this.allVaultFiles = await getAllProofFiles();
            this.backupModal.classList.add("is-hidden");
            this.showLootToast("存档与打卡资料库文件已完整恢复！");
            this.renderAll();
        } catch (err) {
            alert("恢复存档失败：" + (err?.message || "文件格式错误"));
        } finally {
            this.importBackupInput.value = "";
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    const app = new CozyForestQuestApp();
    window.__QUEST_CRAFT__ = app;
    app.init();
});
