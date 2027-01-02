/**
 * shared/studio.js - J Studio 工作台主控制器
 *
 * 职责：
 * 1. 管理空白初始引导态、多项目网格（分类筛选与搜索）及内嵌应用舞台视图（桌面/手机预览切换、独立链接打开）；
 * 2. 每 3 秒轮询 /version.json，发现新版本或新项目后原地热更新工作台与当前画面；
 * 3. 管理版本交付历史抽屉与项目历史快照时光机预览；
 * 4. 协同 CollaboratorController 提供当前上下文锚点。
 */
import { CollaboratorController } from "/shared/collaborator.js?v=1.10.0";

(function detectIosStandaloneSafeArea() {
    try {
        const ua = navigator.userAgent || "";
        const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        const isStandalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
        if (isIos && isStandalone) {
            document.documentElement.dataset.iosStandalone = "1";
        }
    } catch (_) {}
})();

class JStudioApp {
    constructor() {
        this.versionData = null;
        this.currentBuildKey = null;
        this.apps = [];
        this.projectOverrides = {};
        this.renamingAppId = "";
        this.activeAppId = "";
        this.activeSnapshotVer = "";
        this.selectedCategory = "all";
        this.searchQuery = "";
        this._versionTimer = null;
        this._versionInFlight = false;

        this._bindElements();
        this.collaborator = new CollaboratorController({
            getApps: () => this.apps,
            getActiveContext: () => ({
                appId: this.activeAppId,
                view: this.activeAppId ? "stage" : "workspace"
            }),
            onOpenApp: (appId) => this.openApp(appId),
            onOpenRenameModal: (appId) => this.openRenameModal(appId),
            onProjectOverridesSynced: (overrides) => this.applyProjectOverrides(overrides)
        });
        this._bindEvents();
    }

    _bindElements() {
        this.appRoot = document.getElementById("studioApp");
        this.backBtn = document.getElementById("backToWorkspaceBtn");
        this.activeSub = document.getElementById("activeAppSubtitle");
        this.renameActiveAppBtn = document.getElementById("renameActiveAppBtn");
        this.stageToolbar = document.getElementById("stageToolbar");
        this.vpDesktopBtn = document.getElementById("vpDesktopBtn");
        this.vpMobileBtn = document.getElementById("vpMobileBtn");
        this.standaloneLink = document.getElementById("openStandaloneLink");
        this.reloadAppBtn = document.getElementById("reloadAppBtn");

        this.versionBtn = document.getElementById("versionBtn");
        this.versionLabel = document.getElementById("versionLabel");

        this.workspaceHomeView = document.getElementById("workspaceHomeView");
        this.emptyState = document.getElementById("emptyWorkspaceState");
        this.projectsGridState = document.getElementById("projectsGridState");
        this.projectsCountBadge = document.getElementById("projectsCountBadge");
        this.searchInput = document.getElementById("appSearchInput");
        this.newProjectReqBtn = document.getElementById("newProjectReqBtn");
        this.categoryBar = document.getElementById("categoryBar");
        this.appsGrid = document.getElementById("appsGrid");

        this.heroStartChatBtn = document.getElementById("heroStartChatBtn");
        this.heroQuickUploadBtn = document.getElementById("heroQuickUploadBtn");

        this.stageContainer = document.getElementById("stageContainer");
        this.stageFrameWrap = document.getElementById("stageFrameWrap");
        this.appFrame = document.getElementById("appFrame");

        this.rollbackBanner = document.getElementById("rollbackBanner");
        this.rollbackBannerText = document.getElementById("rollbackBannerText");
        this.exitRollbackBtn = document.getElementById("exitRollbackBtn");

        this.updateToast = document.getElementById("updateToast");
        this.updateToastBadge = document.getElementById("updateToastBadge");
        this.updateToastMsg = document.getElementById("updateToastMsg");
        this.dismissToastBtn = document.getElementById("dismissToastBtn");
        this.toastOpenAppBtn = document.getElementById("toastOpenAppBtn");

        this.drawerBackdrop = document.getElementById("drawerBackdrop");
        this.historyDrawer = document.getElementById("historyDrawer");
        this.closeHistoryBtn = document.getElementById("closeHistoryBtn");
        this.snapshotsSection = document.getElementById("snapshotsSection");
        this.snapshotList = document.getElementById("snapshotList");
        this.historyList = document.getElementById("historyList");

        this.renameModal = document.getElementById("renameProjectModal");
        this.renameForm = document.getElementById("renameProjectForm");
        this.renameInput = document.getElementById("renameProjectInput");
        this.renameError = document.getElementById("renameProjectErrorMsg");
        this.closeRenameBtn = document.getElementById("closeRenameModalBtn");
        this.cancelRenameBtn = document.getElementById("cancelRenameBtn");
        this.submitRenameBtn = document.getElementById("submitRenameBtn");
    }

