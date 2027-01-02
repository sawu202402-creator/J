/**
 * shared/collaborator.js - J Studio AI 多模态协作舱前端控制器
 *
 * 功能：
 * 1. 支持文字、语音转文字、剪贴板粘贴截图、拖拽上传图片与大视频（>20MB 自动走 R2 分片上传与实时进度）；
 * 2. 按需弹出对话框验证访问口令（验证通过后持久化至 localStorage，自动恢复刚才的发送或上传操作）；
 * 3. 支持连续发送多条图文需求 + 一键「提交执行」唤醒本地 Antigravity；
 * 4. 内置图片高清灯箱与内联支持拖动进度条的 HTML5 视频播放器。
 */

const DIRECT_UPLOAD_THRESHOLD = 5 * 1024 * 1024 + 512 * 1024; // 5.5 MB 以上自动启用 R2 分片上传与断点续传
const CHUNK_RETRY_DELAYS_MS = [1200, 2400, 4500, 7000];
const STORAGE_CODE_KEY = "j_studio_access_code";
const STORAGE_SESSION_KEY = "j_studio_session_id";
const STORAGE_SEEN_REPLY_KEY = "j_studio_seen_reply_at";
const SCOPE_ALL = "__all__";

function getOrCreateSessionId() {
    try {
        let sid = localStorage.getItem(STORAGE_SESSION_KEY);
        if (!sid) {
            sid = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
            localStorage.setItem(STORAGE_SESSION_KEY, sid);
        }
        return sid;
    } catch (_) {
        return `sess_${Date.now()}`;
    }
}

function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
    return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDuration(sec) {
    const s = Math.round(Number(sec) || 0);
    if (s <= 0) return "";
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
}

async function inspectLocalMediaFile(file) {
    const mime = (file.type || "").toLowerCase();
    if (mime.startsWith("image/") && mime !== "image/svg+xml") {
        return new Promise((resolve) => {
            const blobUrl = URL.createObjectURL(file);
            const img = new Image();
            const timer = setTimeout(() => {
                resolve({ width: 0, height: 0, duration: 0, previewUrl: blobUrl });
            }, 3000);
            img.onload = () => {
                clearTimeout(timer);
                resolve({
                    width: img.naturalWidth || 0,
                    height: img.naturalHeight || 0,
                    duration: 0,
                    previewUrl: blobUrl
                });
            };
            img.onerror = () => {
                clearTimeout(timer);
                resolve({ width: 0, height: 0, duration: 0, previewUrl: "" });
            };
            img.src = blobUrl;
        });
    }

    if (mime.startsWith("video/")) {
        return new Promise((resolve) => {
            const blobUrl = URL.createObjectURL(file);
            const video = document.createElement("video");
            video.preload = "metadata";
            video.muted = true;
            video.playsInline = true;
            const timer = setTimeout(() => {
                resolve({ width: 0, height: 0, duration: 0, previewUrl: "" });
            }, 4000);
            video.onloadedmetadata = () => {
                clearTimeout(timer);
                const meta = {
                    width: video.videoWidth || 0,
                    height: video.videoHeight || 0,
                    duration: Number.isFinite(video.duration) ? Math.round(video.duration * 10) / 10 : 0,
                    previewUrl: ""
                };
                URL.revokeObjectURL(blobUrl);
                resolve(meta);
            };
            video.onerror = () => {
                clearTimeout(timer);
                URL.revokeObjectURL(blobUrl);
                resolve({ width: 0, height: 0, duration: 0, previewUrl: "" });
            };
            video.src = blobUrl;
        });
    }

    return { width: 0, height: 0, duration: 0, previewUrl: "" };
}

function sleepMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function xhrUploadBinary({ url, method = "POST", headers = {}, body, timeoutMs = 120_000, onProgress }) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        xhr.timeout = timeoutMs;
        for (const [k, v] of Object.entries(headers)) {
            if (v !== undefined && v !== null && v !== "") {
                xhr.setRequestHeader(k, String(v));
            }
        }
        if (xhr.upload && typeof onProgress === "function") {
            xhr.upload.onprogress = (ev) => {
                if (ev.lengthComputable) {
                    onProgress(ev.loaded, ev.total);
                }
            };
        }
        xhr.onload = () => {
            let parsed = null;
            try {
                parsed = JSON.parse(xhr.responseText || "{}");
            } catch (_) {
                parsed = { ok: false, error: `HTTP ${xhr.status}` };
            }
            resolve({ status: xhr.status, data: parsed });
        };
        xhr.onerror = () => reject(new Error("network_upload_failed"));
        xhr.ontimeout = () => reject(new Error("upload_timeout"));
        xhr.onabort = () => reject(new Error("upload_aborted"));
        xhr.send(body);
    });
}

export class CollaboratorController {
    constructor({ getApps, getActiveContext, onOpenApp, onOpenRenameModal, onProjectOverridesSynced }) {
        this.getApps = getApps;
        this.getActiveContext = getActiveContext;
        this.onOpenApp = onOpenApp;
        this.onOpenRenameModal = onOpenRenameModal;
        this.onProjectOverridesSynced = onProjectOverridesSynced;

        this.sessionId = getOrCreateSessionId();
        this.isOpen = false;
        this.messages = [];
        this.replies = [];
        this.guard = { enabled: false, updatedBy: "default" };
        this.accessCodeRequired = false;
        this.accessCodeVerified = false;
        this.stagedItems = []; // { localId, file, status, progress, media, previewUrl, error }
        this.activeUploads = 0;

        this._pollTimer = null;
        this._presenceTimer = null;
        this._passcodeWaiters = [];
        this._mediaRecorder = null;
        this._recordChunks = [];
        this._isRecording = false;
        this._hasFullHistory = false;
        this._timelineWindowSize = 30;
        this._lastTimelineSig = "";
        this._lastSyncedCtxAppId = undefined;
        this._summaryPendingUndispatched = -1;
        this._summaryReplyTimestamps = [];

        this._bindElements();
        this._bindEvents();
    }

    _bindElements() {
        this.appRoot = document.getElementById("studioApp");
        this.panel = document.getElementById("collabPanel");
        this.toggleBtn = document.getElementById("collabToggleBtn");
        this.closeBtn = document.getElementById("closeCollabBtn");
        this.refreshBtn = document.getElementById("refreshMailboxBtn");
        this.unreadBadge = document.getElementById("collabUnreadBadge");
        this.syncHint = document.getElementById("collabSyncHint");

        this.guardBtn = document.getElementById("guardToggleBtn");
        this.guardLabel = document.getElementById("guardToggleLabel");
        this.passcodeBtn = document.getElementById("passcodeBtn");

        this.targetSelect = document.getElementById("targetScopeSelect");
        this.renameSelectedBtn = document.getElementById("renameSelectedProjectBtn");
        this.dispatchBanner = document.getElementById("dispatchBanner");
        this.dispatchText = document.getElementById("dispatchPendingText");
        this.dispatchBtn = document.getElementById("dispatchNowBtn");

        this.timeline = document.getElementById("chatTimeline");
        this.stagingTray = document.getElementById("stagingTray");
        this.composer = document.getElementById("collabComposer");
        this.chatInput = document.getElementById("chatInput");
        this.fileInput = document.getElementById("mediaFileInput");
        this.attachBtn = document.getElementById("attachMediaBtn");
        this.voiceBtn = document.getElementById("voiceInputBtn");
        this.voiceBtnLabel = document.getElementById("voiceBtnLabel");
        this.sendBtn = document.getElementById("sendMsgBtn");
        this.dropOverlay = document.getElementById("dropZoneOverlay");

        // Passcode modal
        this.passcodeModal = document.getElementById("passcodeModal");
        this.passcodeForm = document.getElementById("passcodeForm");
        this.passcodeInput = document.getElementById("passcodeInput");
        this.passcodeError = document.getElementById("passcodeErrorMsg");
        this.closePasscodeBtn = document.getElementById("closePasscodeModalBtn");
        this.cancelPasscodeBtn = document.getElementById("cancelPasscodeBtn");

        // Lightbox
        this.lightbox = document.getElementById("mediaLightbox");
        this.lightboxTitle = document.getElementById("lightboxTitle");
        this.lightboxBody = document.getElementById("lightboxBody");
        this.lightboxDownload = document.getElementById("lightboxDownloadLink");
        this.closeLightboxBtn = document.getElementById("closeLightboxBtn");
    }

