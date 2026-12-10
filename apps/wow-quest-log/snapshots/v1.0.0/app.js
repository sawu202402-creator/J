/**
 * app.js - 《艾泽拉斯现实委托录 · QuestCraft》全功能主控制器
 *
 * 完整覆盖 12 项核心设计：
 * 1. 模仿《魔兽世界》任务模块：玩家自建现实工作与生活任务，完成后前往营地找 NPC 提交；
 * 2. 打卡支持任意类型文件（截图、PDF、Office 文档、代码文本、音视频、压缩包等），所有文件归入独立「打卡资料库」随时检索查阅下载；
 * 3. 完成任务时由玩家自主核算：战功金币（兑换现实礼物）+ 角色升级经验 XP + 多维专业能力点数（体魄、格局、专项技能、沟通、家庭，支持随时新增自定义维度）；
 * 4. 已完成任务支持在历史中以「月份 (YYYY-MM)」为单位检索与统计汇总；
 * 5. 交任务与角色升级时触发震撼全屏「魔兽金光一闪 + 圣光光柱粒子 + 交响铜管定音鼓号角音效」演出，让现实自我与游戏角色同步成长！
 */
import { WowSoundEngine } from "/apps/wow-quest-log/sfx.js";
import {
    NPCS,
    loadGameState,
    saveGameState,
    prepareProofFileForStaging,
    saveProofFileRecord,
    getProofFilesByIds,
    getAllProofFiles,
    exportFullBackupJson,
    importFullBackupJson
} from "/apps/wow-quest-log/db.js";