    _bindEvents() {
        this.backBtn.addEventListener("click", () => this.showWorkspaceHome());

        const triggerActiveRename = () => {
            if (this.activeAppId) this.openRenameModal(this.activeAppId);
        };
        this.activeSub.addEventListener("click", triggerActiveRename);
        if (this.renameActiveAppBtn) {
            this.renameActiveAppBtn.addEventListener("click", triggerActiveRename);
        }

        this.heroStartChatBtn.addEventListener("click", () => {
            this.collaborator.open({ focusInput: true });
        });
        this.heroQuickUploadBtn.addEventListener("click", () => {
            this.collaborator.open({ focusInput: false, triggerUpload: true });
        });
        this.newProjectReqBtn.addEventListener("click", () => {
            this.collaborator.open({ focusInput: true, forceScope: "" });
        });

        if (this.renameForm) {
            this.renameForm.addEventListener("submit", (ev) => {
                ev.preventDefault();
                this._submitRenameModal();
            });
            const closeRename = () => this.closeRenameModal();
            this.closeRenameBtn?.addEventListener("click", closeRename);
            this.cancelRenameBtn?.addEventListener("click", closeRename);
            this.renameModal?.addEventListener("click", (ev) => {
                if (ev.target === this.renameModal) this.closeRenameModal();
            });
            document.addEventListener("keydown", (ev) => {
                if (ev.key === "Escape" && this.renameModal && !this.renameModal.classList.contains("is-hidden")) {
                    this.closeRenameModal();
                }
            });
        }

        this.vpDesktopBtn.addEventListener("click", () => this.setViewport("desktop"));
        this.vpMobileBtn.addEventListener("click", () => this.setViewport("mobile"));
        this.reloadAppBtn.addEventListener("click", () => this.reloadActiveFrame());

        this.searchInput.addEventListener("input", () => {
            this.searchQuery = (this.searchInput.value || "").trim().toLowerCase();
            this._renderAppsGrid();
        });

        this.exitRollbackBtn.addEventListener("click", () => {
            if (this.activeAppId) {
                this.openApp(this.activeAppId, { snapshotVersion: "" });
            }
        });

        this.dismissToastBtn.addEventListener("click", () => {
            this.updateToast.classList.add("is-hidden");
        });

        this.versionBtn.addEventListener("click", () => this.openHistoryDrawer());
        this.closeHistoryBtn.addEventListener("click", () => this.closeHistoryDrawer());
        this.drawerBackdrop.addEventListener("click", () => this.closeHistoryDrawer());

        window.addEventListener("hashchange", () => this._syncFromHash());

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                this._checkVersionOnce();
            }
        });
    }

    async init() {
        await Promise.all([this._loadManifest(), this._checkVersionOnce({ initial: true })]);
        this._syncFromHash();
        this._startVersionWatcher();
        // Do not block initial workspace / app-stage rendering on mailbox sync
        this.collaborator.init().catch(() => {});
    }

    async _loadManifest() {
        try {
            const res = await fetch(`/apps/manifest.json?t=${Date.now()}`, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            const rawApps = Array.isArray(data?.apps) ? data.apps : [];
            this.apps = rawApps.map((app) => {
                const ovTitle = this.projectOverrides?.[app.id]?.title;
                return (typeof ovTitle === "string" && ovTitle.trim())
                    ? { ...app, title: ovTitle.trim() }
                    : app;
            });
            this._renderWorkspaceHome();
            this.collaborator.refreshTargetOptions();
        } catch (_) {}
    }

    applyProjectOverrides(overrides) {
        if (!overrides || typeof overrides !== "object") return;
        this.projectOverrides = { ...this.projectOverrides, ...overrides };
        let changed = false;
        this.apps = this.apps.map((app) => {
            const ovTitle = this.projectOverrides?.[app.id]?.title;
            if (typeof ovTitle === "string" && ovTitle.trim() && ovTitle.trim() !== app.title) {
                changed = true;
                return { ...app, title: ovTitle.trim() };
            }
            return app;
        });
        if (changed) {
            if (this.activeAppId) {
                const active = this.apps.find((a) => a.id === this.activeAppId);
                if (active) this.activeSub.textContent = active.title || active.id;
            }
            this._renderWorkspaceHome();
            this.collaborator.refreshTargetOptions();
        }
    }

    openRenameModal(appId) {
        const app = this.apps.find((a) => a.id === appId);
        if (!app || !this.renameModal) return;
        this.renamingAppId = app.id;
        this.renameError.classList.add("is-hidden");
        this.renameInput.value = app.title || app.id;
        this.renameModal.classList.remove("is-hidden");
        setTimeout(() => {
            this.renameInput.focus();
            this.renameInput.select();
        }, 30);
    }

    closeRenameModal() {
        if (!this.renameModal) return;
        this.renameModal.classList.add("is-hidden");
        this.renamingAppId = "";
    }

    async _submitRenameModal() {
        const appId = this.renamingAppId;
        const app = this.apps.find((a) => a.id === appId);
        if (!app) {
            this.closeRenameModal();
            return;
        }
        const nextTitle = (this.renameInput.value || "").trim();
        if (!nextTitle) {
            this.renameError.textContent = "项目名称不能为空";
            this.renameError.classList.remove("is-hidden");
            this.renameInput.focus();
            return;
        }
        if (nextTitle === app.title) {
            this.closeRenameModal();
            return;
        }
        this.submitRenameBtn.disabled = true;
        this.submitRenameBtn.textContent = "保存中...";
        this.renameError.classList.add("is-hidden");
        try {
            const res = await this.collaborator.renameProject(appId, nextTitle);
            if (!res?.ok) {
                if (res?.error !== "passcode_cancelled") {
                    this.renameError.textContent = res?.message || "保存失败，请稍后重试";
                    this.renameError.classList.remove("is-hidden");
                }
                return;
            }
            this.applyProjectOverrides({ [appId]: { title: res.title || nextTitle } });
            this.closeRenameModal();
        } finally {
            this.submitRenameBtn.disabled = false;
            this.submitRenameBtn.textContent = "保存名称";
        }
    }

    _startVersionWatcher() {
        if (this._versionTimer) clearInterval(this._versionTimer);
        this._versionTimer = setInterval(() => {
            if (document.hidden) return;
            this._checkVersionOnce();
        }, 3000);
    }

    async _checkVersionOnce({ initial = false } = {}) {
        if (this._versionInFlight) return;
        this._versionInFlight = true;
        try {
            const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
            if (!res.ok) {
                this.versionBtn.classList.remove("is-connected");
                return;
            }
            const data = await res.json();
            this.versionBtn.classList.add("is-connected");
            if (!data || !data.version) return;

            const nextKey = `${data.version}:${data.build ?? 0}`;
            this.versionData = data;
            this.versionLabel.textContent = `v${data.version}`;

            if (initial || this.currentBuildKey === null) {
                this.currentBuildKey = nextKey;
                this._renderHistoryDrawer();
                return;
            }

            if (nextKey !== this.currentBuildKey) {
                this.currentBuildKey = nextKey;
                await this._handleHotUpdate(data);
            }
        } catch (_) {
            this.versionBtn.classList.remove("is-connected");
        } finally {
            this._versionInFlight = false;
        }
    }

    async _handleHotUpdate(vData) {
        await this._loadManifest();
        this._renderHistoryDrawer();
        this.collaborator.syncNow();

        if (this.activeAppId && !this.activeSnapshotVer) {
            this.reloadActiveFrame();
        }

        if (vData.silent === true) {
            return;
        }

        const msg = vData.announcement || vData.summary || `工作台已热更新至 v${vData.version}`;
        const targetId = vData.activeAppId || "";
        const targetApp = this.apps.find((a) => a.id === targetId);

        this.updateToastBadge.textContent = `新版本 v${vData.version} 已上线`;
        this.updateToastMsg.textContent = msg;
        if (targetApp) {
            this.toastOpenAppBtn.classList.remove("is-hidden");
            this.toastOpenAppBtn.textContent = `查看「${targetApp.title}」`;
            this.toastOpenAppBtn.onclick = () => {
                this.updateToast.classList.add("is-hidden");
                this.openApp(targetApp.id);
            };
        } else {
            this.toastOpenAppBtn.classList.add("is-hidden");
        }
        this.updateToast.classList.remove("is-hidden");
    }

    _syncFromHash() {
        const hash = window.location.hash.replace(/^#/, "");
        const params = new URLSearchParams(hash);
        const appId = params.get("app") || "";
        if (appId && this.apps.some((a) => a.id === appId)) {
            if (appId !== this.activeAppId) {
                this.openApp(appId, { updateHash: false });
            }
        } else if (this.activeAppId) {
            this.showWorkspaceHome({ updateHash: false });
        }
    }

    _renderWorkspaceHome() {
        if (this.apps.length === 0) {
            this.emptyState.classList.remove("is-hidden");
            this.projectsGridState.classList.add("is-hidden");
            return;
        }

        this.emptyState.classList.add("is-hidden");
        this.projectsGridState.classList.remove("is-hidden");
        this.projectsCountBadge.textContent = `${this.apps.length} 个项目`;

        this._renderCategories();
        this._renderAppsGrid();
    }

    _renderCategories() {
        const catMap = new Map();
        for (const app of this.apps) {
            const cid = app.category || "general";
            const label = app.categoryLabel || cid;
            if (!catMap.has(cid)) catMap.set(cid, label);
        }

        this.categoryBar.innerHTML = "";
        if (catMap.size <= 1) {
            this.categoryBar.classList.add("is-hidden");
            return;
        }
        this.categoryBar.classList.remove("is-hidden");

        const makeChip = (id, label) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "cat-chip" + (this.selectedCategory === id ? " is-active" : "");
            btn.textContent = label;
            btn.addEventListener("click", () => {
                this.selectedCategory = id;
                this._renderCategories();
                this._renderAppsGrid();
            });
            return btn;
        };

        this.categoryBar.appendChild(makeChip("all", "全部"));
        for (const [cid, label] of catMap.entries()) {
            this.categoryBar.appendChild(makeChip(cid, label));
        }
    }

    _renderAppsGrid() {
        const filtered = this.apps.filter((app) => {
            if (this.selectedCategory !== "all" && (app.category || "general") !== this.selectedCategory) {
                return false;
            }
            if (this.searchQuery) {
                const hay = `${app.title || ""} ${app.description || ""} ${app.categoryLabel || ""}`.toLowerCase();
                if (!hay.includes(this.searchQuery)) return false;
            }
            return true;
        });

        this.appsGrid.innerHTML = "";
        for (const app of filtered) {
            const card = document.createElement("article");
            card.className = "app-card";

            const cover = document.createElement("div");
            cover.className = "app-card-cover";
            if (app.cover) {
                const img = document.createElement("img");
                img.src = app.cover;
                img.alt = app.title || app.id;
                img.loading = "lazy";
                cover.appendChild(img);
            } else {
                const mono = document.createElement("span");
                mono.className = "app-card-monogram";
                mono.textContent = (app.icon || (app.title || "J").slice(0, 1)).toUpperCase();
                cover.appendChild(mono);
            }
            card.appendChild(cover);

            const body = document.createElement("div");
            body.className = "app-card-body";

            const meta = document.createElement("div");
            meta.className = "app-card-meta";
            const catSpan = document.createElement("span");
            catSpan.textContent = app.categoryLabel || "应用";
            const verSpan = document.createElement("span");
            verSpan.textContent = app.version ? `v${app.version}` : "";
            meta.append(catSpan, verSpan);
            body.appendChild(meta);

            const title = document.createElement("h3");
            title.className = "app-card-title";
            title.textContent = app.title || app.id;
            body.appendChild(title);

            const desc = document.createElement("p");
            desc.className = "app-card-desc";
            desc.textContent = app.description || "";
            body.appendChild(desc);

            const actions = document.createElement("div");
            actions.className = "app-card-actions";

            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "btn-primary btn-sm";
            openBtn.textContent = "打开项目";
            openBtn.addEventListener("click", () => this.openApp(app.id));

            const renameBtn = document.createElement("button");
            renameBtn.type = "button";
            renameBtn.className = "ghost-btn btn-sm app-rename-btn";
            renameBtn.title = "重命名此项目";
            renameBtn.textContent = "重命名";
            renameBtn.addEventListener("click", () => this.openRenameModal(app.id));

            const extLink = document.createElement("a");
            extLink.className = "icon-btn";
            extLink.href = app.entry || `/apps/${app.id}/`;
            extLink.target = "_blank";
            extLink.rel = "noopener";
            extLink.title = "独立链接打开（可分享）";
            extLink.textContent = "↗";

            actions.append(openBtn, renameBtn, extLink);
            body.appendChild(actions);
            card.appendChild(body);
            this.appsGrid.appendChild(card);
        }
    }

    openApp(appId, { snapshotVersion = "", updateHash = true } = {}) {
        const app = this.apps.find((a) => a.id === appId);
        if (!app) return;

        this.activeAppId = app.id;
        this.activeSnapshotVer = snapshotVersion || "";
        this.appRoot.dataset.view = "stage";

        this.workspaceHomeView.classList.add("is-hidden");
        this.stageContainer.classList.remove("is-hidden");
        this.backBtn.classList.remove("is-hidden");
        this.stageToolbar.classList.remove("is-hidden");
        this.activeSub.textContent = app.title || app.id;
        this.activeSub.classList.remove("is-hidden");
        this.renameActiveAppBtn?.classList.remove("is-hidden");

        let entryUrl = app.entry || `/apps/${app.id}/index.html`;
        if (this.activeSnapshotVer) {
            const cleanVer = this.activeSnapshotVer.replace(/^v/i, "");
            entryUrl = `/apps/${app.id}/snapshots/v${cleanVer}/index.html`;
            this.rollbackBannerText.textContent = `历史快照预览：${app.title} (v${cleanVer})`;
            this.rollbackBanner.classList.remove("is-hidden");
        } else {
            this.rollbackBanner.classList.add("is-hidden");
        }

        const sep = entryUrl.includes("?") ? "&" : "?";
        const verKey = encodeURIComponent(this.activeSnapshotVer || app.version || "1");
        const buildKey = encodeURIComponent(this.versionData?.build ?? 1);
        const bustSuffix = this._forceReloadNonce ? `&_r=${this._forceReloadNonce}` : "";
        this._forceReloadNonce = 0;
        this.appFrame.src = `${entryUrl}${sep}v=${verKey}&b=${buildKey}${bustSuffix}`;
        this.standaloneLink.href = app.entry || `/apps/${app.id}/`;

        if (updateHash) {
            history.replaceState(null, "", `#app=${encodeURIComponent(app.id)}`);
        }

        this.collaborator.refreshTargetOptions();
        this._renderHistoryDrawer();
    }

    showWorkspaceHome({ updateHash = true } = {}) {
        this.activeAppId = "";
        this.activeSnapshotVer = "";
        this.appRoot.dataset.view = "workspace";

        this.stageContainer.classList.add("is-hidden");
        this.rollbackBanner.classList.add("is-hidden");
        this.backBtn.classList.add("is-hidden");
        this.stageToolbar.classList.add("is-hidden");
        this.activeSub.classList.add("is-hidden");
        this.renameActiveAppBtn?.classList.add("is-hidden");
        this.workspaceHomeView.classList.remove("is-hidden");
        this.appFrame.src = "about:blank";

        if (updateHash && window.location.hash) {
            history.replaceState(null, "", window.location.pathname + window.location.search);
        }

        this.collaborator.refreshTargetOptions();
        this._renderHistoryDrawer();
    }

    setViewport(vp) {
        const mode = vp === "mobile" ? "mobile" : "desktop";
        this.stageFrameWrap.dataset.viewport = mode;
        this.vpDesktopBtn.classList.toggle("is-active", mode === "desktop");
        this.vpMobileBtn.classList.toggle("is-active", mode === "mobile");
    }

    reloadActiveFrame() {
        if (!this.activeAppId) return;
        this._forceReloadNonce = Date.now();
        this.openApp(this.activeAppId, {
            snapshotVersion: this.activeSnapshotVer,
            updateHash: false
        });
    }

    openHistoryDrawer() {
        this._renderHistoryDrawer();
        this.drawerBackdrop.classList.remove("is-hidden");
        this.historyDrawer.classList.remove("is-hidden");
    }

    closeHistoryDrawer() {
        this.drawerBackdrop.classList.add("is-hidden");
        this.historyDrawer.classList.add("is-hidden");
    }

    _renderHistoryDrawer() {
        // 1. Active app snapshots
        const activeApp = this.apps.find((a) => a.id === this.activeAppId);
        const snapshots = Array.isArray(activeApp?.versions) ? activeApp.versions : [];
        if (activeApp && snapshots.length > 0) {
            this.snapshotsSection.classList.remove("is-hidden");
            this.snapshotList.innerHTML = "";
            for (const snap of snapshots) {
                const item = document.createElement("div");
                item.className = "history-item";
                const head = document.createElement("div");
                head.className = "history-item-head";
                const ver = document.createElement("span");
                ver.className = "history-item-ver";
                ver.textContent = `v${String(snap.version).replace(/^v/i, "")} · ${snap.label || ""}`;
                const previewBtn = document.createElement("button");
                previewBtn.type = "button";
                previewBtn.className = "ghost-btn btn-sm";
                previewBtn.textContent = "预览此版本";
                previewBtn.addEventListener("click", () => {
                    this.closeHistoryDrawer();
                    this.openApp(activeApp.id, { snapshotVersion: snap.version });
                });
                head.append(ver, previewBtn);
                item.appendChild(head);

                if (snap.note) {
                    const desc = document.createElement("div");
                    desc.className = "history-item-desc";
                    desc.textContent = snap.note;
                    item.appendChild(desc);
                }
                this.snapshotList.appendChild(item);
            }
        } else {
            this.snapshotsSection.classList.add("is-hidden");
        }

        // 2. Global version history
        const history = Array.isArray(this.versionData?.history) ? this.versionData.history : [];
        this.historyList.innerHTML = "";
        for (const h of history) {
            const item = document.createElement("div");
            item.className = "history-item";
            const head = document.createElement("div");
            head.className = "history-item-head";
            const ver = document.createElement("span");
            ver.className = "history-item-ver";
            ver.textContent = `v${h.version}`;
            const ts = document.createElement("span");
            ts.textContent = (h.updatedAt || "").slice(0, 16).replace("T", " ");
            head.append(ver, ts);
            item.appendChild(head);

            const desc = document.createElement("div");
            desc.className = "history-item-desc";
            desc.textContent = h.summary || "";
            item.appendChild(desc);
            this.historyList.appendChild(item);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    const app = new JStudioApp();
    window.__J_STUDIO__ = app;
    app.init();
});
