/**
 * app.js - 《森友晴空小屋 · 森活委托录》动森风 100% AI 3D 美术主控制器（零矢量图 / 零 SVG）
 *
 * 核心场景与交互：
 * 1. 花溪小院 (yard) ⇄ 温馨小屋 (cabin) 双场景无缝联动 + Canvas 溪水波光/蝴蝶花瓣/阳光微尘动态氛围；
 * 2. 温馨午后原声吉他 + 木琴 + 溪流鸟鸣背景音乐（CozyForestAudioEngine），顶部一键开关；
 * 3. 三位专属位置 NPC：
 *    - 屋内 NPC【猫头鹰管家·博达】：负责主线任务与工作交付打卡；
 *    - 小院内 NPC【柴犬伙伴·麦麦】：负责运动锻炼与其他日常委托打卡；
 *    - 大树上 NPC【小松鼠礼官·果果】：负责在树屋查看与兑换现实心愿礼物；
 * 4. 独立一级目录【查看我的属性】：角色等级/铃钱/达成数总览、AI 年轮木盘属性罗盘（Canvas）与多维可扩展属性面板；
 * 5. 保留全格式文件上传打卡、独立【打卡资料库】、按月（YYYY-MM）过往历史检索、自主核算铃钱/XP/属性点与金光庆典特效。
 */