const RARITY_LABELS = {
    common: "普通委托",
    rare: "精良要务",
    epic: "史诗攻坚",
    legendary: "传说战役"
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
    if (lv >= 20) return "艾泽拉斯至高大领主";
    if (lv >= 12) return "无畏远征大统帅";
    if (lv >= 7) return "荣耀堡百夫长";
    if (lv >= 3) return "暴风城皇家卫士";
    return "闪金镇新锐冒险者";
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

class QuestCraftApp {
    constructor() {
        this.sfx = new WowSoundEngine();
        this.state = null;
        this.allVaultFiles = [];

        this.activeTab = "camp";
        this.questFilter = "active";
        this.selectedHistoryMonth = "all";
        this.historySearchQuery = "";
        this.selectedQuestId = "";

        this.vaultFilterType = "all";
        this.vaultFilterMonth = "all";
        this.vaultSearchQuery = "";

        this.heroPos = { x: 0.50, y: 0.78 };

        this.activeNpcModalId = "";
        this.activeTurnInQuestId = "";
        this.stagedProofs = []; // [{ tempId, name, mime, category, size, dataUrl, textPreview }]

        this._toastTimer = null;
        this._celebAnimId = null;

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
        this.muteToggleBtn = document.getElementById("muteToggleBtn");
        this.backupMenuBtn = document.getElementById("backupMenuBtn");

        this.campTurnInBadge = document.getElementById("campTurnInBadge");
        this.activeQuestCountBadge = document.getElementById("activeQuestCountBadge");
        this.dimensionsCountBadge = document.getElementById("dimensionsCountBadge");
        this.vaultFilesCountBadge = document.getElementById("vaultFilesCountBadge");
        this.affordableCountBadge = document.getElementById("affordableCountBadge");

        this.tabViews = {
            camp: document.getElementById("tabViewCamp"),
            log: document.getElementById("tabViewLog"),
            skills: document.getElementById("tabViewSkills"),
            vault: document.getElementById("tabViewVault"),
            shop: document.getElementById("tabViewShop")
        };

        this.campStage = document.getElementById("campStage");
        this.campNpcsLayer = document.getElementById("campNpcsLayer");
        this.campHeroToken = document.getElementById("campHeroToken");
        this.campHeroNameTag = document.getElementById("campHeroNameTag");
        this.campEffectsLayer = document.getElementById("campEffectsLayer");
        this.npcQuickGrid = document.getElementById("npcQuickGrid");

        // Quest Log & Monthly History
        this.monthlySummaryBar = document.getElementById("monthlySummaryBar");
        this.historyMonthSelect = document.getElementById("historyMonthSelect");
        this.historySearchInput = document.getElementById("historySearchInput");
        this.monthlyStatsBadges = document.getElementById("monthlyStatsBadges");
        this.logNewQuestBtn = document.getElementById("logNewQuestBtn");
        this.questListStack = document.getElementById("questListStack");
        this.questDetailPane = document.getElementById("questDetailPane");

        // Skills & Radar
        this.radarSvgWrap = document.getElementById("radarSvgWrap");
        this.dimensionsList = document.getElementById("dimensionsList");
        this.addDimensionBtn = document.getElementById("addDimensionBtn");
        this.demoFanfareBtn = document.getElementById("demoFanfareBtn");

        // File Vault
        this.vaultTypeSelect = document.getElementById("vaultTypeSelect");
        this.vaultMonthSelect = document.getElementById("vaultMonthSelect");
        this.vaultSearchInput = document.getElementById("vaultSearchInput");
        this.vaultFilesGrid = document.getElementById("vaultFilesGrid");

        // Shop
        this.openCreateRewardBtn = document.getElementById("openCreateRewardBtn");
        this.rewardsGrid = document.getElementById("rewardsGrid");
        this.redemptionList = document.getElementById("redemptionList");

        // Modals
        this.npcDialogModal = document.getElementById("npcDialogModal");
        this.npcModalAvatar = document.getElementById("npcModalAvatar");
        this.npcModalName = document.getElementById("npcModalName");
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
        this.closeDimFormBtn = document.getElementById("closeDimFormBtn");
        this.cancelDimFormBtn = document.getElementById("cancelDimFormBtn");

        this.rewardFormModal = document.getElementById("rewardFormModal");
        this.rewardFormTitle = document.getElementById("rewardFormTitle");
        this.rewardForm = document.getElementById("rewardForm");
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
            const next = prompt("修改你的艾泽拉斯英雄名称：", this.state.hero.name || "艾泽拉斯执行官");
            if (next && next.trim()) {
                this.state.hero.name = next.trim().slice(0, 24);
                await saveGameState(this.state);
                this.renderAll();
            }
        });

        this.muteToggleBtn.addEventListener("click", () => {
            const muted = this.sfx.toggleMute();
            this._renderMuteBtn(muted);
        });

        this.openCreateQuestBtn.addEventListener("click", () => this.openQuestForm());
        this.logNewQuestBtn.addEventListener("click", () => this.openQuestForm());
        this.openCreateRewardBtn.addEventListener("click", () => this.openRewardForm());
        this.addDimensionBtn.addEventListener("click", () => this.openDimensionForm());

        this.demoFanfareBtn.addEventListener("click", () => {
            this.sfx.playLevelUp();
            this.launchGoldenCelebration({
                questTitle: "现实与角色同步成长 · 升级金光仪式预览",
                pointsGained: 150,
                xpGained: 200,
                leveledUp: true,
                newLevel: this.state.hero.level,
                skillGains: { specialty: 5, vision: 3 }
            });
        });

        document.querySelectorAll(".wow-tab").forEach((btn) => {
            btn.addEventListener("click", () => this.switchTab(btn.dataset.tab));
        });

        // Quest log filter pills (Active vs Monthly Completed History)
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

        // Vault filters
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

        // Camp ground click-to-walk
        this.campStage.addEventListener("click", (ev) => {
            if (ev.target.closest(".camp-npc")) return;
            const rect = this.campStage.getBoundingClientRect();
            const nx = Math.min(0.92, Math.max(0.08, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const ny = Math.min(0.88, Math.max(0.28, (ev.clientY - rect.top) / Math.max(1, rect.height)));
            this.walkHeroTo(nx, ny);
        });

        // WASD / Arrow movement on Camp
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
            if (ev.key === "w" || ev.key === "W" || ev.key === "ArrowUp") { this.heroPos.y = Math.max(0.28, this.heroPos.y - step); moved = true; }
            if (ev.key === "s" || ev.key === "S" || ev.key === "ArrowDown") { this.heroPos.y = Math.min(0.88, this.heroPos.y + step); moved = true; }
            if (ev.key === "a" || ev.key === "A" || ev.key === "ArrowLeft") { this.heroPos.x = Math.max(0.08, this.heroPos.x - step); moved = true; }
            if (ev.key === "d" || ev.key === "D" || ev.key === "ArrowRight") { this.heroPos.x = Math.min(0.92, this.heroPos.x + step); moved = true; }

            if (moved) {
                ev.preventDefault();
                this._applyHeroTokenPos();
                this._checkHeroProximityToNpcs();
            }
        });

        // Global Ctrl+V file/screenshot paste inside NPC Turn-in modal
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

        // Modal close bindings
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
        this._renderMuteBtn(this.sfx.muted);
        this.renderAll();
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

    _renderMuteBtn(muted) {
        this.muteToggleBtn.textContent = muted ? "🔇 静音" : "🔊 音效";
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
        if (tabName === "log") this.renderQuestLog();
        if (tabName === "skills") this.renderSkills();
        if (tabName === "vault") {
            this.allVaultFiles = await getAllProofFiles();
            this.renderVault();
        }
        if (tabName === "shop") this.renderShop();
    }

    renderAll() {
        this.renderHud();
        this.renderCamp();
        this.renderQuestLog();
        this.renderSkills();
        this.renderVault();
        this.renderShop();
    }

    renderHud() {
        const h = this.state.hero;
        const neededXp = xpForNextLevel(h.level);
        const pct = Math.min(100, Math.round(((Number(h.xp) || 0) / neededXp) * 100));
        const totalSkillPts = (this.state.dimensions || []).reduce((acc, d) => acc + (Number(d.points) || 0), 0);

        this.heroLevelBadge.textContent = String(h.level || 1);
        this.heroNameText.textContent = h.name || "艾泽拉斯执行官";
        this.campHeroNameTag.textContent = `Lv.${h.level || 1} ${h.name || "艾泽拉斯执行官"}`;
        this.heroRankBadge.textContent = getHeroRankTitle(h.level);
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
    }

    /* ================= View 1: Stronghold Camp & NPC Turn-In ================= */

    renderCamp() {
        this._applyHeroTokenPos();
        this.campNpcsLayer.innerHTML = "";
        this.npcQuickGrid.innerHTML = "";

        const activeQuests = this.state.quests.filter((q) => q.status === "active");

        for (const npc of NPCS) {
            const npcQuests = activeQuests.filter((q) => q.npcId === npc.id);
            const readyQuests = npcQuests.filter((q) => isQuestObjectivesAllDone(q));

            let markerChar = "!";
            let markerClass = "is-available";
            let subStatus = "点击接取或创建新委托";

            if (npc.id === "quartermaster") {
                const canBuy = this.state.rewards.filter(
                    (r) => (r.stock === -1 || r.stock > 0) && this.state.hero.points >= r.cost
                ).length;
                markerChar = "🪙";
                markerClass = "is-shop";
                subStatus = canBuy > 0 ? `可兑换 ${canBuy} 项现实礼物！` : "查看现实礼物兑换宝库";
            } else if (readyQuests.length > 0) {
                markerChar = "?";
                markerClass = "is-turnin";
                subStatus = `${readyQuests.length} 项任务可交差领赏`;
            } else if (npcQuests.length > 0) {
                markerChar = "?";
                markerClass = "is-active-silver";
                subStatus = `${npcQuests.length} 项委托进行中`;
            }

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "camp-npc" + (readyQuests.length > 0 ? " has-turnin" : "");
            btn.style.left = `${npc.campX * 100}%`;
            btn.style.top = `${npc.campY * 100}%`;
            btn.dataset.npcId = npc.id;

            const marker = document.createElement("div");
            marker.className = `npc-overhead-marker ${markerClass}`;
            marker.textContent = markerChar;

            const disc = document.createElement("div");
            disc.className = "npc-avatar-disc";
            const img = document.createElement("img");
            img.src = npc.avatar;
            img.alt = npc.name;
            disc.appendChild(img);

            const plate = document.createElement("div");
            plate.className = "npc-nameplate";
            plate.textContent = npc.name;

            const sub = document.createElement("div");
            sub.className = "npc-subplate";
            sub.textContent = subStatus;

            btn.append(marker, disc, plate, sub);
            btn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));
            this.campNpcsLayer.appendChild(btn);

            const card = document.createElement("div");
            card.className = "npc-quick-card";
            const cImg = document.createElement("img");
            cImg.src = npc.avatar;
            cImg.alt = npc.name;

            const cInfo = document.createElement("div");
            cInfo.className = "npc-quick-info";
            const cTitle = document.createElement("h3");
            cTitle.textContent = npc.name;
            const cDesc = document.createElement("p");
            cDesc.textContent = subStatus;
            cInfo.append(cTitle, cDesc);

            const cBtn = document.createElement("button");
            cBtn.type = "button";
            cBtn.className = readyQuests.length > 0 ? "wow-btn-gold wow-btn-sm" : "wow-btn-stone wow-btn-sm";
            cBtn.textContent = npc.id === "quartermaster"
                ? "兑换礼物"
                : (npcQuests.length > 0 ? `交任务 (${npcQuests.length})` : "发布任务");
            cBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id));

            card.append(cImg, cInfo, cBtn);
            this.npcQuickGrid.appendChild(card);
        }
    }

    _applyHeroTokenPos() {
        this.campHeroToken.style.left = `${this.heroPos.x * 100}%`;
        this.campHeroToken.style.top = `${this.heroPos.y * 100}%`;
    }

    walkHeroTo(nx, ny, onArrived = null) {
        this.heroPos = { x: nx, y: ny };
        this._applyHeroTokenPos();
        if (typeof onArrived === "function") {
            setTimeout(onArrived, 300);
        } else {
            setTimeout(() => this._checkHeroProximityToNpcs(), 340);
        }
    }

    _checkHeroProximityToNpcs() {
        for (const npc of NPCS) {
            const dx = this.heroPos.x - npc.campX;
            const dy = this.heroPos.y - (npc.campY + 0.10);
            if (Math.hypot(dx, dy) < 0.085) {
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
        const targetX = npc.campX;
        const targetY = Math.min(0.86, npc.campY + 0.13);
        this.walkHeroTo(targetX, targetY, () => {
            this.openNpcInteraction(npc.id, preselectQuestId);
        });
    }

    openNpcInteraction(npcId, preselectQuestId = "") {
        if (npcId === "quartermaster") {
            this.sfx.playQuestOpen();
            this.switchTab("shop");
            return;
        }
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return;

        this.sfx.playQuestOpen();
        this.activeNpcModalId = npc.id;
        this.stagedProofs = [];

        const npcActiveQuests = this.state.quests.filter(
            (q) => q.status === "active" && q.npcId === npc.id
        );

        if (preselectQuestId && npcActiveQuests.some((q) => q.id === preselectQuestId)) {
            this.activeTurnInQuestId = preselectQuestId;
        } else {
            // Default to the newest active quest created by player
            this.activeTurnInQuestId = npcActiveQuests[0]?.id || "";
        }

        this.npcModalAvatar.src = npc.avatar;
        this.npcModalName.textContent = `${npc.name} · ${npc.title}`;
        this.npcModalQuote.textContent = npcActiveQuests.length > 0 ? npc.greetingTurnIn : npc.greetingIdle;

        this._renderNpcDialogBody(npc, npcActiveQuests);
        this.npcDialogModal.classList.remove("is-hidden");
    }

    _renderNpcDialogBody(npc, npcActiveQuests) {
        this.npcDialogBody.innerHTML = "";

        if (npcActiveQuests.length === 0) {
            const emptyBox = document.createElement("div");
            emptyBox.innerHTML = `
                <p style="margin: 8px 0 16px; font-size: 14px; color: #3d2610;">
                    当前你在 <strong>${npc.name}</strong> 处暂无待交差的进行中委托。立即创建一项现实任务吧！
                </p>
            `;
            const createBtn = document.createElement("button");
            createBtn.type = "button";
            createBtn.className = "wow-btn-crimson";
            createBtn.textContent = `📜 向 ${npc.name} 创建新任务`;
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
            lbl.textContent = "选择要向 NPC 打卡提交的任务：";
            const sel = document.createElement("select");
            sel.id = "npcQuestSelect";
            sel.style.width = "100%";
            sel.style.padding = "7px 10px";
            sel.style.borderRadius = "7px";
            sel.style.border = "1.5px solid #8c6635";
            sel.style.background = "#fffbeb";
            sel.style.color = "#2b1d0e";
            sel.style.fontWeight = "700";

            for (const q of npcActiveQuests) {
                const opt = document.createElement("option");
                opt.value = q.id;
                const readyTag = isQuestObjectivesAllDone(q) ? "[已完成目标] " : "[执行中] ";
                opt.textContent = `${readyTag}${q.title} (预设 ${q.basePoints} 金币)`;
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
        titleEl.style.color = "#1f1307";
        titleEl.textContent = `❓ ${quest.title}`;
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
        step1Title.textContent = "第一步 · 上传打卡凭证（支持截图或任意类型文档/文件，自动存入资料库）";
        this.npcDialogBody.appendChild(step1Title);

        const uploadZone = document.createElement("div");
        uploadZone.id = "proofUploadZone";
        uploadZone.className = "proof-upload-zone";

        const fileInput = document.createElement("input");
        fileInput.id = "proofFileInput";
        fileInput.type = "file";
        fileInput.multiple = true;
        fileInput.className = "is-hidden"; // Accepts ANY file type!

        const uploadPrompt = document.createElement("div");
        uploadPrompt.innerHTML = `
            <div style="font-weight: 800; font-size: 13.5px; color: #5c3409; margin-bottom: 3px;">
                📎 点击上传截图或任意打卡文件（PDF/Word/表格/代码/视频等） · 也支持拖拽或 Ctrl+V 粘贴截图
            </div>
            <div id="proofValidationStatus" style="font-size: 12px; color: #9a3412;">
                需至少附上 1 份完工截图或打卡文件，方可向 NPC 交任务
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

        // Step 2: Player Self Accounting for Gold + XP + Skill Dimensions
        const settleBox = document.createElement("div");
        settleBox.className = "settle-box";

        const basePts = Math.max(1, Number(quest.basePoints) || 50);
        const baseXp = Math.max(10, Number(quest.baseXp) || Math.round(basePts * 1.2));

        settleBox.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
                <strong style="font-size: 14px; color: #2b1d0e;">第二步 · 玩家自主核算金币、经验与能力维度成长</strong>
                <span style="font-size: 12px; color: #5c4023;">预设参考：${basePts} 金币 / ${baseXp} XP</span>
            </div>
            <div class="multiplier-chips">
                <button type="button" class="mult-chip" data-mult="0.8">80% 达成</button>
                <button type="button" class="mult-chip" data-mult="1">100% 标准</button>
                <button type="button" class="mult-chip" data-mult="1.25">125% 优质</button>
                <button type="button" class="mult-chip" data-mult="1.5">150% 史诗超额</button>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin-bottom: 10px;">
                <div class="settle-input-row">
                    <span style="font-weight: 800; color: #5c3409;">🪙 获得金币：</span>
                    <input type="number" id="settlePointsInput" class="settle-points-input" min="1" max="999999" value="${basePts}" />
                </div>
                <div class="settle-input-row">
                    <span style="font-weight: 800; color: #581c87;">✨ 升级经验 XP：</span>
                    <input type="number" id="settleXpInput" class="settle-points-input" min="1" max="999999" value="${baseXp}" style="color: #581c87;" />
                </div>
            </div>
            <div style="font-size: 12.5px; font-weight: 800; color: #3d2610; margin-bottom: 6px;">
                📈 本次增加的专业能力维度点数（0 为不加）：
            </div>
            <div id="turnInSkillsGrid" class="skill-plan-grid"></div>
            <div style="margin-top: 10px;">
                <input type="text" id="settleNoteInput" placeholder="可选：记录一句工作复盘心得或核算备注..." style="width: 100%; padding: 7px 10px; border-radius: 6px; border: 1px solid #8c6635; background: rgba(255,255,255,0.78); color: #2b1d0e;" />
            </div>
        `;
        this.npcDialogBody.appendChild(settleBox);

        const turnInSkillsGrid = settleBox.querySelector("#turnInSkillsGrid");
        const plan = quest.skillPlan || {};
        for (const dim of this.state.dimensions || []) {
            const chip = document.createElement("label");
            chip.className = "skill-plan-chip is-parchment-chip";
            const defVal = Number(plan[dim.id] ?? 0);
            chip.innerHTML = `
                <span>${dim.icon} ${dim.name}</span>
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
        newQuestHereBtn.textContent = "+ 在此发布新任务";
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
                pill.innerHTML = `<span>📄 ${item.name} (${formatBytes(item.size)})</span>`;
                const rm = document.createElement("button");
                rm.type = "button";
                rm.style.border = "none";
                rm.style.background = "transparent";
                rm.style.color = "#991b1b";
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
                statusEl.style.color = "#15803d";
                statusEl.style.fontWeight = "800";
                statusEl.textContent = `✅ 已附上 ${this.stagedProofs.length} 份完工打卡文件（提交后将自动归档至「打卡资料库」）`;
            } else {
                statusEl.style.color = "#9a3412";
                statusEl.style.fontWeight = "600";
                statusEl.textContent = "⚠️ 需至少附上 1 份完工截图或任意打卡文件，方可向 NPC 交任务";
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
            : `⚜ 提交给 NPC 并领取 ${pts} 金币`;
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

        // Update Hero Gold, Level/XP, and Skill Dimensions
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

        // Trigger thunderous WoW Audio + Fullscreen Golden Pillar Celebration!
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
        gain.textContent = `+${points} 金币!`;

        this.campEffectsLayer.append(beam, gain);
        setTimeout(() => {
            beam.remove();
            gain.remove();
        }, 1600);
    }

    /* ================= Epic Fullscreen WoW Golden Flash & Level-Up Celebration ================= */

    launchGoldenCelebration({ questTitle, pointsGained, xpGained, leveledUp, newLevel, skillGains = {} }) {
        this.celebEyebrow.textContent = leveledUp
            ? "🌟 LEVEL UP · 现实与角色同步跃升 🌟"
            : "⚜ QUEST COMPLETED · 委托达成 ⚜";
        this.celebHeadline.textContent = leveledUp
            ? `金光闪耀！晋升至 Lv.${newLevel}`
            : "金光闪耀！任务华丽完成";
        this.celebQuestName.textContent = `已完成：【${questTitle}】`;

        if (leveledUp) {
            this.celebLevelUpBox.textContent = `👑 获得新头衔阶位：Lv.${newLevel} ${getHeroRankTitle(newLevel)}`;
            this.celebLevelUpBox.classList.remove("is-hidden");
        } else {
            this.celebLevelUpBox.classList.add("is-hidden");
        }

        this.celebRewardsRow.innerHTML = `
            <span class="celeb-gain-pill">🪙 战功金币 +${pointsGained}</span>
            <span class="celeb-gain-pill" style="color:#e9d5ff; border-color:#c084fc;">✨ 角色经验 +${xpGained} XP</span>
        `;

        this.celebSkillsRow.innerHTML = "";
        for (const [dimId, val] of Object.entries(skillGains)) {
            if (!val) continue;
            const dim = (this.state.dimensions || []).find((d) => d.id === dimId);
            if (!dim) continue;
            const pill = document.createElement("span");
            pill.className = "celeb-skill-pill";
            pill.textContent = `${dim.icon} ${dim.name} +${val}`;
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

        const particles = Array.from({ length: leveledUp ? 140 : 95 }, () => ({
            x: w * 0.5 + (Math.random() - 0.5) * 360,
            y: h * 0.65 + (Math.random() - 0.5) * 220,
            vx: (Math.random() - 0.5) * 5.2,
            vy: -2.2 - Math.random() * 5.8,
            r: 2 + Math.random() * 4.5,
            alpha: 0.7 + Math.random() * 0.3,
            hue: Math.random() > 0.2 ? 46 : 280
        }));

        let frame = 0;
        const tick = () => {
            if (this.celebrationOverlay.classList.contains("is-hidden")) return;
            frame += 1;
            ctx.clearRect(0, 0, w, h);

            // Central WoW Golden Pillar of Light
            const pillarAlpha = Math.max(0.08, 0.48 - frame * 0.0025);
            const grad = ctx.createLinearGradient(w * 0.5 - 130, 0, w * 0.5 + 130, 0);
            grad.addColorStop(0, "rgba(250, 204, 21, 0)");
            grad.addColorStop(0.5, `rgba(254, 240, 138, ${pillarAlpha})`);
            grad.addColorStop(1, "rgba(250, 204, 21, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(w * 0.5 - 130, 0, 260, h);

            // Expanding Level-Up Golden Shockwave Ring
            if (frame < 75) {
                const rad = frame * 8.5;
                ctx.beginPath();
                ctx.arc(w * 0.5, h * 0.48, rad, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 0.75 - frame / 75)})`;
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
                ctx.fillStyle = p.hue === 46
                    ? `rgba(253, 224, 71, ${p.alpha})`
                    : `rgba(216, 180, 254, ${p.alpha})`;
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

    /* ================= View 2: Quest Log & Monthly History Retrieval ================= */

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
            empty.style.color = "var(--text-muted)";
            empty.style.padding = "18px 8px";
            empty.style.textAlign = "center";
            empty.textContent = isHistory
                ? "该月份暂无已交付的历史任务记录。"
                : "当前没有进行中的任务，点击上方按钮自建现实工作委托吧！";
            this.questListStack.appendChild(empty);
        }

        for (const q of list) {
            const npc = NPCS.find((n) => n.id === q.npcId) || NPCS[0];
            const ready = q.status === "active" && isQuestObjectivesAllDone(q);

            const row = document.createElement("button");
            row.type = "button";
            row.className = "quest-row-btn" + (q.id === this.selectedQuestId ? " is-selected" : "");

            const sym = document.createElement("span");
            sym.className = "q-symbol " + (q.status === "completed" ? "is-done" : (ready ? "is-ready" : "is-progress"));
            sym.textContent = q.status === "completed" ? "✓" : "?";

            const main = document.createElement("div");
            main.className = "q-row-main";

            const title = document.createElement("div");
            title.className = `q-row-title rarity-${q.rarity || "common"}`;
            title.textContent = `${q.isDaily ? "[日常] " : ""}${q.title}`;

            const sub = document.createElement("div");
            sub.className = "q-row-sub";
            if (q.status === "completed") {
                sub.textContent = `${formatDateTime(q.completedAt)} · ${npc.name}`;
            } else {
                const doneCnt = (q.objectives || []).filter((o) => o.done).length;
                const totalCnt = (q.objectives || []).length;
                sub.textContent = `${npc.name} · 进度 ${doneCnt}/${totalCnt}`;
            }
            main.append(title, sub);

            const pts = document.createElement("span");
            pts.className = "q-row-pts";
            pts.textContent = q.status === "completed" ? `+${q.settledPoints}🪙` : `🪙 ${q.basePoints}`;

            row.append(sym, main, pts);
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
            <span class="month-stat-pill">✅ 完成委托 ${filteredCompleted.length} 项</span>
            <span class="month-stat-pill" style="color:var(--gold-bright);">🪙 斩获金币 ${totalGold}</span>
            <span class="month-stat-pill" style="color:#e9d5ff;">✨ 累计经验 ${totalXp} XP</span>
            <span class="month-stat-pill" style="color:#7dd3fc;">📚 归档文件 ${totalFiles} 份</span>
        `;
    }

    async _renderQuestDetailParchment(q) {
        this.questDetailPane.innerHTML = "";
        if (!q) {
            this.questDetailPane.innerHTML = `
                <div style="padding: 40px 12px; text-align: center; color: var(--parchment-sub);">
                    <h3 style="margin: 0 0 8px;">📜 艾泽拉斯现实委托卷轴</h3>
                    <p style="margin: 0;">在左侧选择一项任务查看详情，或创建一项新的现实工作任务。</p>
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
        rTag.textContent = RARITY_LABELS[q.rarity] || "普通委托";
        const nTag = document.createElement("span");
        nTag.className = "parchment-tag";
        nTag.textContent = `交接 NPC：${npc.name}`;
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
            dTitle.textContent = "委托简述";
            const desc = document.createElement("p");
            desc.className = "parchment-desc";
            desc.textContent = q.description;
            this.questDetailPane.append(dTitle, desc);
        }

        const oTitle = document.createElement("div");
        oTitle.className = "parchment-section-title";
        oTitle.textContent = "任务目标";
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
        rTitle.textContent = q.status === "completed" ? "实际结算奖励与能力成长" : "预设奖励与能力成长（交任务时由你最终核算）";

        const skillsMap = q.status === "completed" ? (q.settledSkills || {}) : (q.skillPlan || {});
        const skillLabels = Object.entries(skillsMap)
            .filter(([, v]) => Number(v) > 0)
            .map(([dimId, v]) => {
                const dim = (this.state.dimensions || []).find((d) => d.id === dimId);
                return dim ? `${dim.icon}${dim.name} +${v}` : "";
            })
            .filter(Boolean);

        const rBox = document.createElement("div");
        rBox.className = "parchment-reward-box";
        const ptsVal = q.status === "completed" ? q.settledPoints : q.basePoints;
        const xpVal = q.status === "completed" ? (q.settledXp || 0) : (q.baseXp || Math.round(ptsVal * 1.2));
        rBox.textContent = `🪙 ${ptsVal} 金币  ·  ✨ ${xpVal} XP${skillLabels.length ? `  ·  ${skillLabels.join(" / ")}` : ""}`;
        this.questDetailPane.append(rTitle, rBox);

        if (q.status === "completed") {
            if (q.settleNote) {
                const noteP = document.createElement("p");
                noteP.className = "parchment-desc";
                noteP.style.marginTop = "10px";
                noteP.textContent = `交付复盘备注：${q.settleNote}`;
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
                    fBtn.textContent = `📄 ${pf.name} (${formatBytes(pf.size)})`;
                    fBtn.addEventListener("click", () => this.openFilePreview(pf));
                    grid.appendChild(fBtn);
                }
            }

            const actBar = document.createElement("div");
            actBar.className = "parchment-actions";
            const repeatBtn = document.createElement("button");
            repeatBtn.type = "button";
            repeatBtn.className = "wow-btn-crimson";
            repeatBtn.textContent = "🔄 再次发布同款委托";
            repeatBtn.addEventListener("click", () => this._cloneQuestAsActive(q));
            actBar.appendChild(repeatBtn);
            this.questDetailPane.appendChild(actBar);
        } else {
            const actBar = document.createElement("div");
            actBar.className = "parchment-actions";

            const goTurnInBtn = document.createElement("button");
            goTurnInBtn.type = "button";
            goTurnInBtn.className = "wow-btn-crimson";
            goTurnInBtn.textContent = `⚜ 前往 ${npc.name} 提交打卡并结算`;
            goTurnInBtn.addEventListener("click", () => this.approachAndInteractNpc(npc.id, q.id));

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "wow-btn-stone wow-btn-sm";
            editBtn.textContent = "编辑任务";
            editBtn.addEventListener("click", () => this.openQuestForm({ quest: q }));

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

        const plan = quest?.skillPlan || {};
        this.qFormSkillPlanGrid.innerHTML = "";
        for (const dim of this.state.dimensions || []) {
            const chip = document.createElement("label");
            chip.className = "skill-plan-chip";
            const val = Number(plan[dim.id] ?? (quest ? 0 : (dim.id === "specialty" ? 5 : 0)));
            chip.innerHTML = `
                <span>${dim.icon} ${dim.name}</span>
                <input type="number" min="0" max="999" value="${val}" data-qform-dim="${dim.id}" />
            `;
            this.qFormSkillPlanGrid.appendChild(chip);
        }

        if (quest) {
            this.questFormTitle.textContent = "📜 编辑现实工作任务";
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
            this.questFormTitle.textContent = "📜 创建现实工作任务";
            idField.value = "";
            titleField.value = "";
            npcField.value = defaultNpcId || "commander";
            rarityField.value = "epic";
            ptsField.value = "100";
            xpField.value = "120";
            dailyField.value = "0";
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

        await saveGameState(this.state);
        this.sfx.playQuestAccept();
        this.questFormModal.classList.add("is-hidden");
        this.showLootToast(`📜 已立下委托：【${title}】`);
        this.renderAll();
    }

    /* ================= View 3: Character Sheet & Expandable Skill Dimensions ================= */

    renderSkills() {
        const dims = this.state.dimensions || [];
        this.dimensionsList.innerHTML = "";

        for (const dim of dims) {
            const pts = Number(dim.points) || 0;
            const dimLv = Math.floor(pts / 20) + 1;
            const inLvPts = pts % 20;
            const pct = Math.round((inLvPts / 20) * 100);

            const card = document.createElement("div");
            card.className = "dim-row-card";

            const top = document.createElement("div");
            top.className = "dim-row-top";

            const left = document.createElement("div");
            left.className = "dim-title-group";
            left.innerHTML = `
                <span>${dim.icon || "⚡"}</span>
                <span style="color:${dim.color || "#f8cc53"};">${dim.name}</span>
                <span class="dim-lv-badge">Lv.${dimLv}</span>
            `;

            const right = document.createElement("div");
            right.style.display = "flex";
            right.style.alignItems = "center";
            right.style.gap = "8px";
            right.innerHTML = `<strong style="color:var(--gold-bright); font-size:13.5px;">累计 ${pts} 点 (${inLvPts}/20)</strong>`;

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
                delBtn.title = "删除此维度";
                delBtn.addEventListener("click", async () => {
                    if (confirm(`确定删除能力维度「${dim.name}」吗？`)) {
                        this.state.dimensions = this.state.dimensions.filter((d) => d.id !== dim.id);
                        await saveGameState(this.state);
                        this.renderAll();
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
            fill.style.background = dim.color || "#38bdf8";
            track.appendChild(fill);
            card.appendChild(track);

            if (dim.desc) {
                const dEl = document.createElement("div");
                dEl.style.fontSize = "12px";
                dEl.style.color = "var(--text-muted)";
                dEl.style.marginTop = "6px";
                dEl.textContent = dim.desc;
                card.appendChild(dEl);
            }

            this.dimensionsList.appendChild(card);
        }

        this._renderRadarSvg(dims);
    }

    _renderRadarSvg(dims) {
        const N = Math.max(3, dims.length);
        const cx = 160;
        const cy = 160;
        const maxR = 104;
        const maxVal = Math.max(20, ...dims.map((d) => Number(d.points) || 0));

        const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;

        let ringsSvg = "";
        for (const frac of [0.25, 0.5, 0.75, 1.0]) {
            const pts = dims.map((_, i) => {
                const a = angleAt(i);
                return `${(cx + Math.cos(a) * maxR * frac).toFixed(1)},${(cy + Math.sin(a) * maxR * frac).toFixed(1)}`;
            }).join(" ");
            ringsSvg += `<polygon points="${pts}" fill="none" stroke="rgba(200,155,60,0.25)" stroke-width="1.2"/>`;
        }

        let axesSvg = "";
        let labelsSvg = "";
        const valPoints = [];

        dims.forEach((d, i) => {
            const a = angleAt(i);
            const xEnd = cx + Math.cos(a) * maxR;
            const yEnd = cy + Math.sin(a) * maxR;
            axesSvg += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>`;

            const ratio = Math.max(0.12, Math.min(1, (Number(d.points) || 0) / maxVal));
            valPoints.push(`${(cx + Math.cos(a) * maxR * ratio).toFixed(1)},${(cy + Math.sin(a) * maxR * ratio).toFixed(1)}`);

            const lx = cx + Math.cos(a) * (maxR + 28);
            const ly = cy + Math.sin(a) * (maxR + 24);
            labelsSvg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="#f1ead8" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="middle">${d.icon}${d.name}</text>`;
        });

        this.radarSvgWrap.innerHTML = `
            <svg viewBox="0 0 320 320" width="100%" height="100%">
                ${ringsSvg}
                ${axesSvg}
                <polygon points="${valPoints.join(" ")}" fill="rgba(248, 204, 83, 0.28)" stroke="#fde047" stroke-width="2.5"/>
                ${labelsSvg}
            </svg>
        `;
    }

    openDimensionForm(dim = null) {
        const idEl = document.getElementById("dimFormId");
        const nameEl = document.getElementById("dimFormName");
        const iconEl = document.getElementById("dimFormIcon");
        const colorEl = document.getElementById("dimFormColor");
        const descEl = document.getElementById("dimFormDesc");

        if (dim) {
            this.dimFormModalTitle.textContent = "🛡️ 编辑能力维度";
            idEl.value = dim.id;
            nameEl.value = dim.name || "";
            iconEl.value = dim.icon || "⚡";
            colorEl.value = dim.color || "#38bdf8";
            descEl.value = dim.desc || "";
        } else {
            this.dimFormModalTitle.textContent = "🛡️ 新增能力维度";
            idEl.value = "";
            nameEl.value = "";
            iconEl.value = "⚡";
            colorEl.value = "#f59e0b";
            descEl.value = "";
        }
        this.dimensionFormModal.classList.remove("is-hidden");
        setTimeout(() => nameEl.focus(), 40);
    }

    async _handleSaveDimensionForm() {
        const id = document.getElementById("dimFormId").value.trim();
        const name = document.getElementById("dimFormName").value.trim();
        if (!name) return;
        const icon = document.getElementById("dimFormIcon").value.trim() || "⚡";
        const color = document.getElementById("dimFormColor").value || "#38bdf8";
        const desc = document.getElementById("dimFormDesc").value.trim();

        if (id) {
            const target = this.state.dimensions.find((d) => d.id === id);
            if (target) Object.assign(target, { name, icon, color, desc });
        } else {
            this.state.dimensions.push({
                id: `dim_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                name,
                icon,
                color,
                desc,
                points: 0
            });
        }
        await saveGameState(this.state);
        this.dimensionFormModal.classList.add("is-hidden");
        this.renderAll();
    }

    /* ================= View 4: Standalone Proof File Repository (打卡资料库) ================= */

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
                <div style="grid-column: 1 / -1; text-align: center; padding: 48px 18px; background: var(--stone-panel); border: 1px solid var(--gold-dim); border-radius: 12px; color: var(--text-muted);">
                    <h3 style="margin: 0 0 8px; color: var(--gold-bright);">📚 打卡资料库暂无匹配文件</h3>
                    <p style="margin: 0;">向营地 NPC 交任务时上传的任何截图、PDF、Office 文档、文本代码或音视频都会自动归档至此，方便随时回看与下载。</p>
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
                const ext = (String(f.name).split(".").pop() || "FILE").toUpperCase().slice(0, 6);
                const badge = document.createElement("div");
                badge.className = "vault-ext-badge";
                badge.textContent = ext;
                const catSub = document.createElement("div");
                catSub.style.fontSize = "12px";
                catSub.style.color = "var(--text-muted)";
                catSub.style.marginTop = "6px";
                catSub.textContent = FILE_CAT_LABELS[f.category] || "打卡档案";
                preview.append(badge, catSub);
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
            metaEl.textContent = `关联委托：${f.questTitle || "未命名任务"} · ${formatBytes(f.size)} · ${formatDateTime(f.createdAt)}`;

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
            dlLink.textContent = "⬇ 下载";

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
                <div style="font-size: 36px; margin-bottom: 10px;">📦</div>
                <div style="font-weight: 700; margin-bottom: 6px;">${fileRec.name}</div>
                <div style="color: var(--text-muted); font-size: 13px;">所属任务：${fileRec.questTitle || ""} · 点击右上角「下载原文件」即可在本地打开</div>
            `;
            this.previewFileBody.appendChild(info);
        }
        this.filePreviewModal.classList.remove("is-hidden");
    }

    closeFilePreview() {
        this.filePreviewModal.classList.add("is-hidden");
        this.previewFileBody.innerHTML = "";
    }

    /* ================= View 5: Quartermaster Real-Life Gift Shop ================= */

    renderShop() {
        this.rewardsGrid.innerHTML = "";
        const curPoints = Number(this.state.hero.points) || 0;

        for (const rw of this.state.rewards) {
            const soldOut = rw.stock === 0;
            const canAfford = !soldOut && curPoints >= rw.cost;

            const card = document.createElement("div");
            card.className = "reward-card";

            const top = document.createElement("div");
            top.className = "reward-top";

            const iconSlot = document.createElement("div");
            iconSlot.className = "reward-icon-slot";
            iconSlot.textContent = rw.icon || "🎁";

            const titleWrap = document.createElement("div");
            titleWrap.style.flex = "1 1 auto";
            const tEl = document.createElement("h3");
            tEl.className = `reward-title rarity-${rw.rarity || "epic"}`;
            tEl.textContent = rw.title;
            const stockEl = document.createElement("div");
            stockEl.style.fontSize = "11.5px";
            stockEl.style.color = "var(--text-muted)";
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
            costSpan.textContent = `🪙 ${rw.cost} 金币`;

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
                    await saveGameState(this.state);
                    this.renderAll();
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
            empty.style.color = "var(--text-muted)";
            empty.style.fontSize = "13px";
            empty.textContent = "暂未兑换过礼物。完成现实任务向 NPC 交差赚取金币吧！";
            this.redemptionList.appendChild(empty);
            return;
        }

        for (const rec of reds) {
            const row = document.createElement("div");
            row.className = "redemption-row";

            const left = document.createElement("div");
            left.innerHTML = `
                <strong>${rec.icon || "🎁"} ${rec.title}</strong>
                <span style="color: var(--text-muted); margin-left: 8px; font-size: 12px;">
                    消耗 ${rec.cost} 金币 · ${formatDateTime(rec.redeemedAt)}
                </span>
            `;

            const toggleClaimBtn = document.createElement("button");
            toggleClaimBtn.type = "button";
            toggleClaimBtn.className = rec.fulfilledInRealLife ? "wow-btn-stone wow-btn-sm" : "wow-btn-gold wow-btn-sm";
            toggleClaimBtn.textContent = rec.fulfilledInRealLife ? "✅ 现实已兑现" : "标记现实已兑现";
            toggleClaimBtn.addEventListener("click", async () => {
                rec.fulfilledInRealLife = !rec.fulfilledInRealLife;
                await saveGameState(this.state);
                this.renderShop();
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
            icon: rw.icon || "🎁",
            cost: rw.cost,
            redeemedAt: Date.now(),
            fulfilledInRealLife: false
        });

        this.sfx.playRedeemLoot();
        this.showLootToast(`🎉 战利品入手！消耗 ${rw.cost} 金币成功兑换【${rw.title}】！`);
        this.renderAll();
        await saveGameState(this.state);
    }

    openRewardForm(reward = null) {
        const idEl = document.getElementById("rFormId");
        const titleEl = document.getElementById("rFormTitle");
        const costEl = document.getElementById("rFormCost");
        const stockEl = document.getElementById("rFormStock");
        const iconEl = document.getElementById("rFormIcon");
        const rarityEl = document.getElementById("rFormRarity");
        const descEl = document.getElementById("rFormDesc");

        if (reward) {
            this.rewardFormTitle.textContent = "🎁 编辑现实礼物奖赏";
            idEl.value = reward.id;
            titleEl.value = reward.title || "";
            costEl.value = String(reward.cost || 100);
            stockEl.value = String(reward.stock ?? -1);
            iconEl.value = reward.icon || "🎁";
            rarityEl.value = reward.rarity || "epic";
            descEl.value = reward.description || "";
        } else {
            this.rewardFormTitle.textContent = "🎁 添加现实礼物奖赏";
            idEl.value = "";
            titleEl.value = "";
            costEl.value = "200";
            stockEl.value = "-1";
            iconEl.value = "🎁";
            rarityEl.value = "epic";
            descEl.value = "";
        }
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
        const icon = document.getElementById("rFormIcon").value.trim() || "🎁";
        const rarity = document.getElementById("rFormRarity").value || "epic";
        const description = document.getElementById("rFormDesc").value.trim();

        if (id) {
            const target = this.state.rewards.find((x) => x.id === id);
            if (target) Object.assign(target, { title, cost, stock, icon, rarity, description });
        } else {
            this.state.rewards.unshift({
                id: `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title,
                cost,
                stock,
                icon,
                rarity,
                description
            });
        }
        await saveGameState(this.state);
        this.rewardFormModal.classList.add("is-hidden");
        this.renderAll();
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
        a.download = `questcraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
            this.showLootToast("✅ 存档与资料库文件已完整恢复！");
            this.renderAll();
        } catch (err) {
            alert("恢复存档失败：" + (err?.message || "文件格式错误"));
        } finally {
            this.importBackupInput.value = "";
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    const app = new QuestCraftApp();
    window.__QUEST_CRAFT__ = app;
    app.init();
});