    _bindEvents() {
        this.toggleBtn.addEventListener("click", () => {
            if (this.isOpen) this.close();
            else this.open();
        });
        this.closeBtn.addEventListener("click", () => this.close());
        this.refreshBtn.addEventListener("click", () => this.syncNow());

        this.guardBtn.addEventListener("click", () => this.toggleGuard());
        this.passcodeBtn.addEventListener("click", () => this.promptPasscodeDialog({ forceOpen: true }).catch(() => {}));

        this.targetSelect.addEventListener("change", () => {
            this._syncScopeControls();
            this._timelineWindowSize = 30;
            this._renderDispatchBanner();
            if (this.isOpen) {
                this._renderTimeline({ force: true });
            } else {
                this._lastTimelineSig = "";
            }
        });

        if (this.renameSelectedBtn) {
            this.renameSelectedBtn.addEventListener("click", () => {
                const pid = this.getSelectedProjectId();
                if (pid && typeof this.onOpenRenameModal === "function") {
                    this.onOpenRenameModal(pid);
                }
            });
        }

        this.attachBtn.addEventListener("click", () => this.fileInput.click());
        this.fileInput.addEventListener("change", () => {
            if (this.fileInput.files && this.fileInput.files.length > 0) {
                this.enqueueFiles(Array.from(this.fileInput.files));
                this.fileInput.value = "";
            }
        });

        // Clipboard screenshot / file paste
        window.addEventListener("paste", (ev) => {
            const items = ev.clipboardData?.items;
            if (!items) return;
            const files = [];
            for (const item of items) {
                if (item.kind === "file") {
                    const f = item.getAsFile();
                    if (f) files.push(f);
                }
            }
            if (files.length > 0) {
                ev.preventDefault();
                if (!this.isOpen) this.open();
                this.enqueueFiles(files);
            }
        });

        // Drag & drop on Collaborator panel and empty workspace
        let dragDepth = 0;
        const bindDropTarget = (el) => {
            if (!el) return;
            el.addEventListener("dragenter", (ev) => {
                if (!ev.dataTransfer?.types?.includes("Files")) return;
                ev.preventDefault();
                dragDepth += 1;
                if (!this.isOpen) this.open();
                this.dropOverlay.classList.remove("is-hidden");
            });
            el.addEventListener("dragover", (ev) => {
                if (!ev.dataTransfer?.types?.includes("Files")) return;
                ev.preventDefault();
            });
            el.addEventListener("dragleave", () => {
                dragDepth = Math.max(0, dragDepth - 1);
                if (dragDepth === 0) this.dropOverlay.classList.add("is-hidden");
            });
            el.addEventListener("drop", (ev) => {
                ev.preventDefault();
                dragDepth = 0;
                this.dropOverlay.classList.add("is-hidden");
                const files = Array.from(ev.dataTransfer?.files || []);
                if (files.length > 0) {
                    if (!this.isOpen) this.open();
                    this.enqueueFiles(files);
                }
            });
        };
        bindDropTarget(this.panel);
        bindDropTarget(document.getElementById("emptyWorkspaceState"));

        // Enter to send (Shift+Enter for newline)
        this.chatInput.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) {
                ev.preventDefault();
                this.handleSend();
            }
        });

        this.composer.addEventListener("submit", (ev) => {
            ev.preventDefault();
            this.handleSend();
        });

        this.dispatchBtn.addEventListener("click", () => this.handleDispatch());
        this.voiceBtn.addEventListener("click", () => this.toggleVoiceRecording());

        // Passcode modal events
        this.passcodeForm.addEventListener("submit", (ev) => {
            ev.preventDefault();
            this._submitPasscodeDialog();
        });
        const cancelModal = () => this._cancelPasscodeDialog();
        this.closePasscodeBtn.addEventListener("click", cancelModal);
        this.cancelPasscodeBtn.addEventListener("click", cancelModal);

        // Lightbox close
        this.closeLightboxBtn.addEventListener("click", () => this.closeLightbox());
        this.lightbox.addEventListener("click", (ev) => {
            if (ev.target === this.lightbox || ev.target === this.lightboxBody) {
                this.closeLightbox();
            }
        });

        document.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape") {
                if (!this.lightbox.classList.contains("is-hidden")) this.closeLightbox();
                else if (!this.passcodeModal.classList.contains("is-hidden")) this._cancelPasscodeDialog();
            }
        });

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible" && (this.isOpen || this.guard.enabled)) {
                this.syncNow();
            }
        });
    }

    async init() {
        this.refreshTargetOptions();
        await this.syncNow();
        if (this.accessCodeRequired && this._getStoredCode()) {
            await this._verifyCodeSilently(this._getStoredCode());
        }
        this._refreshBackgroundTimers();
    }

    _getStoredCode() {
        try {
            return localStorage.getItem(STORAGE_CODE_KEY) || "";
        } catch (_) {
            return "";
        }
    }

    _setStoredCode(code) {
        try {
            if (code) localStorage.setItem(STORAGE_CODE_KEY, code);
            else localStorage.removeItem(STORAGE_CODE_KEY);
        } catch (_) {}
    }

    _buildHeaders(extra = {}) {
        const headers = { ...extra };
        const code = this._getStoredCode();
        if (code) {
            headers["X-Access-Code"] = code;
        }
        return headers;
    }

    async _verifyCodeSilently(code) {
        try {
            const res = await fetch("/api/mailbox/verify-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessCode: code })
            });
            const data = await res.json();
            this.accessCodeRequired = Boolean(data.accessCodeRequired);
            this.accessCodeVerified = Boolean(data.valid);
            if (!data.valid && data.accessCodeRequired) {
                this._setStoredCode("");
            }
            this._renderPasscodeButton();
            return this.accessCodeVerified;
        } catch (_) {
            return false;
        }
    }

    _renderPasscodeButton() {
        if (!this.accessCodeRequired) {
            this.passcodeBtn.classList.add("is-hidden");
            return;
        }
        this.passcodeBtn.classList.remove("is-hidden");
        this.passcodeBtn.classList.toggle("is-unlocked", this.accessCodeVerified);
        this.passcodeBtn.title = this.accessCodeVerified
            ? "访问口令已验证（点击可更换口令）"
            : "点击输入协作访问口令";
    }

    promptPasscodeDialog({ forceOpen = false } = {}) {
        if (!forceOpen && (!this.accessCodeRequired || (this.accessCodeVerified && this._getStoredCode()))) {
            return Promise.resolve(this._getStoredCode());
        }
        this.passcodeError.classList.add("is-hidden");
        this.passcodeInput.value = "";
        this.passcodeModal.classList.remove("is-hidden");
        setTimeout(() => this.passcodeInput.focus(), 30);

        return new Promise((resolve, reject) => {
            this._passcodeWaiters.push({ resolve, reject });
        });
    }

    async _submitPasscodeDialog() {
        const candidate = (this.passcodeInput.value || "").trim();
        if (!candidate) {
            this.passcodeError.textContent = "请输入访问口令";
            this.passcodeError.classList.remove("is-hidden");
            return;
        }
        try {
            const res = await fetch("/api/mailbox/verify-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessCode: candidate })
            });
            const data = await res.json();
            this.accessCodeRequired = Boolean(data.accessCodeRequired);
            if (!data.valid) {
                this.passcodeError.textContent = "访问口令不正确，请重新输入";
                this.passcodeError.classList.remove("is-hidden");
                this.passcodeInput.select();
                return;
            }
            this._setStoredCode(candidate);
            this.accessCodeVerified = true;
            this._renderPasscodeButton();
            this.passcodeModal.classList.add("is-hidden");
            const waiters = this._passcodeWaiters.splice(0);
            for (const w of waiters) w.resolve(candidate);
        } catch (_) {
            this.passcodeError.textContent = "网络请求失败，请稍后重试";
            this.passcodeError.classList.remove("is-hidden");
        }
    }

    _cancelPasscodeDialog() {
        this.passcodeModal.classList.add("is-hidden");
        const waiters = this._passcodeWaiters.splice(0);
        for (const w of waiters) w.reject(new Error("passcode_cancelled"));
    }

    async _fetchWithAccessRetry(url, initFactory) {
        if (this.accessCodeRequired && !this._getStoredCode()) {
            await this.promptPasscodeDialog();
        }
        let res = await fetch(url, initFactory(this._getStoredCode()));
        if (res.status === 401) {
            const errData = await res.clone().json().catch(() => ({}));
            if (errData.accessCodeRequired) {
                this.accessCodeRequired = true;
                this.accessCodeVerified = false;
                this._setStoredCode("");
                this._renderPasscodeButton();
                const freshCode = await this.promptPasscodeDialog({ forceOpen: true });
                res = await fetch(url, initFactory(freshCode));
            }
        }
        return res;
    }

    getSelectedScope() {
        return this.targetSelect ? (this.targetSelect.value || "") : "";
    }

    getSelectedProjectId() {
        const val = this.getSelectedScope();
        return (val && val !== SCOPE_ALL) ? val : "";
    }

    _syncScopeControls() {
        const apps = typeof this.getApps === "function" ? this.getApps() : [];
        const pid = this.getSelectedProjectId();
        const selectedApp = pid ? apps.find((a) => a.id === pid) : null;
        if (this.renameSelectedBtn) {
            this.renameSelectedBtn.classList.toggle("is-hidden", !selectedApp);
        }
        if (this.chatInput) {
            if (selectedApp) {
                this.chatInput.placeholder = `针对「${selectedApp.title || selectedApp.id}」输入修改需求（支持粘贴截图、上传图片与视频）...`;
            } else if (this.getSelectedScope() === SCOPE_ALL) {
                this.chatInput.placeholder = "当前正在浏览全部项目汇总记录（如需针对单个项目提需求，请在上方选择该项目）...";
            } else {
                this.chatInput.placeholder = "描述你想新建的项目需求（支持粘贴截图、拖拽上传图片与视频）...";
            }
        }
    }

    open({ focusInput = true, triggerUpload = false, forceScope = null } = {}) {
        this.isOpen = true;
        this.panel.classList.remove("is-hidden");
        this.appRoot.dataset.collab = "open";
        this.refreshTargetOptions({ forceScope });
        if (this._hasFullHistory) {
            this._renderTimeline({ force: true });
            this._markRepliesSeen();
        }
        this.syncNow({ forceFull: true });
        this._refreshBackgroundTimers();
        if (focusInput) {
            setTimeout(() => this.chatInput.focus(), 40);
        }
        if (triggerUpload) {
            this.fileInput.click();
        }
    }

    close() {
        this.isOpen = false;
        this.panel.classList.add("is-hidden");
        this.appRoot.dataset.collab = "closed";
        this._refreshBackgroundTimers();
    }

    refreshTargetOptions({ forceScope = null } = {}) {
        const apps = typeof this.getApps === "function" ? this.getApps() : [];
        const ctx = typeof this.getActiveContext === "function" ? this.getActiveContext() : { appId: "" };
        const prevVal = this.targetSelect.value;
        const ctxChanged = this._lastSyncedCtxAppId !== ctx.appId;
        this._lastSyncedCtxAppId = ctx.appId;

        this.targetSelect.innerHTML = "";
        const globalOpt = document.createElement("option");
        globalOpt.value = "";
        globalOpt.textContent = "✨ 新建项目（独立新对话）";
        this.targetSelect.appendChild(globalOpt);

        for (const app of apps) {
            const opt = document.createElement("option");
            opt.value = app.id;
            opt.textContent = `📁 项目：${app.title || app.id}`;
            this.targetSelect.appendChild(opt);
        }

        if (apps.length > 0) {
            const allOpt = document.createElement("option");
            allOpt.value = SCOPE_ALL;
            allOpt.textContent = "🗂 全部项目记录汇总";
            this.targetSelect.appendChild(allOpt);
        }

        let nextVal = "";
        if (forceScope !== null && forceScope !== undefined) {
            nextVal = (forceScope === SCOPE_ALL && apps.length > 0) || apps.some((a) => a.id === forceScope)
                ? forceScope
                : "";
        } else if (ctxChanged && ctx.appId && apps.some((a) => a.id === ctx.appId)) {
            nextVal = ctx.appId;
        } else if (prevVal === SCOPE_ALL && apps.length > 0) {
            nextVal = SCOPE_ALL;
        } else if (prevVal && apps.some((a) => a.id === prevVal)) {
            nextVal = prevVal;
        } else if (ctx.appId && apps.some((a) => a.id === ctx.appId)) {
            nextVal = ctx.appId;
        }

        this.targetSelect.value = nextVal;
        this._syncScopeControls();

        if (nextVal !== prevVal) {
            this._timelineWindowSize = 30;
            this._renderDispatchBanner();
            if (this.isOpen && this._hasFullHistory) {
                this._renderTimeline({ force: true });
            } else {
                this._lastTimelineSig = "";
            }
        }
    }

    _refreshBackgroundTimers() {
        if (this._pollTimer) {
            clearInterval(this._pollTimer);
            this._pollTimer = null;
        }
        if (this._presenceTimer) {
            clearInterval(this._presenceTimer);
            this._presenceTimer = null;
        }

        const shouldPoll = this.isOpen || this.guard.enabled;
        if (shouldPoll) {
            this._pollTimer = setInterval(() => {
                if (document.hidden) return;
                this.syncNow();
            }, 8000);
        }

        if (this.guard.enabled) {
            this._presenceTimer = setInterval(() => {
                if (document.hidden) return;
                this._sendPresenceHeartbeat();
            }, 30000);
        }
    }

    async _sendPresenceHeartbeat() {
        const ctx = typeof this.getActiveContext === "function" ? this.getActiveContext() : { appId: "", view: "workspace" };
        try {
            await fetch("/api/mailbox/presence", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId: this.sessionId,
                    active: !document.hidden,
                    appId: ctx.appId || "",
                    view: this.isOpen ? "collaborator" : (ctx.view || "workspace"),
                    uploading: this.activeUploads > 0
                })
            });
        } catch (_) {}
    }

    async syncNow({ forceFull = false } = {}) {
        try {
            const wantSummary = !this.isOpen && !forceFull;
            const url = wantSummary
                ? `/api/mailbox?summary=1&t=${Date.now()}`
                : `/api/mailbox?t=${Date.now()}`;
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            if (!data || !data.ok) return;
            this._applyMailboxData(data);
        } catch (_) {
            this.syncHint.textContent = "连接重试中...";
        }
    }

    _applyMailboxData(data) {
        const isSummary = Boolean(data.summary);
        if (isSummary) {
            this._summaryPendingUndispatched = Number(data.pendingUndispatchedCount || 0);
            this._summaryReplyTimestamps = Array.isArray(data.replyTimestamps) ? data.replyTimestamps : [];
        } else {
            if (Array.isArray(data.messages)) this.messages = data.messages;
            if (Array.isArray(data.replies)) this.replies = data.replies;
            this._hasFullHistory = true;
            this._summaryPendingUndispatched = -1;
        }
        if (data.projectOverrides && typeof data.projectOverrides === "object" && typeof this.onProjectOverridesSynced === "function") {
            this.onProjectOverridesSynced(data.projectOverrides);
        }
        if (data.guard) {
            const prevGuard = this.guard.enabled;
            this.guard = data.guard;
            this._renderGuardPill();
            if (prevGuard !== this.guard.enabled) {
                this._refreshBackgroundTimers();
            }
        }
        if (typeof data.accessCodeRequired === "boolean") {
            this.accessCodeRequired = data.accessCodeRequired;
            this._renderPasscodeButton();
        }
        this.syncHint.textContent = this.guard.enabled ? "在线协作已开启" : "云端已同步";
        this._renderDispatchBanner();
        if (!isSummary && this.isOpen) {
            this._renderTimeline();
        } else if (!isSummary) {
            this._lastTimelineSig = "";
        }
        this._updateUnreadBadge();
    }

    _renderGuardPill() {
        const on = Boolean(this.guard && this.guard.enabled);
        this.guardBtn.setAttribute("aria-pressed", on ? "true" : "false");
        this.guardLabel.textContent = on ? "在线协作中" : "协作休眠";
    }

    async toggleGuard() {
        const desired = !this.guard.enabled;
        const ctx = typeof this.getActiveContext === "function" ? this.getActiveContext() : { appId: "", view: "workspace" };
        try {
            const res = await this._fetchWithAccessRetry("/api/mailbox/guard", (code) => ({
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: JSON.stringify({
                    enabled: desired,
                    updatedBy: "web",
                    sessionId: this.sessionId,
                    appId: ctx.appId || "",
                    view: ctx.view || "workspace"
                })
            }));
            const data = await res.json();
            if (data && data.ok && data.guard) {
                this.guard = data.guard;
                this._renderGuardPill();
                this._refreshBackgroundTimers();
            }
        } catch (_) {}
    }

    _buildEffectiveScopeMaps() {
        const apps = typeof this.getApps === "function" ? this.getApps() : [];
        const titleToId = new Map();
        for (const a of apps) {
            if (a.title) titleToId.set(String(a.title).trim(), a.id);
        }
        const msgAppMap = new Map();
        for (const m of this.messages) {
            let aid = String(m.appId || "").trim();
            if (!aid && m.appTitle) {
                aid = titleToId.get(String(m.appTitle).trim()) || "";
            }
            msgAppMap.set(m.id, aid);
        }
        for (const r of this.replies) {
            const rAppId = String(r.appId || "").trim();
            if (!rAppId || !r.replyToId) continue;
            const ids = String(r.replyToId).split(",").map((s) => s.trim()).filter(Boolean);
            for (const mid of ids) {
                if (!msgAppMap.get(mid)) {
                    msgAppMap.set(mid, rAppId);
                }
            }
        }
        const replyAppMap = new Map();
        for (const r of this.replies) {
            let aid = String(r.appId || "").trim();
            if (!aid && r.replyToId) {
                const ids = String(r.replyToId).split(",").map((s) => s.trim()).filter(Boolean);
                for (const mid of ids) {
                    const inferred = msgAppMap.get(mid);
                    if (inferred) {
                        aid = inferred;
                        break;
                    }
                }
            }
            replyAppMap.set(r.id, aid);
        }
        return { msgAppMap, replyAppMap };
    }

    _getFilteredMessagesAndReplies() {
        const scope = this.getSelectedScope();
        if (scope === SCOPE_ALL) {
            return { scope, messages: this.messages, replies: this.replies };
        }
        const { msgAppMap, replyAppMap } = this._buildEffectiveScopeMaps();
        const messages = this.messages.filter((m) => (msgAppMap.get(m.id) || "") === scope);
        const replies = this.replies.filter((r) => (replyAppMap.get(r.id) || "") === scope);
        return { scope, messages, replies };
    }

    async renameProject(appId, title) {
        try {
            const res = await this._fetchWithAccessRetry("/api/mailbox/projects/rename", (code) => ({
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: JSON.stringify({ appId, title })
            }));
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data?.ok) {
                return { ok: false, error: data?.error || "rename_failed", message: "项目名称保存失败，请重试" };
            }
            this._applyMailboxData(data);
            this._renderTimeline({ force: true });
            return { ok: true, appId: data.appId || appId, title: data.title || title };
        } catch (err) {
            if (err?.message === "passcode_cancelled") {
                return { ok: false, error: "passcode_cancelled" };
            }
            return { ok: false, error: "network_error", message: "网络连接异常，请稍后重试" };
        }
    }

    _renderDispatchBanner() {
        const pid = this.getSelectedProjectId();
        let count = 0;
        if (this._summaryPendingUndispatched >= 0 && !this._hasFullHistory) {
            count = this._summaryPendingUndispatched;
        } else {
            const scoped = this._getFilteredMessagesAndReplies().messages;
            count = scoped.filter((m) => (!m.status || m.status === "pending") && !m.dispatched).length;
        }
        if (count === 0) {
            this.dispatchBanner.classList.add("is-hidden");
            return;
        }
        const prefix = pid ? "当前选定项目已暂存" : "已暂存";
        this.dispatchText.textContent = `${prefix} ${count} 条需求，可继续补充图文视频，确认后点右侧立即执行`;
        this.dispatchBanner.classList.remove("is-hidden");
    }

    _markRepliesSeen() {
        const latestFromReplies = this.replies.reduce((mx, r) => Math.max(mx, Number(r.createdAt) || 0), 0);
        const latestFromSummary = (this._summaryReplyTimestamps || []).reduce((mx, ts) => Math.max(mx, Number(ts) || 0), 0);
        const latest = Math.max(latestFromReplies, latestFromSummary);
        if (latest > 0) {
            try {
                localStorage.setItem(STORAGE_SEEN_REPLY_KEY, String(latest));
            } catch (_) {}
        }
        this.unreadBadge.classList.add("is-hidden");
    }

    _updateUnreadBadge() {
        if (this.isOpen) {
            this._markRepliesSeen();
            return;
        }
        let seenAt = 0;
        try {
            seenAt = Number(localStorage.getItem(STORAGE_SEEN_REPLY_KEY) || 0);
        } catch (_) {}
        const unread = this._hasFullHistory
            ? this.replies.filter((r) => (Number(r.createdAt) || 0) > seenAt).length
            : (this._summaryReplyTimestamps || []).filter((ts) => (Number(ts) || 0) > seenAt).length;
        if (unread > 0) {
            this.unreadBadge.textContent = String(unread);
            this.unreadBadge.classList.remove("is-hidden");
        } else {
            this.unreadBadge.classList.add("is-hidden");
        }
    }

    async enqueueFiles(files) {
        if (!files || files.length === 0) return;
        if (this.accessCodeRequired && (!this.accessCodeVerified || !this._getStoredCode())) {
            try {
                await this.promptPasscodeDialog();
            } catch (_) {
                return;
            }
        }

        for (const file of files) {
            const localId = `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            const item = {
                localId,
                file,
                name: file.name || "upload",
                size: file.size || 0,
                mime: file.type || "application/octet-stream",
                status: "queued",
                progress: 0,
                retryHint: "",
                previewUrl: "",
                localMeta: null,
                _mpState: null,
                _cancelled: false,
                media: null,
                error: ""
            };
            this.stagedItems.push(item);
        }
        this._renderStagingTray();
        this._pumpUploadQueue();
    }

    _hasQueuedOrActiveUploads() {
        return this.activeUploads > 0 || this.stagedItems.some((x) => x.status === "queued" || x.status === "uploading");
    }

    _pumpUploadQueue() {
        const activeLarge = this.stagedItems.some((x) => x.status === "uploading" && x.size > DIRECT_UPLOAD_THRESHOLD);
        if (activeLarge) return;

        while (this.activeUploads < 2) {
            const next = this.stagedItems.find((x) => x.status === "queued" && !x._cancelled);
            if (!next) break;
            if (next.size > DIRECT_UPLOAD_THRESHOLD && this.activeUploads > 0) {
                // Wait for small in-flight uploads to finish so large video gets dedicated uplink bandwidth
                break;
            }
            next.status = "uploading";
            next.error = "";
            next.retryHint = "";
            this._renderStagingTray();
            this._uploadSingleStagedItem(next);
            if (next.size > DIRECT_UPLOAD_THRESHOLD) break;
        }
        this._updateSendBtnState();
    }

    resumeStagedItem(item) {
        if (!item || item.status === "uploading" || item.status === "queued" || item.status === "done") return;
        item._cancelled = false;
        item.status = "queued";
        item.error = "";
        item.retryHint = item._mpState ? "正在从断点处继续续传..." : "";
        this._renderStagingTray();
        this._pumpUploadQueue();
    }

    _abortMultipartSilently(mpState) {
        if (!mpState || !mpState.key || !mpState.uploadId) return;
        fetch("/api/mailbox/media/multipart?action=abort", {
            method: "POST",
            headers: this._buildHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ key: mpState.key, uploadId: mpState.uploadId })
        }).catch(() => {});
    }

    async _uploadSingleStagedItem(item) {
        this.activeUploads += 1;
        this._updateSendBtnState();
        this._sendPresenceHeartbeat();

        try {
            if (!item.localMeta) {
                item.localMeta = await inspectLocalMediaFile(item.file);
                item.previewUrl = item.localMeta.previewUrl || "";
                this._renderStagingTray();
            }
            if (item._cancelled) throw new Error("upload_aborted");

            const file = item.file;
            if (file.size > DIRECT_UPLOAD_THRESHOLD) {
                item.media = await this._uploadFileMultipart(item, item.localMeta);
            } else {
                item.media = await this._uploadFileDirect(item, item.localMeta);
            }
            item._mpState = null;
            item.retryHint = "";
            item.status = "done";
            item.progress = 100;
        } catch (err) {
            if (!item._cancelled) {
                item.status = "error";
                const msg = String(err?.message || "");
                if (msg === "passcode_cancelled") {
                    item.error = "未输入访问口令，点右侧可继续上传";
                } else if (item._mpState && item.progress > 0) {
                    item.error = `网络中断（已传 ${item.progress}%），点击右侧「继续续传」无需重传`;
                } else {
                    item.error = "网络波动上传中断，点击右侧「重试」继续";
                }
            }
        } finally {
            this.activeUploads = Math.max(0, this.activeUploads - 1);
            this._renderStagingTray();
            this._pumpUploadQueue();
            this._updateSendBtnState();
            this._sendPresenceHeartbeat();
        }
    }

    async _uploadFileDirect(item, localMeta) {
        const doAttempt = async (code) => {
            return xhrUploadBinary({
                url: "/api/mailbox/media",
                method: "POST",
                timeoutMs: 120_000,
                headers: {
                    "Content-Type": item.file.type || "application/octet-stream",
                    "X-File-Name": encodeURIComponent(item.name),
                    "X-Media-Width": localMeta.width || 0,
                    "X-Media-Height": localMeta.height || 0,
                    "X-Media-Duration": localMeta.duration || 0,
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: item.file,
                onProgress: (loaded, total) => {
                    item.progress = Math.min(99, Math.round((loaded / Math.max(1, total)) * 100));
                    this._updateStageItemProgressDom(item);
                }
            });
        };

        let lastErr = null;
        for (let attempt = 0; attempt < 3; attempt++) {
            if (item._cancelled) throw new Error("upload_aborted");
            if (attempt > 0) {
                item.retryHint = `网络波动，自动重试 (${attempt}/2)...`;
                this._updateStageItemProgressDom(item);
                await sleepMs(CHUNK_RETRY_DELAYS_MS[attempt - 1] || 2000);
            }
            try {
                let res = await doAttempt(this._getStoredCode());
                if (res.status === 401 && res.data?.accessCodeRequired) {
                    this.accessCodeRequired = true;
                    this.accessCodeVerified = false;
                    this._setStoredCode("");
                    this._renderPasscodeButton();
                    const code = await this.promptPasscodeDialog({ forceOpen: true });
                    res = await doAttempt(code);
                }
                if (res.status >= 500 || res.status === 429 || res.status === 408) {
                    lastErr = new Error(res.data?.error || `http_${res.status}`);
                    continue;
                }
                if (res.status >= 400 || !res.data?.ok || !res.data?.media) {
                    throw new Error(res.data?.error || "direct_upload_failed");
                }
                item.retryHint = "";
                return res.data.media;
            } catch (err) {
                if (err?.message === "passcode_cancelled" || err?.message === "upload_aborted") throw err;
                lastErr = err;
            }
        }
        throw lastErr || new Error("direct_upload_failed");
    }

    async _uploadFileMultipart(item, localMeta) {
        if (!item._mpState) {
            const initResp = await this._fetchWithAccessRetry("/api/mailbox/media/multipart?action=create", (code) => ({
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: JSON.stringify({
                    fileName: item.name,
                    mime: item.file.type || "application/octet-stream",
                    size: item.file.size,
                    width: localMeta.width || 0,
                    height: localMeta.height || 0,
                    duration: localMeta.duration || 0
                })
            }));
            const initData = await initResp.json();
            if (!initResp.ok || !initData?.ok) {
                throw new Error(initData?.error || "multipart_init_failed");
            }
            item._mpState = {
                mediaId: initData.mediaId,
                key: initData.key,
                uploadId: initData.uploadId,
                chunkSize: Number(initData.chunkSize) || (5 * 1024 * 1024 + 512 * 1024),
                uploadedParts: new Map()
            };
        }

        const mpState = item._mpState;
        const { mediaId, key, uploadId, chunkSize } = mpState;
        const totalSize = item.file.size;
        const totalParts = Math.max(1, Math.ceil(totalSize / chunkSize));
        let partNumber = 1;

        for (let offset = 0; offset < totalSize; offset += chunkSize, partNumber += 1) {
            if (item._cancelled) throw new Error("upload_aborted");
            const end = Math.min(totalSize, offset + chunkSize);

            if (mpState.uploadedParts.has(partNumber)) {
                item.progress = Math.min(99, Math.round((end / Math.max(1, totalSize)) * 100));
                this._updateStageItemProgressDom(item);
                continue;
            }

            const slice = item.file.slice(offset, end);
            const partUrl = `/api/mailbox/media/multipart?action=upload-part&key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}&partNumber=${partNumber}`;

            let partUploaded = null;
            let lastPartErr = null;
            for (let attempt = 0; attempt <= CHUNK_RETRY_DELAYS_MS.length; attempt++) {
                if (item._cancelled) throw new Error("upload_aborted");
                if (attempt > 0) {
                    item.retryHint = `网络波动，自动续传分片 ${partNumber}/${totalParts}（重试 ${attempt}/${CHUNK_RETRY_DELAYS_MS.length}）`;
                    this._updateStageItemProgressDom(item);
                    await sleepMs(CHUNK_RETRY_DELAYS_MS[attempt - 1]);
                } else if (item.retryHint) {
                    item.retryHint = "";
                    this._updateStageItemProgressDom(item);
                }

                try {
                    let partRes = await xhrUploadBinary({
                        url: partUrl,
                        method: "PUT",
                        timeoutMs: 120_000,
                        headers: {
                            "Content-Type": "application/octet-stream",
                            ...this._buildHeaders()
                        },
                        body: slice,
                        onProgress: (loaded) => {
                            const overall = offset + loaded;
                            item.progress = Math.min(99, Math.round((overall / Math.max(1, totalSize)) * 100));
                            this._updateStageItemProgressDom(item);
                        }
                    });

                    if (partRes.status === 401 && partRes.data?.accessCodeRequired) {
                        this.accessCodeRequired = true;
                        this.accessCodeVerified = false;
                        this._setStoredCode("");
                        this._renderPasscodeButton();
                        const freshCode = await this.promptPasscodeDialog({ forceOpen: true });
                        partRes = await xhrUploadBinary({
                            url: partUrl,
                            method: "PUT",
                            timeoutMs: 120_000,
                            headers: {
                                "Content-Type": "application/octet-stream",
                                "X-Access-Code": freshCode
                            },
                            body: slice
                        });
                    }

                    if (partRes.status >= 200 && partRes.status < 300 && partRes.data?.ok && partRes.data?.part) {
                        partUploaded = partRes.data.part;
                        break;
                    }
                    // If server reports invalid/expired upload session, clear state so manual retry creates a fresh session
                    if (partRes.status === 400 || partRes.status === 404) {
                        item._mpState = null;
                        throw new Error(partRes.data?.error || `part_${partNumber}_invalid`);
                    }
                    lastPartErr = new Error(partRes.data?.error || `part_${partNumber}_http_${partRes.status}`);
                } catch (err) {
                    if (err?.message === "passcode_cancelled" || err?.message === "upload_aborted" || !item._mpState) {
                        throw err;
                    }
                    lastPartErr = err;
                }
            }

            if (!partUploaded) {
                throw lastPartErr || new Error(`part_${partNumber}_failed`);
            }

            mpState.uploadedParts.set(partNumber, partUploaded);
            item.retryHint = "";
            item.progress = Math.min(99, Math.round((end / Math.max(1, totalSize)) * 100));
            this._updateStageItemProgressDom(item);
        }

        const orderedParts = Array.from(mpState.uploadedParts.entries())
            .sort((a, b) => a[0] - b[0])
            .map((x) => x[1]);

        let lastCompErr = null;
        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                item.retryHint = `正在完成云端视频合并（重试 ${attempt}/2）...`;
                this._updateStageItemProgressDom(item);
                await sleepMs(1800 * attempt);
            }
            try {
                const compResp = await this._fetchWithAccessRetry("/api/mailbox/media/multipart?action=complete", (code) => ({
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(code ? { "X-Access-Code": code } : {})
                    },
                    body: JSON.stringify({
                        mediaId,
                        key,
                        uploadId,
                        parts: orderedParts,
                        fileName: item.name,
                        mime: item.file.type || "application/octet-stream",
                        size: totalSize,
                        width: localMeta.width || 0,
                        height: localMeta.height || 0,
                        duration: localMeta.duration || 0
                    })
                }));
                const compData = await compResp.json();
                if (compResp.ok && compData?.ok && compData?.media) {
                    return compData.media;
                }
                if (compResp.status === 400 || compResp.status === 404) {
                    item._mpState = null;
                    throw new Error(compData?.error || "multipart_complete_invalid");
                }
                lastCompErr = new Error(compData?.error || "multipart_complete_failed");
            } catch (err) {
                if (err?.message === "passcode_cancelled" || !item._mpState) throw err;
                lastCompErr = err;
            }
        }
        throw lastCompErr || new Error("multipart_complete_failed");
    }

    _updateStageItemProgressDom(item) {
        const row = this.stagingTray.querySelector(`[data-local-id="${item.localId}"]`);
        if (!row) return;
        const fill = row.querySelector(".progress-fill");
        const sub = row.querySelector(".stage-sub");
        if (fill) fill.style.width = `${item.progress}%`;
        if (sub) {
            sub.textContent = item.retryHint
                ? `${item.retryHint} (${item.progress}%)`
                : `上传中 ${item.progress}% · ${formatBytes(item.size)}`;
        }
    }

    _renderStagingTray() {
        if (this.stagedItems.length === 0) {
            this.stagingTray.classList.add("is-hidden");
            this.stagingTray.innerHTML = "";
            return;
        }
        this.stagingTray.classList.remove("is-hidden");
        this.stagingTray.innerHTML = "";

        for (const item of this.stagedItems) {
            const row = document.createElement("div");
            row.className = "stage-item";
            row.dataset.localId = item.localId;

            if (item.previewUrl) {
                const img = document.createElement("img");
                img.className = "stage-thumb";
                img.src = item.previewUrl;
                img.alt = item.name;
                row.appendChild(img);
            } else {
                const badge = document.createElement("div");
                badge.className = "stage-thumb";
                badge.textContent = item.mime.startsWith("video/") ? "VIDEO" : "FILE";
                row.appendChild(badge);
            }

            const info = document.createElement("div");
            info.className = "stage-info";

            const nameEl = document.createElement("div");
            nameEl.className = "stage-name";
            nameEl.textContent = item.name;
            info.appendChild(nameEl);

            const subEl = document.createElement("div");
            subEl.className = "stage-sub" + (item.status === "error" ? " is-error" : "");
            if (item.status === "queued") {
                subEl.textContent = `排队等待上传 · ${formatBytes(item.size)}`;
            } else if (item.status === "uploading") {
                subEl.textContent = item.retryHint
                    ? `${item.retryHint} (${item.progress}%)`
                    : `上传中 ${item.progress}% · ${formatBytes(item.size)}`;
            } else if (item.status === "done") {
                const dur = item.media?.duration ? ` · ${formatDuration(item.media.duration)}` : "";
                subEl.textContent = `已就绪 · ${formatBytes(item.size)}${dur}`;
            } else {
                subEl.textContent = item.error || "上传失败";
            }
            info.appendChild(subEl);

            if (item.status === "uploading" || item.status === "queued" || (item.status === "error" && item.progress > 0)) {
                const track = document.createElement("div");
                track.className = "progress-track";
                const fill = document.createElement("div");
                fill.className = "progress-fill";
                fill.style.width = `${item.progress}%`;
                track.appendChild(fill);
                info.appendChild(track);
            }

            row.appendChild(info);

            if (item.status === "error") {
                const retryBtn = document.createElement("button");
                retryBtn.type = "button";
                retryBtn.className = "stage-retry-btn";
                retryBtn.textContent = item._mpState && item.progress > 0 ? "↻ 继续续传" : "↻ 重试";
                retryBtn.addEventListener("click", () => this.resumeStagedItem(item));
                row.appendChild(retryBtn);
            }

            const rmBtn = document.createElement("button");
            rmBtn.type = "button";
            rmBtn.className = "stage-remove-btn";
            rmBtn.title = "移除此附件";
            rmBtn.textContent = "✕";
            rmBtn.addEventListener("click", () => {
                item._cancelled = true;
                if (item._mpState) {
                    this._abortMultipartSilently(item._mpState);
                    item._mpState = null;
                }
                if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
                this.stagedItems = this.stagedItems.filter((x) => x.localId !== item.localId);
                this._renderStagingTray();
                this._pumpUploadQueue();
                this._updateSendBtnState();
            });
            row.appendChild(rmBtn);

            this.stagingTray.appendChild(row);
        }
    }

    _updateSendBtnState() {
        const busy = this._hasQueuedOrActiveUploads();
        this.sendBtn.disabled = busy;
        this.sendBtn.textContent = busy ? "附件上传中..." : "发送";
    }

    async handleSend() {
        if (this._hasQueuedOrActiveUploads()) return;
        const text = (this.chatInput.value || "").trim();
        const readyAttachments = this.stagedItems
            .filter((x) => x.status === "done" && x.media)
            .map((x) => x.media);

        if (!text && readyAttachments.length === 0) {
            this.chatInput.focus();
            return;
        }

        const apps = typeof this.getApps === "function" ? this.getApps() : [];
        const selectedAppId = this.getSelectedProjectId();
        const selectedApp = apps.find((a) => a.id === selectedAppId);
        const ctx = typeof this.getActiveContext === "function" ? this.getActiveContext() : { view: "workspace" };

        this.sendBtn.disabled = true;
        this.sendBtn.textContent = "发送中...";

        try {
            const res = await this._fetchWithAccessRetry("/api/mailbox/message", (code) => ({
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: JSON.stringify({
                    text,
                    attachments: readyAttachments,
                    appId: selectedAppId,
                    appTitle: selectedApp ? (selectedApp.title || selectedAppId) : "",
                    viewMode: ctx.view || "workspace",
                    sessionId: this.sessionId
                })
            }));
            const data = await res.json();
            if (!res.ok || !data?.ok) {
                return;
            }
            if (this.getSelectedScope() === SCOPE_ALL) {
                this.targetSelect.value = "";
                this._syncScopeControls();
            }
            this.chatInput.value = "";
            for (const item of this.stagedItems) {
                if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
            }
            this.stagedItems = [];
            this._renderStagingTray();
            this._applyMailboxData(data);
        } catch (_) {
            // Cancelled or network failure; preserve input and staged attachments
        } finally {
            this._updateSendBtnState();
        }
    }

    async handleDispatch() {
        this.dispatchBtn.disabled = true;
        this.dispatchBtn.textContent = "提交中...";
        const scopedAppId = this.getSelectedProjectId();
        try {
            const res = await this._fetchWithAccessRetry("/api/mailbox/dispatch", (code) => ({
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(code ? { "X-Access-Code": code } : {})
                },
                body: JSON.stringify({
                    sessionId: this.sessionId,
                    appId: scopedAppId
                })
            }));
            const data = await res.json();
            if (res.ok && data?.ok) {
                this._applyMailboxData(data);
            }
        } catch (_) {
        } finally {
            this.dispatchBtn.disabled = false;
            this.dispatchBtn.textContent = "提交执行";
        }
    }

    async toggleVoiceRecording() {
        if (this._isRecording && this._mediaRecorder) {
            this._mediaRecorder.stop();
            return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert("当前浏览器环境不支持麦克风录音");
            return;
        }
        if (this.accessCodeRequired && (!this.accessCodeVerified || !this._getStoredCode())) {
            try {
                await this.promptPasscodeDialog();
            } catch (_) {
                return;
            }
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this._recordChunks = [];
            const recorder = new MediaRecorder(stream);
            this._mediaRecorder = recorder;
            this._isRecording = true;
            this.voiceBtn.classList.add("is-recording");
            this.voiceBtnLabel.textContent = "完成录音";

            recorder.ondataavailable = (ev) => {
                if (ev.data && ev.data.size > 0) this._recordChunks.push(ev.data);
            };
            recorder.onstop = async () => {
                stream.getTracks().forEach((t) => t.stop());
                this._isRecording = false;
                this.voiceBtn.classList.remove("is-recording");
                this.voiceBtnLabel.textContent = "转写中...";
                this.voiceBtn.disabled = true;

                try {
                    const blob = new Blob(this._recordChunks, { type: recorder.mimeType || "audio/webm" });
                    const res = await this._fetchWithAccessRetry("/api/mailbox/transcribe", (code) => ({
                        method: "POST",
                        headers: {
                            "Content-Type": blob.type || "audio/webm",
                            ...(code ? { "X-Access-Code": code } : {})
                        },
                        body: blob
                    }));
                    const data = await res.json();
                    if (res.ok && data?.ok && data.text) {
                        const cur = this.chatInput.value;
                        this.chatInput.value = cur ? `${cur.trim()} ${data.text}` : data.text;
                        this.chatInput.focus();
                    }
                } catch (_) {
                } finally {
                    this.voiceBtn.disabled = false;
                    this.voiceBtnLabel.textContent = "语音输入";
                }
            };
            recorder.start();
        } catch (_) {
            this._isRecording = false;
            this.voiceBtn.classList.remove("is-recording");
            this.voiceBtnLabel.textContent = "语音输入";
        }
    }

    _renderTimeline({ force = false, preserveScroll = false } = {}) {
        const { scope, messages: scopedMessages, replies: scopedReplies } = this._getFilteredMessagesAndReplies();
        const apps = typeof this.getApps === "function" ? this.getApps() : [];
        const selectedApp = (scope && scope !== SCOPE_ALL) ? apps.find((a) => a.id === scope) : null;

        const lastM = scopedMessages[scopedMessages.length - 1];
        const lastR = scopedReplies[scopedReplies.length - 1];
        const recentStateSig = scopedMessages
            .slice(-16)
            .map((m) => `${m.id}:${m.status || "p"}:${m.dispatched ? 1 : 0}:${(m.aiAckText || "").length}:${m.appTitle || ""}`)
            .join("|");
        const sig = `${scope}:${selectedApp?.title || ""}::${scopedMessages.length}:${lastM?.id || ""}:${recentStateSig}::${scopedReplies.length}:${lastR?.id || ""}:${this._timelineWindowSize}`;
        if (!force && sig === this._lastTimelineSig) {
            return;
        }
        this._lastTimelineSig = sig;

        const prevScrollHeight = this.timeline.scrollHeight;
        const prevScrollTop = this.timeline.scrollTop;

        const events = [];
        for (const m of scopedMessages) {
            events.push({ kind: "message", ts: Number(m.createdAt) || 0, item: m });
        }
        for (const r of scopedReplies) {
            events.push({ kind: "reply", ts: Number(r.createdAt) || 0, item: r });
        }
        events.sort((a, b) => a.ts - b.ts);

        this.timeline.innerHTML = "";

        if (events.length === 0) {
            const empty = document.createElement("div");
            empty.className = "chat-empty-hint";
            const strong = document.createElement("strong");
            const p = document.createElement("div");
            if (selectedApp) {
                strong.textContent = `当前仅显示「${selectedApp.title || selectedApp.id}」的提示记录`;
                p.textContent = "该项目暂无历史提示或修改记录。直接在下方输入说明、粘贴截图或上传视频，即可针对此项目发起修改。";
            } else if (scope === "") {
                strong.textContent = "新建项目专属空白对话";
                p.textContent = apps.length > 0
                    ? "当前为新建项目的独立对话（不混入其他项目的历史提示）。如需查看或修改某个已有项目，请在上方「当前项目」下拉框中选择它。"
                    : "支持文字描述、粘贴截图、上传参考图片与操作录屏视频。你可以分多条补充细节，说完整后点击「提交执行」。";
            } else {
                strong.textContent = "暂无任何协作记录";
                p.textContent = "支持文字描述、粘贴截图、上传参考图片与操作录屏视频。";
            }
            empty.append(strong, p);
            this.timeline.appendChild(empty);
            return;
        }

        const winSize = Math.max(20, this._timelineWindowSize || 30);
        const startIdx = Math.max(0, events.length - winSize);
        const hiddenCount = startIdx;
        const frag = document.createDocumentFragment();

        if (hiddenCount > 0) {
            const moreBtn = document.createElement("button");
            moreBtn.type = "button";
            moreBtn.className = "ghost-btn btn-sm";
            moreBtn.style.cssText = "display:block;margin:4px auto 10px;font-size:12px;opacity:0.85;";
            moreBtn.textContent = selectedApp
                ? `查看本项目更早的 ${hiddenCount} 条协作记录`
                : `查看更早的 ${hiddenCount} 条协作记录`;
            moreBtn.addEventListener("click", () => {
                this._timelineWindowSize = (this._timelineWindowSize || 30) + 40;
                this._renderTimeline({ force: true, preserveScroll: true });
            });
            frag.appendChild(moreBtn);
        }

        for (let i = startIdx; i < events.length; i++) {
            const ev = events[i];
            if (ev.kind === "message") {
                frag.appendChild(this._createMessageDom(ev.item, apps));
            } else {
                frag.appendChild(this._createReplyDom(ev.item));
            }
        }
        this.timeline.appendChild(frag);

        if (preserveScroll) {
            this.timeline.scrollTop = Math.max(0, this.timeline.scrollHeight - prevScrollHeight + prevScrollTop);
        } else {
            this.timeline.scrollTop = this.timeline.scrollHeight;
        }
    }

    _createMessageDom(m, apps = []) {
        const group = document.createElement("div");
        group.className = "msg-group";

        const card = document.createElement("div");
        card.className = "msg-card is-user";

        const meta = document.createElement("div");
        meta.className = "msg-meta";

        const leftSpan = document.createElement("span");
        const liveApp = m.appId ? apps.find((a) => a.id === m.appId) : null;
        const displayTitle = liveApp?.title || m.appTitle || m.appId;
        if (displayTitle) {
            leftSpan.className = "msg-scope-tag";
            leftSpan.textContent = displayTitle;
        } else {
            leftSpan.textContent = m.createdStr || "";
        }

        const statusSpan = document.createElement("span");
        statusSpan.className = "msg-status-tag";
        if (m.status === "fulfilled") {
            statusSpan.classList.add("is-fulfilled");
            statusSpan.textContent = "已交付";
        } else if (m.status === "read") {
            statusSpan.textContent = "已阅";
        } else if (m.dispatched) {
            statusSpan.classList.add("is-dispatched");
            statusSpan.textContent = "已提交执行";
        } else {
            statusSpan.textContent = "待提交";
        }
        meta.append(leftSpan, statusSpan);
        card.appendChild(meta);

        if (m.text) {
            const textEl = document.createElement("div");
            textEl.className = "msg-text";
            textEl.textContent = m.text;
            card.appendChild(textEl);
        }

        if (Array.isArray(m.attachments) && m.attachments.length > 0) {
            card.appendChild(this._createAttachmentsDom(m.attachments));
        }

        group.appendChild(card);

        if (m.aiAckText) {
            const ack = document.createElement("div");
            ack.className = "msg-card is-ack";
            ack.textContent = m.aiAckText;
            group.appendChild(ack);
        }

        return group;
    }

    _createReplyDom(r) {
        const card = document.createElement("div");
        card.className = "msg-card is-reply";

        const meta = document.createElement("div");
        meta.className = "msg-meta";

        const badge = document.createElement("span");
        badge.className = "reply-badge";
        badge.textContent = r.badgeTitle || "已交付上线";

        const timeEl = document.createElement("span");
        timeEl.textContent = r.createdStr || "";

        meta.append(badge, timeEl);
        card.appendChild(meta);

        const textEl = document.createElement("div");
        textEl.className = "msg-text";
        textEl.textContent = r.text || "";
        card.appendChild(textEl);

        if (Array.isArray(r.attachments) && r.attachments.length > 0) {
            card.appendChild(this._createAttachmentsDom(r.attachments));
        }

        if (r.appId && typeof this.onOpenApp === "function") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn-primary btn-sm reply-open-btn";
            btn.textContent = "打开该项目 →";
            btn.addEventListener("click", () => this.onOpenApp(r.appId));
            card.appendChild(btn);
        }

        return card;
    }

    _createAttachmentsDom(attachments) {
        const wrap = document.createElement("div");
        wrap.className = "msg-attachments";

        const images = attachments.filter((a) => a.kind === "image" && a.mime !== "image/svg+xml");
        const others = attachments.filter((a) => !(a.kind === "image" && a.mime !== "image/svg+xml"));

        if (images.length > 0) {
            const grid = document.createElement("div");
            grid.className = "att-image-grid";
            for (const imgAtt of images) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "att-img-btn";
                btn.title = `${imgAtt.name} (${formatBytes(imgAtt.size)})`;
                const img = document.createElement("img");
                img.src = imgAtt.url;
                img.alt = imgAtt.name;
                img.loading = "lazy";
                btn.appendChild(img);
                btn.addEventListener("click", () => this.openLightbox(imgAtt));
                grid.appendChild(btn);
            }
            wrap.appendChild(grid);
        }

        for (const att of others) {
            if (att.kind === "video") {
                const box = document.createElement("div");
                box.className = "att-video-box";
                const video = document.createElement("video");
                video.src = att.url;
                video.controls = true;
                video.playsInline = true;
                video.preload = "none";
                box.appendChild(video);

                const cap = document.createElement("div");
                cap.className = "att-video-caption";
                const nameSpan = document.createElement("span");
                nameSpan.textContent = att.name;
                const infoParts = [formatBytes(att.size)];
                if (att.duration) infoParts.push(formatDuration(att.duration));
                const sizeSpan = document.createElement("span");
                sizeSpan.textContent = infoParts.join(" · ");
                cap.append(nameSpan, sizeSpan);
                box.appendChild(cap);
                wrap.appendChild(box);
            } else if (att.kind === "audio") {
                const audio = document.createElement("audio");
                audio.src = att.url;
                audio.controls = true;
                audio.style.width = "100%";
                wrap.appendChild(audio);
            } else {
                const link = document.createElement("a");
                link.className = "att-file-pill";
                link.href = att.url;
                link.target = "_blank";
                link.rel = "noopener";
                link.download = att.name;
                const n = document.createElement("span");
                n.textContent = att.name;
                const s = document.createElement("span");
                s.textContent = formatBytes(att.size);
                link.append(n, s);
                wrap.appendChild(link);
            }
        }

        return wrap;
    }

    openLightbox(att) {
        this.lightboxTitle.textContent = `${att.name} (${formatBytes(att.size)})`;
        this.lightboxDownload.href = att.url;
        this.lightboxDownload.download = att.name;
        this.lightboxBody.innerHTML = "";
        if (att.kind === "video") {
            const v = document.createElement("video");
            v.src = att.url;
            v.controls = true;
            v.autoplay = true;
            v.playsInline = true;
            this.lightboxBody.appendChild(v);
        } else {
            const img = document.createElement("img");
            img.src = att.url;
            img.alt = att.name;
            this.lightboxBody.appendChild(img);
        }
        this.lightbox.classList.remove("is-hidden");
    }

    closeLightbox() {
        this.lightbox.classList.add("is-hidden");
        this.lightboxBody.innerHTML = "";
    }
}