import { CozyForestAudioEngine } from "/apps/wow-quest-log/sfx.js";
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
} from "/apps/wow-quest-log/db.js";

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
    if (lv >= 20) return "晴空森屿荣誉岛主";
    if (lv >= 12) return "花溪木屋星光生活家";
    if (lv >= 7) return "森林暖阳筑梦师";
    if (lv >= 3) return "溪畔小院实干家";
    return "晴空溪谷新邻居";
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

        // Dual-scene stage elements
        this.campStage = document.getElementById("campStage");
        this.natureAmbientCanvas = document.getElementById("natureAmbientCanvas");
        this.sceneHintPill = document.getElementById("sceneHintPill");
        this.switchYardBtn = document.getElementById("switchYardBtn");
        this.switchCabinBtn = document.getElementById("switchCabinBtn");
        this.scenePortalBtn = document.getElementById("scenePortalBtn");
        this.scenePortalLabel = document.getElementById("scenePortalLabel");
        this.scenePortalBadge = document.getElementById("scenePortalBadge");
        this.campNpcsLayer = document.getElementById("campNpcsLayer");
        this.campHeroToken = document.getElementById("campHeroToken");
        this.campHeroNameTag = document.getElementById("campHeroNameTag");
        this.campEffectsLayer = document.getElementById("campEffectsLayer");
        this.npcQuickGrid = document.getElementById("npcQuickGrid");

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
        this.closeNpcModalBtn = document.getElementById("closeNpcModalBtn");

        this.questFormModal = document.getElementById("questFormModal");
        this.questFormTitle = document.getElementById("questFormModalTitle");
        this.questForm = document.getElementById("questForm");
        this.qFormSkillPlanGrid = document.getElementById("qFormSkillPlanGrid");
        this.closeQuestFormBtn = document.getElementById("closeQuestFormBtn");
        this.cancelQuestFormBtn = document.getElementById("cancelQuestFormBtn");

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

    _bindEvents() {
        this.heroNameText.addEventListener("click", async () => {
            const next = prompt("修改你的小院主理人昵称：", this.state.hero.name || "晴空小院主理人");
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

        this.muteToggleBtn.addEventListener("click", () => {
            this.sfx.toggleMute();
            this._renderAudioButtons();
        });

        // Sync music indicator once browser auto-unlocks BGM on first pointer interaction
        window.addEventListener("pointerdown", () => {
            setTimeout(() => this._renderAudioButtons(), 60);
        }, { passive: true });

        this.switchYardBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.setScene("yard", { spawnAtDoor: false });
        });
        this.switchCabinBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.setScene("cabin", { spawnAtDoor: false });
        });
        this.scenePortalBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (this.currentScene === "yard") {
                this.walkHeroTo(0.31, 0.44, () => {
                    this.sfx.playQuestOpen();
                    this.setScene("cabin", { spawnAtDoor: true });
                });
            } else {
                this.walkHeroTo(0.50, 0.84, () => {
                    this.sfx.playQuestOpen();
                    this.setScene("yard", { spawnAtDoor: true });
                });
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
                this.dimAiGenIconBtn.textContent = "AI 实时生成动森风图标";
            }
        });

        this.rAiGenIconBtn.addEventListener("click", async () => {
            const title = document.getElementById("rFormTitle").value.trim() || "cozy gift box with ribbon";
            this.rAiGenIconBtn.disabled = true;
            this.rAiGenIconBtn.textContent = "AI 生成中 (约3秒)...";
            try {
                const dataUrl = await generateCustomWowIconDataUrl(`cute gift item representing ${title}`);
                this.rFormIconUrl.value = dataUrl;
                this.rFormIconPreview.src = dataUrl;
            } catch (err) {
                alert("AI 实时绘图今日免费额度暂满，可直接从下方 12 款 AI 精绘 3D 图标中点选使用。");
            } finally {
                this.rAiGenIconBtn.disabled = false;
                this.rAiGenIconBtn.textContent = "AI 实时生成礼物图标";
            }
        });

        this.demoFanfareBtn.addEventListener("click", () => {
            this.sfx.playLevelUp();
            this.launchGoldenCelebration({
                questTitle: "晴空小屋成长庆典 · 升级金光仪式预览",
                pointsGained: 150,
                xpGained: 200,
                leveledUp: true,
                newLevel: this.state.hero.level,
                skillGains: { specialty: 5, physique: 4 }
            });
        });

        document.querySelectorAll(".wow-tab").forEach((btn) => {
            btn.addEventListener("click", () => this.switchTab(btn.dataset.tab));
        });

        document.querySelectorAll(".filter-pill").forEach((btn) => {
            btn.addEventListener("click", () => {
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

        this.campStage.addEventListener("click", (ev) => {
            if (ev.target.closest(".camp-npc") || ev.target.closest(".scene-portal-hotspot") || ev.target.closest(".scene-switch-group")) {
                return;
            }
            const rect = this.campStage.getBoundingClientRect();
            const nx = Math.min(0.92, Math.max(0.08, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const ny = Math.min(0.88, Math.max(0.26, (ev.clientY - rect.top) / Math.max(1, rect.height)));
            this.walkHeroTo(nx, ny);
        });

        window.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape") {
                this.closeAllModals();
                return;
            }
            const tag = (document.activeElement?.tagName || "").toLowerCase();
            if (["input", "textarea", "select"].includes(tag)) return;
            if (this.activeTab !== "camp" || !this._isNoModalOpen()) return;

            const step = 0.065;
            let moved = false;
            if (ev.key === "w" || ev.key === "W" || ev.key === "ArrowUp") { this.heroPos.y = Math.max(0.26, this.heroPos.y - step); moved = true; }
            if (ev.key === "s" || ev.key === "S" || ev.key === "ArrowDown") { this.heroPos.y = Math.min(0.88, this.heroPos.y + step); moved = true; }
            if (ev.key === "a" || ev.key === "A" || ev.key === "ArrowLeft") { this.heroPos.x = Math.max(0.08, this.heroPos.x - step); moved = true; }
            if (ev.key === "d" || ev.key === "D" || ev.key === "ArrowRight") { this.heroPos.x = Math.min(0.92, this.heroPos.x + step); moved = true; }

            if (moved) {
                ev.preventDefault();
                this._applyHeroTokenPos();
                this._checkHeroProximityToNpcsAndDoors();
            }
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

        this.closeNpcModalBtn.addEventListener("click", () => this.npcDialogModal.classList.add("is-hidden"));
        this.closeQuestFormBtn.addEventListener("click", () => this.questFormModal.classList.add("is-hidden"));
        this.cancelQuestFormBtn.addEventListener("click", () => this.questFormModal.classList.add("is-hidden"));
        this.closeDimFormBtn.addEventListener("click", () => this.dimensionFormModal.classList.add("is-hidden"));
        this.cancelDimFormBtn.addEventListener("click", () => this.dimensionFormModal.classList.add("is-hidden"));
        this.closeRewardFormBtn.addEventListener("click", () => this.rewardFormModal.classList.add("is-hidden"));
        this.cancelRewardFormBtn.addEventListener("click", () => this.rewardFormModal.classList.add("is-hidden"));

        this.questForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveQuestForm(); });
        this.dimensionForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveDimensionForm(); });
        this.rewardForm.addEventListener("submit", (ev) => { ev.preventDefault(); this._handleSaveRewardForm(); });

        this.backupMenuBtn.addEventListener("click", () => this.backupModal.classList.remove("is-hidden"));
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
        this._renderAudioButtons();
        this.renderAll();
        this._startNatureAmbientCanvas();
    }

    _isNoModalOpen() {
        return (
            this.npcDialogModal.classList.contains("is-hidden") &&
            this.questFormModal.classList.contains("is-hidden") &&
            this.dimensionFormModal.classList.contains("is-hidden") &&
            this.rewardFormModal.classList.contains("is-hidden") &&
            this.backupModal.classList.contains("is-hidden") &&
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
        this.closeFilePreview();
        this.closeCelebration();
    }

    _renderAudioButtons() {
        const musicOn = !this.sfx.muted && (this.sfx.bgmPlaying || this.sfx.wantBgm);
        this.bgmToggleBtn.textContent = musicOn ? "温馨音乐: 开" : "温馨音乐: 停";
        this.bgmToggleBtn.classList.toggle("is-music-on", musicOn);
        this.muteToggleBtn.textContent = this.sfx.muted ? "音效: 关" : "音效: 开";
    }

    setScene(sceneName, { spawnAtDoor = false } = {}) {
        const nextScene = sceneName === "cabin" ? "cabin" : "yard";
        this.currentScene = nextScene;
        this.campStage.dataset.scene = nextScene;
        this.sfx.setSceneAmbience(nextScene);

        if (nextScene === "cabin") {
            this.heroPos = spawnAtDoor ? { x: 0.30, y: 0.72 } : { x: 0.32, y: 0.72 };
        } else {
            this.heroPos = spawnAtDoor ? { x: 0.32, y: 0.50 } : { x: 0.56, y: 0.74 };
        }
        this.renderCamp();
    }

    async switchTab(tabName) {
        if (!this.tabViews[tabName]) return;
        this.activeTab = tabName;
        document.querySelectorAll(".wow-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.tab === tabName);
        });
        for (const [k, el] of Object.entries(this.tabViews)) {
            el.classList.toggle("is-hidden", k !== tabName);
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
    }

    renderHud() {
        const h = this.state.hero;
        const neededXp = xpForNextLevel(h.level);
        const pct = Math.min(100, Math.round(((Number(h.xp) || 0) / neededXp) * 100));
        const totalSkillPts = (this.state.dimensions || []).reduce((acc, d) => acc + (Number(d.points) || 0), 0);
        const rankTitle = getHeroRankTitle(h.level);

        this.heroLevelBadge.textContent = String(h.level || 1);
        this.heroNameText.textContent = h.name || "晴空小院主理人";
        this.campHeroNameTag.textContent = `Lv.${h.level || 1} ${h.name || "晴空小院主理人"}`;
        this.heroRankBadge.textContent = rankTitle;
        this.xpBarFill.style.width = `${pct}%`;
        this.xpBarLabel.textContent = `XP ${h.xp || 0} / ${neededXp}`;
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
            this.attrHeroName.textContent = h.name || "晴空小院主理人";
            this.attrHeroTitle.textContent = rankTitle;
            this.attrCardLevel.textContent = `Lv.${h.level || 1}`;
            this.attrCardBells.textContent = String(h.points || 0);
            this.attrCardQuests.textContent = String(completedQuests.length);
            this.attrCardTotalSkill.textContent = String(totalSkillPts);
        }
    }

    /* ================= Directory 1: Creek Courtyard ⇄ Cozy Cabin Stage & 3 Location-Bound NPCs ================= */

    renderCamp() {
        this.campStage.dataset.scene = this.currentScene;
        this._applyHeroTokenPos();
        this.campNpcsLayer.innerHTML = "";
        this.npcQuickGrid.innerHTML = "";

        const isYard = this.currentScene === "yard";
        this.switchYardBtn.className = isYard ? "wow-btn-crimson wow-btn-sm" : "wow-btn-stone wow-btn-sm";
        this.switchCabinBtn.className = !isYard ? "wow-btn-crimson wow-btn-sm" : "wow-btn-stone wow-btn-sm";

        const activeQuests = this.state.quests.filter((q) => q.status === "active");
        const cabinQuests = activeQuests.filter((q) => q.npcId === "commander");
        const yardQuests = activeQuests.filter((q) => q.npcId === "loremaster");

        if (isYard) {
            this.sceneHintPill.textContent = "花溪小院：小院找柴犬麦麦交运动其他 · 大树上找松鼠果果兑现实礼物 · 推门进屋找猫头鹰博达交主线工作";
            this.scenePortalBtn.style.left = "31%";
            this.scenePortalBtn.style.top = "36%";
            this.scenePortalLabel.textContent = "推门进温馨小屋 (主线/工作 NPC)";
            this.scenePortalBadge.textContent = String(cabinQuests.length);
            this.scenePortalBadge.classList.toggle("is-hidden", cabinQuests.length === 0);
        } else {
            this.sceneHintPill.textContent = "温馨小屋内：在书桌前向猫头鹰管家·博达提交主线工作打卡 · 点击下方出口可回到花溪小院与小溪树屋";
            this.scenePortalBtn.style.left = "50%";
            this.scenePortalBtn.style.top = "86%";
            this.scenePortalLabel.textContent = "走出小屋回到花溪小院";
            this.scenePortalBadge.textContent = String(yardQuests.length);
            this.scenePortalBadge.classList.toggle("is-hidden", yardQuests.length === 0);
        }

        for (const npc of NPCS) {
            const npcQuests = activeQuests.filter((q) => q.npcId === npc.id);
            const readyQuests = npcQuests.filter((q) => isQuestObjectivesAllDone(q));

            let markerSrc = ASSET_ICONS.markerExcl;
            let markerExtraClass = "";
            let subStatus = `点击发布${npc.roleTag}`;

            if (npc.id === "quartermaster") {
                const canBuy = this.state.rewards.filter(
                    (r) => (r.stock === -1 || r.stock > 0) && this.state.hero.points >= r.cost
                ).length;
                markerSrc = ASSET_ICONS.goldCoin;
                subStatus = canBuy > 0 ? `树上可兑 ${canBuy} 项现实礼物！` : "在树屋查看与兑换现实礼物";
            } else if (readyQuests.length > 0) {
                markerSrc = ASSET_ICONS.markerTurnIn;
                subStatus = `${readyQuests.length} 项委托可打卡领赏`;
            } else if (npcQuests.length > 0) {
                markerSrc = ASSET_ICONS.markerTurnIn;
                markerExtraClass = "is-silver";
                subStatus = `${npcQuests.length} 项委托进行中`;
            }

            // Render NPC token on stage if they belong to the currently active scene ("yard" or "cabin")
            if (npc.scene === this.currentScene) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "camp-npc" + (readyQuests.length > 0 ? " has-turnin" : "");
                btn.style.left = `${npc.posX * 100}%`;
                btn.style.top = `${npc.posY * 100}%`;
                btn.dataset.npcId = npc.id;

                const markerImg = document.createElement("img");
                markerImg.className = `npc-marker-img ${markerExtraClass}`;
                markerImg.src = markerSrc;
                markerImg.alt = "";
                if (npc.id === "quartermaster") {
                    markerImg.style.borderRadius = "50%";
                    markerImg.style.border = "2px solid #ffffff";
                }

                const disc = document.createElement("div");
                disc.className = "npc-avatar-disc";
                const img = document.createElement("img");
                img.src = npc.avatar;
                img.alt = npc.name;
                disc.appendChild(img);

                const plate = document.createElement("div");
                plate.className = "npc-nameplate";
                plate.textContent = `${npc.name}`;

                const sub = document.createElement("div");
                sub.className = "npc-subplate";
                sub.textContent = subStatus;

                btn.append(markerImg, disc, plate, sub);
                btn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));
                this.campNpcsLayer.appendChild(btn);
            }

            // Always render all 3 quick directory cards below the stage so player can jump to Indoor / Yard / Treehouse in 1 click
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
            cDesc.textContent = subStatus;
            cInfo.append(locChip, cTitle, cDesc);

            const cBtn = document.createElement("button");
            cBtn.type = "button";
            cBtn.className = readyQuests.length > 0 ? "wow-btn-gold wow-btn-sm" : "wow-btn-crimson wow-btn-sm";
            if (npc.id === "quartermaster") {
                cBtn.className = "wow-btn-gold wow-btn-sm";
                cBtn.textContent = "上树看礼物";
            } else {
                cBtn.textContent = npcQuests.length > 0 ? `去交任务 (${npcQuests.length})` : "新建任务";
            }
            cBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));

            card.append(cImg, cInfo, cBtn);
            this.npcQuickGrid.appendChild(card);
        }
    }

    _startNatureAmbientCanvas() {
        const canvas = this.natureAmbientCanvas;
        if (!canvas) return;

        // Animated butterflies, drifting blossom petals & creek water sparkles (100% Canvas, 0 SVG)
        this._ambientEntities = {
            butterflies: Array.from({ length: 4 }, (_, i) => ({
                x: 0.18 + i * 0.2,
                y: 0.35 + (i % 2) * 0.18,
                vx: (i % 2 === 0 ? 1 : -1) * (0.0005 + Math.random() * 0.0004),
                vy: (Math.random() - 0.5) * 0.0004,
                phase: Math.random() * Math.PI * 2,
                color: i % 2 === 0 ? "#fde047" : "#fb923c"
            })),
            petals: Array.from({ length: 14 }, () => ({
                x: Math.random(),
                y: Math.random(),
                vx: 0.0003 + Math.random() * 0.0005,
                vy: 0.0005 + Math.random() * 0.0006,
                r: 2.5 + Math.random() * 2.5,
                phase: Math.random() * Math.PI * 2
            })),
            creekSparkles: Array.from({ length: 18 }, () => ({
                x: 0.06 + Math.random() * 0.88,
                y: 0.72 + Math.random() * 0.22,
                phase: Math.random() * Math.PI * 2,
                speed: 0.03 + Math.random() * 0.04
            }))
        };

        const loop = () => {
            if (this.activeTab === "camp" && canvas.offsetWidth > 0) {
                if (canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) {
                    canvas.width = canvas.offsetWidth;
                    canvas.height = canvas.offsetHeight;
                }
                const ctx = canvas.getContext("2d");
                const W = canvas.width;
                const H = canvas.height;
                ctx.clearRect(0, 0, W, H);

                if (this.currentScene === "yard") {
                    // 1. Creek water sun-sparkles along bottom stream
                    for (const sp of this._ambientEntities.creekSparkles) {
                        sp.phase += sp.speed;
                        const alpha = Math.max(0, Math.sin(sp.phase)) * 0.75;
                        if (alpha > 0.05) {
                            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                            ctx.beginPath();
                            ctx.ellipse(sp.x * W, sp.y * H, 4.5, 1.8, 0, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }

                    // 2. Drifting cherry/apple blossom petals
                    for (const pt of this._ambientEntities.petals) {
                        pt.phase += 0.03;
                        pt.x += pt.vx + Math.sin(pt.phase) * 0.0003;
                        pt.y += pt.vy;
                        if (pt.x > 1.03) pt.x = -0.02;
                        if (pt.y > 1.03) {
                            pt.y = -0.02;
                            pt.x = Math.random();
                        }
                        ctx.fillStyle = "rgba(255, 218, 228, 0.82)";
                        ctx.beginPath();
                        ctx.ellipse(pt.x * W, pt.y * H, pt.r, pt.r * 0.65, pt.phase, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // 3. Fluttering garden butterflies
                    for (const bf of this._ambientEntities.butterflies) {
                        bf.phase += 0.16;
                        bf.x += bf.vx;
                        bf.y += bf.vy + Math.sin(bf.phase * 0.25) * 0.0005;
                        if (bf.x < 0.1 || bf.x > 0.9) bf.vx *= -1;
                        if (bf.y < 0.2 || bf.y > 0.78) bf.vy *= -1;

                        const bx = bf.x * W;
                        const by = bf.y * H;
                        const wingSpan = 4 + Math.abs(Math.sin(bf.phase)) * 5.5;

                        ctx.fillStyle = bf.color;
                        ctx.beginPath();
                        ctx.ellipse(bx - wingSpan * 0.5, by, wingSpan * 0.6, 4.2, -0.3, 0, Math.PI * 2);
                        ctx.ellipse(bx + wingSpan * 0.5, by, wingSpan * 0.6, 4.2, 0.3, 0, Math.PI * 2);
                        ctx.fill();
                    }
                } else {
                    // Warm sunlit floating dust-motes inside the cozy wooden cabin
                    for (const pt of this._ambientEntities.petals) {
                        pt.phase += 0.02;
                        pt.x += Math.sin(pt.phase) * 0.00025;
                        pt.y -= 0.00025;
                        if (pt.y < 0.05) pt.y = 0.92;
                        const alpha = 0.22 + Math.abs(Math.sin(pt.phase)) * 0.38;
                        ctx.fillStyle = `rgba(254, 243, 199, ${alpha})`;
                        ctx.beginPath();
                        ctx.arc(pt.x * W, pt.y * H, pt.r * 0.85, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
            this._ambientAnimId = requestAnimationFrame(loop);
        };
        this._ambientAnimId = requestAnimationFrame(loop);
    }

    _applyHeroTokenPos() {
        this.campHeroToken.style.left = `${this.heroPos.x * 100}%`;
        this.campHeroToken.style.top = `${this.heroPos.y * 100}%`;
    }

    walkHeroTo(nx, ny, onArrived = null) {
        this.heroPos = { x: nx, y: ny };
        this._applyHeroTokenPos();
        if (typeof onArrived === "function") {
            setTimeout(onArrived, 320);
        } else {
            setTimeout(() => this._checkHeroProximityToNpcsAndDoors(), 350);
        }
    }

    _checkHeroProximityToNpcsAndDoors() {
        // Check door portal proximity first
        if (this.currentScene === "yard") {
            if (Math.hypot(this.heroPos.x - 0.31, this.heroPos.y - 0.39) < 0.075) {
                this.sfx.playQuestOpen();
                this.setScene("cabin", { spawnAtDoor: true });
                return;
            }
        } else {
            if (Math.hypot(this.heroPos.x - 0.50, this.heroPos.y - 0.86) < 0.075) {
                this.sfx.playQuestOpen();
                this.setScene("yard", { spawnAtDoor: true });
                return;
            }
        }

        const sceneNpcs = NPCS.filter((n) => n.scene === this.currentScene);
        for (const npc of sceneNpcs) {
            const dx = this.heroPos.x - npc.posX;
            const dy = this.heroPos.y - (npc.posY + 0.10);
            if (Math.hypot(dx, dy) < 0.09) {
                this.openNpcInteraction(npc.id);
                break;
            }
        }
    }

    approachAndInteractNpc(npcId, preselectQuestId = "") {
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return;
        if (this.activeTab !== "camp") {
            this.switchTab("camp");
        }
        if (this.currentScene !== npc.scene) {
            this.setScene(npc.scene, { spawnAtDoor: true });
        }
        const targetX = npc.posX;
        const targetY = Math.min(0.84, npc.posY + 0.15);
        this.walkHeroTo(targetX, targetY, () => {
            this.openNpcInteraction(npc.id, preselectQuestId);
        });
    }

    openNpcInteraction(npcId, preselectQuestId = "") {
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return;

        this.sfx.playQuestOpen();
        this.activeNpcModalId = npc.id;
        this.stagedProofs = [];

        this.npcModalAvatar.src = npc.avatar;
        this.npcModalName.textContent = `${npc.name} · ${npc.title}`;
        if (this.npcModalLocBadge) {
            this.npcModalLocBadge.textContent = npc.locationBadge;
        }

        // Special interactive treehouse gift dialog for Squirrel NPC 果果 up in the tree!
        if (npc.id === "quartermaster") {
            this.npcModalQuote.textContent = npc.greetingIdle;
            this._renderTreeSquirrelGiftDialog(npc);
            this.npcDialogModal.classList.remove("is-hidden");
            return;
        }

        const npcActiveQuests = this.state.quests.filter(
            (q) => q.status === "active" && q.npcId === npc.id
        );

        if (preselectQuestId && npcActiveQuests.some((q) => q.id === preselectQuestId)) {
            this.activeTurnInQuestId = preselectQuestId;
        } else {
            this.activeTurnInQuestId = npcActiveQuests[0]?.id || "";
        }

        this.npcModalQuote.textContent = npcActiveQuests.length > 0 ? npc.greetingTurnIn : npc.greetingIdle;
        this._renderNpcDialogBody(npc, npcActiveQuests);
        this.npcDialogModal.classList.remove("is-hidden");
    }

    _renderTreeSquirrelGiftDialog(npc) {
        this.npcDialogBody.innerHTML = "";
        const curPoints = Number(this.state.hero.points) || 0;

        const balanceBar = document.createElement("div");
        balanceBar.style.cssText = "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:10px 14px;border-radius:14px;background:#fff9e6;border:2px solid #f6d06b;margin-bottom:12px;";
        balanceBar.innerHTML = `
            <div style="display:flex;align-items:center;gap:8px;font-weight:900;color:#92400e;">
                <img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" />
                <span>当前持有铃钱点数：${curPoints}</span>
            </div>
            <button id="treeAddGiftQuickBtn" type="button" class="wow-btn-stone wow-btn-sm">+ 新增现实礼物</button>
        `;
        this.npcDialogBody.appendChild(balanceBar);

        balanceBar.querySelector("#treeAddGiftQuickBtn").addEventListener("click", () => {
            this.npcDialogModal.classList.add("is-hidden");
            this.openRewardForm();
        });

        const listWrap = document.createElement("div");
        listWrap.style.cssText = "display:flex;flex-direction:column;gap:10px;max-height:320px;overflow-y:auto;padding-right:2px;";

        for (const rw of this.state.rewards) {
            const soldOut = rw.stock === 0;
            const canAfford = !soldOut && curPoints >= rw.cost;
            const iconSrc = rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default;

            const row = document.createElement("div");
            row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:14px;background:var(--cream-card);border:1.5px solid var(--wood-border);";
            row.innerHTML = `
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <img src="${iconSrc}" alt="" style="width:44px;height:44px;border-radius:10px;border:1.5px solid var(--wood-border);object-fit:cover;flex-shrink:0;" />
                    <div style="min-width:0;">
                        <div style="font-weight:800;color:var(--wood-dark);font-size:14px;">${rw.title}</div>
                        <div style="font-size:12px;color:#b45309;font-weight:800;">需要 ${rw.cost} 铃钱 · ${rw.stock === -1 ? "不限次" : `库存 ${rw.stock}`}</div>
                    </div>
                </div>
            `;
            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            buyBtn.className = canAfford ? "wow-btn-gold wow-btn-sm" : "wow-btn-stone wow-btn-sm";
            buyBtn.disabled = !canAfford;
            buyBtn.textContent = soldOut ? "已兑完" : (canAfford ? "立即兑换" : `差 ${rw.cost - curPoints}`);
            buyBtn.addEventListener("click", async () => {
                await this._redeemReward(rw);
                this._renderTreeSquirrelGiftDialog(npc);
            });
            row.appendChild(buyBtn);
            listWrap.appendChild(row);
        }
        this.npcDialogBody.appendChild(listWrap);

        const footer = document.createElement("div");
        footer.style.cssText = "display:flex;justify-content:flex-end;margin-top:14px;";
        const fullShopBtn = document.createElement("button");
        fullShopBtn.type = "button";
        fullShopBtn.className = "wow-btn-crimson wow-btn-sm";
        fullShopBtn.textContent = "前往完整大树礼物兑换目录";
        fullShopBtn.addEventListener("click", () => {
            this.npcDialogModal.classList.add("is-hidden");
            this.switchTab("shop");
        });
        footer.appendChild(fullShopBtn);
        this.npcDialogBody.appendChild(footer);
    }

    _renderNpcDialogBody(npc, npcActiveQuests) {
        this.npcDialogBody.innerHTML = "";

        if (npcActiveQuests.length === 0) {
            const emptyBox = document.createElement("div");
            emptyBox.innerHTML = `
                <p style="margin: 8px 0 16px; font-size: 14px; color: var(--ink-main);">
                    当前你在 <strong>${npc.locationBadge} · ${npc.name}</strong> 处暂无待交差的进行中委托（职责：${npc.roleTag}）。立即记下一项新目标吧！
                </p>
            `;
            const createBtn = document.createElement("button");
            createBtn.type = "button";
            createBtn.className = "wow-btn-crimson";
            createBtn.textContent = `向 ${npc.name} 发布新委托`;
            createBtn.addEventListener("click", () => {
                this.npcDialogModal.classList.add("is-hidden");
                this.openQuestForm({ defaultNpcId: npc.id });
            });
            emptyBox.appendChild(createBtn);
            this.npcDialogBody.appendChild(emptyBox);
            return;
        }

        if (npcActiveQuests.length > 1) {
            const selWrap = document.createElement("div");
            selWrap.style.marginBottom = "12px";
            const lbl = document.createElement("div");
            lbl.style.fontWeight = "800";
            lbl.style.fontSize = "12.5px";
            lbl.style.marginBottom = "5px";
            lbl.textContent = "选择要向 NPC 打卡提交的委托：";
            const sel = document.createElement("select");
            sel.id = "npcQuestSelect";
            sel.className = "wow-select";

            for (const q of npcActiveQuests) {
                const opt = document.createElement("option");
                opt.value = q.id;
                const readyTag = isQuestObjectivesAllDone(q) ? "[已完成目标] " : "[进行中] ";
                opt.textContent = `${readyTag}${q.title} (预设 ${q.basePoints} 铃钱)`;
                if (q.id === this.activeTurnInQuestId) opt.selected = true;
                sel.appendChild(opt);
            }
            sel.addEventListener("change", () => {
                this.activeTurnInQuestId = sel.value;
                this.stagedProofs = [];
                this._renderNpcDialogBody(npc, npcActiveQuests);
            });
            selWrap.append(lbl, sel);
            this.npcDialogBody.appendChild(selWrap);
        }

        const quest = npcActiveQuests.find((q) => q.id === this.activeTurnInQuestId) || npcActiveQuests[0];

        const titleEl = document.createElement("h4");
        titleEl.style.margin = "0 0 8px";
        titleEl.style.fontSize = "17px";
        titleEl.style.color = "var(--wood-dark)";
        titleEl.style.display = "flex";
        titleEl.style.alignItems = "center";
        titleEl.style.gap = "8px";
        titleEl.innerHTML = `<img src="${ASSET_ICONS.markerTurnIn}" alt="" style="width:24px;height:24px;object-fit:contain;" /><span>${quest.title}</span>`;
        this.npcDialogBody.appendChild(titleEl);

        if (Array.isArray(quest.objectives) && quest.objectives.length > 0) {
            const objWrap = document.createElement("div");
            objWrap.className = "objectives-list";
            objWrap.style.marginBottom = "12px";
            for (const obj of quest.objectives) {
                const row = document.createElement("label");
                row.className = "objective-item" + (obj.done ? " is-done" : "");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.checked = Boolean(obj.done);
                cb.addEventListener("change", async () => {
                    obj.done = cb.checked;
                    this.sfx.playObjectiveTick();
                    await saveGameState(this.state);
                    this.renderHud();
                    this.renderCamp();
                    row.classList.toggle("is-done", obj.done);
                });
                const span = document.createElement("span");
                span.textContent = obj.text;
                row.append(cb, span);
                objWrap.appendChild(row);
            }
            this.npcDialogBody.appendChild(objWrap);
        }

        // Step 1: Any-format Proof File Upload / Paste Zone
        const step1Title = document.createElement("div");
        step1Title.className = "parchment-section-title";
        step1Title.textContent = "第一步 · 上传打卡凭证（支持截图或任意类型文档/文件，自动存入打卡资料库）";
        this.npcDialogBody.appendChild(step1Title);

        const uploadZone = document.createElement("div");
        uploadZone.id = "proofUploadZone";
        uploadZone.className = "proof-upload-zone";

        const fileInput = document.createElement("input");
        fileInput.id = "proofFileInput";
        fileInput.type = "file";
        fileInput.multiple = true;
        fileInput.className = "is-hidden";

        const uploadPrompt = document.createElement("div");
        uploadPrompt.innerHTML = `
            <div style="font-weight: 800; font-size: 13.5px; color: var(--leaf-dark); margin-bottom: 3px;">
                点击上传截图或任意打卡文件（PDF/Word/表格/代码/音视频等） · 支持拖拽或 Ctrl+V 粘贴截图
            </div>
            <div id="proofValidationStatus" style="font-size: 12px; color: #b45309;">
                需至少附上 1 份完工截图或打卡文件，方可向 NPC 交任务领赏
            </div>
        `;
        uploadZone.append(fileInput, uploadPrompt);
        uploadZone.addEventListener("click", () => fileInput.click());
        uploadZone.addEventListener("dragover", (ev) => ev.preventDefault());
        uploadZone.addEventListener("drop", (ev) => {
            ev.preventDefault();
            const files = Array.from(ev.dataTransfer?.files || []);
            if (files.length > 0) this._stageProofFiles(files);
        });
        fileInput.addEventListener("change", () => {
            if (fileInput.files?.length) {
                this._stageProofFiles(Array.from(fileInput.files));
                fileInput.value = "";
            }
        });
        this.npcDialogBody.appendChild(uploadZone);

        const stagedRow = document.createElement("div");
        stagedRow.id = "stagedProofsRow";
        stagedRow.className = "staged-proofs-row";
        this.npcDialogBody.appendChild(stagedRow);

        // Step 2: Player Self Accounting for Bells + XP + Personal Attributes
        const settleBox = document.createElement("div");
        settleBox.className = "settle-box";

        const basePts = Math.max(1, Number(quest.basePoints) || 50);
        const baseXp = Math.max(10, Number(quest.baseXp) || Math.round(basePts * 1.2));

        settleBox.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
                <strong style="font-size: 14px; color: var(--wood-dark);">第二步 · 自主核算铃钱点数、经验与个人属性成长</strong>
                <span style="font-size: 12px; color: var(--ink-sub);">预设参考：${basePts} 铃钱 / ${baseXp} XP</span>
            </div>
            <div class="multiplier-chips">
                <button type="button" class="mult-chip" data-mult="0.8">80% 达成</button>
                <button type="button" class="mult-chip" data-mult="1">100% 标准</button>
                <button type="button" class="mult-chip" data-mult="1.25">125% 优质</button>
                <button type="button" class="mult-chip" data-mult="1.5">150% 超额惊喜</button>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin-bottom: 10px;">
                <div class="settle-input-row">
                    <img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" />
                    <span style="font-weight: 800; color: var(--wood-dark);">获得铃钱：</span>
                    <input type="number" id="settlePointsInput" class="settle-points-input" min="1" max="999999" value="${basePts}" />
                </div>
                <div class="settle-input-row">
                    <span style="font-weight: 800; color: var(--leaf-dark);">升级经验 XP：</span>
                    <input type="number" id="settleXpInput" class="settle-points-input" min="1" max="999999" value="${baseXp}" style="color: var(--leaf-dark); border-color: var(--leaf-green);" />
                </div>
            </div>
            <div style="font-size: 12.5px; font-weight: 800; color: var(--wood-dark); margin-bottom: 6px;">
                本次增加的个人属性点数（同步记入「查看我的属性」面板）：
            </div>
            <div id="turnInSkillsGrid" class="skill-plan-grid"></div>
            <div style="margin-top: 10px;">
                <input type="text" id="settleNoteInput" class="wow-input" placeholder="可选：记录一句今日心得或收获备注..." />
            </div>
        `;
        this.npcDialogBody.appendChild(settleBox);

        const turnInSkillsGrid = settleBox.querySelector("#turnInSkillsGrid");
        const plan = quest.skillPlan || {};
        for (const dim of this.state.dimensions || []) {
            const chip = document.createElement("label");
            chip.className = "skill-plan-chip";
            const defVal = Number(plan[dim.id] ?? 0);
            const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;
            chip.innerHTML = `
                <span style="display:inline-flex;align-items:center;gap:5px;">
                    <img src="${iconSrc}" alt="" class="ai-icon-inline" />
                    <span>${dim.name}</span>
                </span>
                <input type="number" min="0" max="999" value="${defVal}" data-turnin-dim="${dim.id}" />
            `;
            turnInSkillsGrid.appendChild(chip);
        }

        const ptsInput = settleBox.querySelector("#settlePointsInput");
        const xpInput = settleBox.querySelector("#settleXpInput");
        settleBox.querySelectorAll("[data-mult]").forEach((chip) => {
            chip.addEventListener("click", () => {
                const m = Number(chip.dataset.mult) || 1;
                ptsInput.value = String(Math.max(1, Math.round(basePts * m)));
                xpInput.value = String(Math.max(10, Math.round(baseXp * m)));
                this._updateConfirmTurnInBtnText();
            });
        });
        ptsInput.addEventListener("input", () => this._updateConfirmTurnInBtnText());

        const footer = document.createElement("div");
        footer.style.display = "flex";
        footer.style.flexWrap = "wrap";
        footer.style.alignItems = "center";
        footer.style.justifyContent = "space-between";
        footer.style.gap = "10px";
        footer.style.marginTop = "16px";

        const newQuestHereBtn = document.createElement("button");
        newQuestHereBtn.type = "button";
        newQuestHereBtn.className = "wow-btn-stone wow-btn-sm";
        newQuestHereBtn.textContent = `+ 向${npc.name.split("·")[1] || npc.name}新建任务`;
        newQuestHereBtn.addEventListener("click", () => {
            this.npcDialogModal.classList.add("is-hidden");
            this.openQuestForm({ defaultNpcId: npc.id });
        });

        const submitBtn = document.createElement("button");
        submitBtn.type = "button";
        submitBtn.id = "confirmTurnInBtn";
        submitBtn.className = "wow-btn-crimson";
        submitBtn.disabled = true;
        submitBtn.addEventListener("click", () => this._completeQuestTurnIn(quest));

        footer.append(newQuestHereBtn, submitBtn);
        this.npcDialogBody.appendChild(footer);

        this._refreshStagedProofsDom();
        this._updateConfirmTurnInBtnText();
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
                rm.style.color = "#c94e2c";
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
                statusEl.style.color = "#27794b";
                statusEl.style.fontWeight = "800";
                statusEl.textContent = `已附上 ${this.stagedProofs.length} 份完工打卡凭证（提交后自动归档至「打卡资料库」）`;
            } else {
                statusEl.style.color = "#b45309";
                statusEl.style.fontWeight = "700";
                statusEl.textContent = "需至少附上 1 份完工截图或任意打卡文件，方可向 NPC 交任务领赏";
            }
        }
    }

    _updateConfirmTurnInBtnText() {
        const btn = document.getElementById("confirmTurnInBtn");
        const ptsInput = document.getElementById("settlePointsInput");
        if (!btn || !ptsInput) return;
        if (this._stagingInFlight > 0) {
            btn.disabled = true;
            btn.textContent = "正在读取打卡文件...";
            return;
        }
        const pts = Math.max(1, Math.floor(Number(ptsInput.value) || 0));
        btn.disabled = this.stagedProofs.length === 0 || pts <= 0;
        btn.textContent = this.stagedProofs.length === 0
            ? "请先上传打卡截图或文件"
            : `提交打卡并领取 ${pts} 铃钱`;
    }

    async _completeQuestTurnIn(quest) {
        if (this.stagedProofs.length === 0) return;
        const ptsInput = document.getElementById("settlePointsInput");
        const xpInput = document.getElementById("settleXpInput");
        const noteInput = document.getElementById("settleNoteInput");

        const settledPoints = Math.max(1, Math.floor(Number(ptsInput?.value) || quest.basePoints || 50));
        const settledXp = Math.max(1, Math.floor(Number(xpInput?.value) || quest.baseXp || 80));
        const settleNote = (noteInput?.value || "").trim();

        const settledSkills = {};
        document.querySelectorAll("[data-turnin-dim]").forEach((inp) => {
            const dimId = inp.dataset.turninDim;
            const val = Math.max(0, Math.floor(Number(inp.value) || 0));
            if (val > 0) settledSkills[dimId] = val;
        });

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
        quest.settleNote = settleNote;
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
        beam.style.left = `${this.heroPos.x * 100}%`;
        beam.style.top = `${this.heroPos.y * 100}%`;

        const gain = document.createElement("div");
        gain.className = "floating-gain";
        gain.style.left = `${this.heroPos.x * 100}%`;
        gain.style.top = `${(this.heroPos.y - 0.08) * 100}%`;
        gain.textContent = `+${points} 铃钱!`;

        this.campEffectsLayer.append(beam, gain);
        setTimeout(() => {
            beam.remove();
            gain.remove();
        }, 1600);
    }

    /* ================= Uplifting Golden Flash & Level-Up Celebration ================= */

    launchGoldenCelebration({ questTitle, pointsGained, xpGained, leveledUp, newLevel, skillGains = {} }) {
        this.celebEyebrow.textContent = leveledUp
            ? "LEVEL UP · 现实与角色同步成长"
            : "QUEST COMPLETED · 森活委托达成";
        this.celebHeadline.textContent = leveledUp
            ? `暖阳金光！晋升至 Lv.${newLevel}`
            : "晴空金光！委托圆满达成";
        this.celebQuestName.textContent = `已完成：【${questTitle}】`;

        if (leveledUp) {
            this.celebLevelUpBox.textContent = `解锁新头衔：Lv.${newLevel} ${getHeroRankTitle(newLevel)}`;
            this.celebLevelUpBox.classList.remove("is-hidden");
        } else {
            this.celebLevelUpBox.classList.add("is-hidden");
        }

        this.celebRewardsRow.innerHTML = `
            <span class="celeb-gain-pill" style="display:inline-flex;align-items:center;gap:6px;">
                <img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" />
                <span>铃钱点数 +${pointsGained}</span>
            </span>
            <span class="celeb-gain-pill" style="color:var(--leaf-dark); border-color:#86efac; background:var(--leaf-soft);">角色经验 +${xpGained} XP</span>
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
            const pct = Math.round((inLvPts / 20) * 100);
            const iconSrc = dim.iconUrl || ASSET_ICONS.skills[dim.id] || ASSET_ICONS.skills.custom;

            const card = document.createElement("div");
            card.className = "dim-row-card";

            const top = document.createElement("div");
            top.className = "dim-row-top";

            const left = document.createElement("div");
            left.className = "dim-title-group";
            left.innerHTML = `
                <div class="dim-icon-box"><img src="${iconSrc}" alt="${dim.name}" class="dim-icon-img" /></div>
                <span style="color:${dim.color || "#38a169"};">${dim.name}</span>
                <span class="dim-lv-badge">Lv.${dimLv}</span>
            `;

            const right = document.createElement("div");
            right.style.display = "flex";
            right.style.alignItems = "center";
            right.style.gap = "8px";
            right.innerHTML = `<strong style="color:var(--wood-dark); font-size:13.5px;">累计 ${pts} 点 (${inLvPts}/20)</strong>`;

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-btn-stone wow-btn-sm";
            editBtn.textContent = "编辑";
            editBtn.addEventListener("click", () => this.openDimensionForm(dim));
            right.appendChild(editBtn);

            if (dims.length > 3) {
                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.className = "wow-btn-stone wow-btn-sm";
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

            top.append(left, right);
            card.appendChild(top);

            const track = document.createElement("div");
            track.className = "dim-prof-track";
            const fill = document.createElement("div");
            fill.className = "dim-prof-fill";
            fill.style.width = `${pct}%`;
            fill.style.background = dim.color || "#38a169";
            track.appendChild(fill);
            card.appendChild(track);

            if (dim.desc) {
                const dEl = document.createElement("div");
                dEl.style.fontSize = "12px";
                dEl.style.color = "var(--ink-sub)";
                dEl.style.marginTop = "6px";
                dEl.textContent = dim.desc;
                card.appendChild(dEl);
            }

            this.dimensionsList.appendChild(card);
        }

        this._renderAstrolabeCanvas(dims);
    }

    _renderAstrolabeCanvas(dims) {
        const canvas = this.astrolabeCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2;
        const maxR = 110;

        ctx.clearRect(0, 0, W, H);
        // Warm subtle glaze over the AI wooden tree-ring plaque so emerald lines & dark-wood labels read crisply
        ctx.fillStyle = "rgba(255, 252, 240, 0.24)";
        ctx.fillRect(0, 0, W, H);

        const N = Math.max(3, dims.length);
        const maxVal = Math.max(20, ...dims.map((d) => Number(d.points) || 0));
        const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;

        // Soft guide spokes
        ctx.strokeStyle = "rgba(89, 58, 30, 0.22)";
        ctx.lineWidth = 1.2;
        dims.forEach((_, i) => {
            const a = angleAt(i);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
            ctx.stroke();
        });

        // Cozy leaf-emerald growth polygon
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
        ctx.fillStyle = "rgba(56, 161, 105, 0.34)";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#27794b";
        ctx.stroke();

        // Attribute nodes & clear pill labels
        ctx.font = "bold 13px 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        dims.forEach((d, i) => {
            const a = angleAt(i);
            const ratio = Math.max(0.18, Math.min(1, (Number(d.points) || 0) / maxVal));
            const px = cx + Math.cos(a) * maxR * ratio;
            const py = cy + Math.sin(a) * maxR * ratio;

            ctx.beginPath();
            ctx.arc(px, py, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = "#fbbf24";
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();

            const lx = cx + Math.cos(a) * (maxR + 34);
            const ly = cy + Math.sin(a) * (maxR + 30);
            const label = `${d.name}`;
            const tw = ctx.measureText(label).width + 14;
            ctx.fillStyle = "rgba(255, 253, 246, 0.92)";
            ctx.beginPath();
            ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 10);
            ctx.fill();
            ctx.strokeStyle = "rgba(140, 98, 57, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.fillStyle = "#3d2c1e";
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
            <span class="month-stat-pill" style="color:#b45309;">收获铃钱 ${totalGold}</span>
            <span class="month-stat-pill" style="color:var(--leaf-dark);">累计经验 ${totalXp} XP</span>
            <span class="month-stat-pill" style="color:#1d7ec2;">归档凭证 ${totalFiles} 份</span>
        `;
    }

    async _renderQuestDetailParchment(q) {
        this.questDetailPane.innerHTML = "";
        if (!q) {
            this.questDetailPane.innerHTML = `
                <div style="padding: 40px 12px; text-align: center; color: var(--ink-sub);">
                    <h3 style="margin: 0 0 8px; color: var(--wood-dark);">森友晴空小屋 · 委托手账</h3>
                    <p style="margin: 0;">在左侧选择一项委托查看详情，或新建一项主线工作与小院运动目标。</p>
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
        const nTag = document.createElement("span");
        nTag.className = "parchment-tag";
        nTag.textContent = `${npc.locationBadge} · ${npc.name}`;
        tags.append(rTag, nTag);

        if (q.completedMonth) {
            const mTag = document.createElement("span");
            mTag.className = "parchment-tag";
            mTag.textContent = `归档月份：${formatMonthLabel(q.completedMonth)}`;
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
            dTitle.textContent = "委托说明";
            const desc = document.createElement("p");
            desc.className = "parchment-desc";
            desc.textContent = q.description;
            this.questDetailPane.append(dTitle, desc);
        }

        const oTitle = document.createElement("div");
        oTitle.className = "parchment-section-title";
        oTitle.textContent = "执行步骤";
        const oList = document.createElement("div");
        oList.className = "objectives-list";

        for (const obj of q.objectives || []) {
            const row = document.createElement("label");
            row.className = "objective-item" + (obj.done ? " is-done" : "");
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = Boolean(obj.done);
            cb.disabled = q.status === "completed";
            cb.addEventListener("change", async () => {
                obj.done = cb.checked;
                this.sfx.playObjectiveTick();
                await saveGameState(this.state);
                this.renderAll();
            });
            const txt = document.createElement("span");
            txt.textContent = obj.text;
            row.append(cb, txt);
            oList.appendChild(row);
        }
        this.questDetailPane.append(oTitle, oList);

        const rTitle = document.createElement("div");
        rTitle.className = "parchment-section-title";
        rTitle.textContent = q.status === "completed" ? "实际结算奖励与个人属性成长" : "预设奖励与属性成长（交任务时由你最终核算）";

        const skillsMap = q.status === "completed" ? (q.settledSkills || {}) : (q.skillPlan || {});
        const skillLabels = Object.entries(skillsMap)
            .filter(([, v]) => Number(v) > 0)
            .map(([dimId, v]) => {
                const dim = (this.state.dimensions || []).find((d) => d.id === dimId);
                return dim ? `${dim.name} +${v}` : "";
            })
            .filter(Boolean);

        const rBox = document.createElement("div");
        rBox.className = "parchment-reward-box";
        const ptsVal = q.status === "completed" ? q.settledPoints : q.basePoints;
        const xpVal = q.status === "completed" ? (q.settledXp || 0) : (q.baseXp || Math.round(ptsVal * 1.2));
        rBox.innerHTML = `<img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" /><span>${ptsVal} 铃钱  ·  ${xpVal} XP${skillLabels.length ? `  ·  ${skillLabels.join(" / ")}` : ""}</span>`;
        this.questDetailPane.append(rTitle, rBox);

        if (q.status === "completed") {
            if (q.settleNote) {
                const noteP = document.createElement("p");
                noteP.className = "parchment-desc";
                noteP.style.marginTop = "10px";
                noteP.textContent = `收获备注：${q.settleNote}`;
                this.questDetailPane.appendChild(noteP);
            }

            const pTitle = document.createElement("div");
            pTitle.className = "parchment-section-title";
            pTitle.textContent = "本次提交的打卡文件（已同步存入打卡资料库）";
            const grid = document.createElement("div");
            grid.style.display = "flex";
            grid.style.flexWrap = "wrap";
            grid.style.gap = "10px";
            grid.style.marginTop = "8px";
            this.questDetailPane.append(pTitle, grid);

            const proofs = await getProofFilesByIds(q.proofIds || []);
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

            const actBar = document.createElement("div");
            actBar.className = "parchment-actions";
            const repeatBtn = document.createElement("button");
            repeatBtn.type = "button";
            repeatBtn.className = "wow-btn-crimson";
            repeatBtn.textContent = "再次接取同款委托";
            repeatBtn.addEventListener("click", () => this._cloneQuestAsActive(q));
            actBar.appendChild(repeatBtn);
            this.questDetailPane.appendChild(actBar);
        } else {
            const actBar = document.createElement("div");
            actBar.className = "parchment-actions";

            const goTurnInBtn = document.createElement("button");
            goTurnInBtn.type = "button";
            goTurnInBtn.className = "wow-btn-crimson";
            goTurnInBtn.textContent = `去${npc.locationBadge}找 ${npc.name} 打卡交差`;
            goTurnInBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id, q.id));

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-btn-stone wow-btn-sm";
            editBtn.textContent = "编辑委托";
            editBtn.addEventListener("click", () => this.openQuestForm({ quest: q }));

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "wow-btn-stone wow-btn-sm";
            delBtn.textContent = "删除委托";
            delBtn.addEventListener("click", async () => {
                if (confirm(`确定要删除委托「${q.title}」吗？`)) {
                    this.state.quests = this.state.quests.filter((x) => x.id !== q.id);
                    await saveGameState(this.state);
                    this.renderAll();
                }
            });

            actBar.append(goTurnInBtn, editBtn, delBtn);
            this.questDetailPane.appendChild(actBar);
        }
    }

    async _cloneQuestAsActive(sourceQuest) {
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

    openQuestForm({ quest = null, defaultNpcId = "commander" } = {}) {
        const idField = document.getElementById("qFormId");
        const titleField = document.getElementById("qFormTitle");
        const npcField = document.getElementById("qFormNpc");
        const rarityField = document.getElementById("qFormRarity");
        const ptsField = document.getElementById("qFormPoints");
        const xpField = document.getElementById("qFormXp");
        const dailyField = document.getElementById("qFormDaily");
        const objField = document.getElementById("qFormObjectives");
        const descField = document.getElementById("qFormDesc");

        const targetDefaultNpc = defaultNpcId === "loremaster" ? "loremaster" : "commander";
        const plan = quest?.skillPlan || {};
        this.qFormSkillPlanGrid.innerHTML = "";
        for (const dim of this.state.dimensions || []) {
            const chip = document.createElement("label");
            chip.className = "skill-plan-chip";
            const defaultDimVal = targetDefaultNpc === "loremaster"
                ? (dim.id === "physique" ? 5 : 0)
                : (dim.id === "specialty" ? 5 : 0);
            const val = Number(plan[dim.id] ?? (quest ? 0 : defaultDimVal));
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

        if (quest) {
            this.questFormTitle.textContent = "编辑现实委托任务";
            idField.value = quest.id;
            titleField.value = quest.title || "";
            npcField.value = quest.npcId || "commander";
            rarityField.value = quest.rarity || "epic";
            ptsField.value = String(quest.basePoints || 100);
            xpField.value = String(quest.baseXp || 120);
            dailyField.value = quest.isDaily ? "1" : "0";
            objField.value = (quest.objectives || []).map((o) => o.text).join("\n");
            descField.value = quest.description || "";
        } else {
            this.questFormTitle.textContent = "新建现实委托任务";
            idField.value = "";
            titleField.value = "";
            npcField.value = targetDefaultNpc;
            rarityField.value = targetDefaultNpc === "loremaster" ? "rare" : "epic";
            ptsField.value = targetDefaultNpc === "loremaster" ? "60" : "100";
            xpField.value = targetDefaultNpc === "loremaster" ? "80" : "120";
            dailyField.value = targetDefaultNpc === "loremaster" ? "1" : "0";
            objField.value = "";
            descField.value = "";
        }

        this.questFormModal.classList.remove("is-hidden");
        setTimeout(() => titleField.focus(), 40);
    }

    async _handleSaveQuestForm() {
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
        this.sfx.playQuestAccept();
        this.questFormModal.classList.add("is-hidden");
        this.showLootToast(`已记入委托手账：【${title}】（完成后去${assignedNpc.locationBadge}找${assignedNpc.name}打卡）`);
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
                    <p style="margin: 0;">向屋内猫头鹰博达或小院柴犬麦麦交任务时上传的任何截图、PDF、Office 文档、代码或音视频都会自动归档至此，随时查阅与下载。</p>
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
            const soldOut = rw.stock === 0;
            const canAfford = !soldOut && curPoints >= rw.cost;
            const iconSrc = rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default;

            const card = document.createElement("div");
            card.className = "reward-card";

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
            stockEl.style.color = "var(--ink-sub)";
            stockEl.textContent = rw.stock === -1 ? "库存：不限次数" : `剩余库存：${rw.stock}`;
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
            costSpan.innerHTML = `<img src="${ASSET_ICONS.goldCoin}" alt="" class="ai-icon-inline" /><span>${rw.cost} 铃钱</span>`;

            const btns = document.createElement("div");
            btns.style.display = "flex";
            btns.style.gap = "6px";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-btn-stone wow-btn-sm";
            editBtn.textContent = "编辑";
            editBtn.addEventListener("click", () => this.openRewardForm(rw));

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

            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            buyBtn.className = canAfford ? "wow-btn-gold wow-btn-sm" : "wow-btn-stone wow-btn-sm";
            buyBtn.disabled = !canAfford;
            buyBtn.textContent = soldOut ? "已兑完" : (canAfford ? "立即兑换" : `差 ${rw.cost - curPoints}`);
            buyBtn.addEventListener("click", () => this._redeemReward(rw));

            btns.append(editBtn, delBtn, buyBtn);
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
            empty.textContent = "暂未兑换过现实礼物。完成委托向博达或麦麦打卡赚取铃钱点数吧！";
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
                    消耗 ${rec.cost} 铃钱 · ${formatDateTime(rec.redeemedAt)}
                </span>
            `;

            const toggleClaimBtn = document.createElement("button");
            toggleClaimBtn.type = "button";
            toggleClaimBtn.className = rec.fulfilledInRealLife ? "wow-btn-stone wow-btn-sm" : "wow-btn-gold wow-btn-sm";
            toggleClaimBtn.textContent = rec.fulfilledInRealLife ? "现实已兑现" : "标记现实已兑现";
            toggleClaimBtn.addEventListener("click", async () => {
                rec.fulfilledInRealLife = !rec.fulfilledInRealLife;
                this.renderShop();
                await saveGameState(this.state);
            });

            row.append(left, toggleClaimBtn);
            this.redemptionList.appendChild(row);
        }
    }

    async _redeemReward(rw) {
        if (this.state.hero.points < rw.cost) return;
        if (rw.stock === 0) return;

        this.state.hero.points -= rw.cost;
        if (rw.stock > 0) rw.stock -= 1;

        this.state.redemptions.unshift({
            id: `red_${Date.now()}`,
            rewardId: rw.id,
            title: rw.title,
            iconUrl: rw.iconUrl || ASSET_ICONS.rewards[rw.id] || ASSET_ICONS.rewards.default,
            cost: rw.cost,
            redeemedAt: Date.now(),
            fulfilledInRealLife: false
        });

        this.sfx.playRedeemLoot();
        this.showLootToast(`心愿达成！在大树松鼠果果处消耗 ${rw.cost} 铃钱兑换了【${rw.title}】！`);
        this.renderAll();
        await saveGameState(this.state);
    }

    openRewardForm(reward = null) {
        const idEl = document.getElementById("rFormId");
        const titleEl = document.getElementById("rFormTitle");
        const costEl = document.getElementById("rFormCost");
        const stockEl = document.getElementById("rFormStock");
        const rarityEl = document.getElementById("rFormRarity");
        const descEl = document.getElementById("rFormDesc");

        if (reward) {
            this.rewardFormTitle.textContent = "编辑树屋现实礼物";
            idEl.value = reward.id;
            titleEl.value = reward.title || "";
            costEl.value = String(reward.cost || 100);
            stockEl.value = String(reward.stock ?? -1);
            this.rFormIconUrl.value = reward.iconUrl || ASSET_ICONS.rewards[reward.id] || ASSET_ICONS.rewards.default;
            rarityEl.value = reward.rarity || "epic";
            descEl.value = reward.description || "";
        } else {
            this.rewardFormTitle.textContent = "添加现实心愿礼物";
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
        }
        this.rewardFormModal.classList.add("is-hidden");
        this.renderAll();
        await saveGameState(this.state);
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
