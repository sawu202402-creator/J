#!/usr/bin/env node
/**
 * scripts/dev_server.mjs - J Studio 本地零依赖全功能模拟服务器
 *
 * 用途：
 * 1. 本地快速预览静态资源与子项目 (/apps/*)；
 * 2. 完整模拟 worker.js 的信箱、对话框口令校验、图片直传、大视频分片上传与 HTTP 206 Range 流式播放接口，
 *    供本地调试与 scripts/self_check.py 端到端自动化验收使用。
 * （如需连接真实 Cloudflare R2 / Workers AI，可运行 npx wrangler dev --ip 0.0.0.0 --port 8787）
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".jsonc": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".pdf": "application/pdf"
};

const memMessages = [];
const memReplies = [];
const memPresence = new Map();
const memMedia = new Map(); // key -> { meta, buffer }
const memMultipart = new Map(); // uploadId -> { key, parts: Map<partNumber, Buffer> }
const memProjectOverrides = {}; // appId -> { title, updatedAt }
let memGuard = { enabled: false, updatedAt: 0, updatedBy: "default" };
let memAccessCode = process.env.STUDIO_ACCESS_CODE || "";
let memDispatchRequestedAt = 0;

function readBody(req) {
    return new Promise((resolve) => {
        const chunks = [];
        req.on("data", (c) => chunks.push(c));
        req.on("end", () => resolve(Buffer.concat(chunks)));
    });
}

function sendJson(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token, X-Access-Code, X-File-Name, X-Media-Width, X-Media-Height, X-Media-Duration, Range"
    });
    res.end(JSON.stringify(data));
}

function checkInteractiveAuth(req, reqUrl, body = null) {
    if (!memAccessCode) return { allowed: true, accessCodeRequired: false };
    const adminToken = process.env.STUDIO_ADMIN_TOKEN || "";
    const providedAdmin = (req.headers["x-admin-token"] || "").toString().trim();
    if (adminToken && providedAdmin === adminToken) {
        return { allowed: true, accessCodeRequired: true };
    }
    const candidate = (
        req.headers["x-access-code"] ||
        (body && body.accessCode) ||
        reqUrl.searchParams.get("code") ||
        ""
    ).toString().trim();
    if (!candidate) return { allowed: false, status: 401, error: "access_code_required", accessCodeRequired: true };
    if (candidate !== memAccessCode) return { allowed: false, status: 401, error: "invalid_access_code", accessCodeRequired: true };
    return { allowed: true, accessCodeRequired: true };
}

function getPresenceSummary() {
    const now = Date.now();
    let activeCount = 0;
    let isUploading = false;
    let lastSeenAt = 0;
    let activeAppId = "";
    let viewName = "workspace";
    for (const [sid, rec] of memPresence.entries()) {
        if (now - rec.lastSeen > 300_000) {
            memPresence.delete(sid);
            continue;
        }
        if (rec.state === "active" && now - rec.lastSeen <= 120_000) {
            activeCount += 1;
            if (rec.uploading) isUploading = true;
            if (rec.lastSeen >= lastSeenAt) {
                lastSeenAt = rec.lastSeen;
                activeAppId = rec.appId || "";
                viewName = rec.viewName || "workspace";
            }
        }
    }
    return { isOnline: activeCount > 0, activeCount, isUploading, lastSeenAt, activeAppId, viewName, serverTime: now };
}

function makeMediaKey(fileName) {
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const mediaId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const ext = (String(fileName).split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    return { mediaId, key: `${ymd}/${mediaId}.${ext}` };
}

function inferKind(mime) {
    const m = String(mime || "").toLowerCase();
    if (m.startsWith("image/")) return "image";
    if (m.startsWith("video/")) return "video";
    if (m.startsWith("audio/")) return "audio";
    return "file";
}

const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname.startsWith("/api/") && req.method === "OPTIONS") {
        res.writeHead(204, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token, X-Access-Code, X-File-Name, X-Media-Width, X-Media-Height, X-Media-Duration, Range"
        });
        res.end();
        return;
    }

    if (pathname === "/api/health") {
        return sendJson(res, 200, {
            ok: true,
            service: "j-studio",
            mode: "local_dev_server",
            hasMailbox: true,
            hasR2: true,
            hasAi: false,
            timestamp: Date.now()
        });
    }

    if (pathname.startsWith("/api/media/") && (req.method === "GET" || req.method === "HEAD")) {
        const key = pathname.slice("/api/media/".length);
        const entry = memMedia.get(key);
        if (!entry) {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }
        const { meta, buffer } = entry;
        const total = buffer.length;
        const rangeHeader = req.headers.range;
        if (req.method === "HEAD") {
            res.writeHead(200, {
                "Content-Type": meta.mime,
                "Content-Length": total,
                "Accept-Ranges": "bytes"
            });
            res.end();
            return;
        }
        if (rangeHeader && /^bytes=/i.test(rangeHeader)) {
            const [sStr, eStr] = rangeHeader.replace(/^bytes=/i, "").split("-");
            let start = sStr ? Number(sStr) : 0;
            let end = eStr ? Math.min(Number(eStr), total - 1) : total - 1;
            if (!sStr && eStr) {
                const suffix = Number(eStr);
                start = Math.max(0, total - suffix);
                end = total - 1;
            }
            if (start >= total || start > end) {
                res.writeHead(416, { "Content-Range": `bytes */${total}` });
                res.end();
                return;
            }
            const slice = buffer.subarray(start, end + 1);
            res.writeHead(206, {
                "Content-Type": meta.mime,
                "Content-Range": `bytes ${start}-${end}/${total}`,
                "Content-Length": slice.length,
                "Accept-Ranges": "bytes",
                "Cache-Control": "public, max-age=31536000, immutable"
            });
            res.end(slice);
            return;
        }
        res.writeHead(200, {
            "Content-Type": meta.mime,
            "Content-Length": total,
            "Accept-Ranges": "bytes"
        });
        res.end(buffer);
        return;
    }

    if (pathname === "/api/mailbox/media" && req.method === "POST") {
        const auth = checkInteractiveAuth(req, reqUrl);
        if (!auth.allowed) {
            return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
        }
        const buf = await readBody(req);
        if (buf.length === 0) return sendJson(res, 400, { ok: false, error: "empty_file" });
        let rawName = String(req.headers["x-file-name"] || "upload.bin");
        try { rawName = decodeURIComponent(rawName); } catch (_) {}
        const mime = String(req.headers["content-type"] || "application/octet-stream").split(";")[0].trim();
        const { mediaId, key } = makeMediaKey(rawName);
        const media = {
            id: mediaId,
            key,
            url: `/api/media/${key}`,
            name: rawName,
            mime,
            kind: inferKind(mime),
            size: buf.length,
            width: Number(req.headers["x-media-width"] || 0),
            height: Number(req.headers["x-media-height"] || 0),
            duration: Number(req.headers["x-media-duration"] || 0)
        };
        memMedia.set(key, { meta: media, buffer: buf });
        return sendJson(res, 200, { ok: true, media });
    }

    if (pathname === "/api/mailbox/media/multipart" && (req.method === "POST" || req.method === "PUT")) {
        const action = (reqUrl.searchParams.get("action") || "").toLowerCase();
        if (req.method === "POST" && action === "create") {
            const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
            const auth = checkInteractiveAuth(req, reqUrl, body);
            if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
            const { mediaId, key } = makeMediaKey(body.fileName || "video.mp4");
            // Simulate realistic 350+ char production Cloudflare R2 uploadId to guard against length-truncation bugs
            const uploadId = `mp_${mediaId}_${"R2MultipartTokenSegment".repeat(15)}`;
            memMultipart.set(uploadId, { mediaId, key, parts: new Map() });
            // Use 256KB chunk size in local dev if requested via header, else 8MB
            const chunkSize = Number(body.preferredChunkSize) || (8 * 1024 * 1024);
            return sendJson(res, 200, { ok: true, mediaId, key, uploadId, chunkSize });
        }
        if (req.method === "PUT" && action === "upload-part") {
            const auth = checkInteractiveAuth(req, reqUrl);
            if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
            const uploadId = reqUrl.searchParams.get("uploadId") || "";
            const partNumber = Number(reqUrl.searchParams.get("partNumber") || 1);
            const rec = memMultipart.get(uploadId);
            if (!rec) return sendJson(res, 400, { ok: false, error: "invalid_upload_id" });
            const buf = await readBody(req);
            rec.parts.set(partNumber, buf);
            return sendJson(res, 200, { ok: true, part: { partNumber, etag: `etag_${partNumber}` } });
        }
        if (req.method === "POST" && action === "complete") {
            const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
            const auth = checkInteractiveAuth(req, reqUrl, body);
            if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
            const rec = memMultipart.get(body.uploadId);
            if (!rec) return sendJson(res, 400, { ok: false, error: "invalid_upload_id" });
            const ordered = Array.from(rec.parts.entries()).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
            const fullBuf = Buffer.concat(ordered);
            memMultipart.delete(body.uploadId);
            const mime = body.mime || "video/mp4";
            const media = {
                id: rec.mediaId,
                key: rec.key,
                url: `/api/media/${rec.key}`,
                name: body.fileName || "video.mp4",
                mime,
                kind: inferKind(mime),
                size: fullBuf.length,
                width: Number(body.width || 0),
                height: Number(body.height || 0),
                duration: Number(body.duration || 0)
            };
            memMedia.set(rec.key, { meta: media, buffer: fullBuf });
            return sendJson(res, 200, { ok: true, media });
        }
        if (req.method === "POST" && action === "abort") {
            const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
            memMultipart.delete(body.uploadId);
            return sendJson(res, 200, { ok: true });
        }
    }

    if (pathname === "/api/mailbox/verify-code" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const valid = !memAccessCode || String(body.accessCode || "").trim() === memAccessCode;
        return sendJson(res, 200, { ok: true, valid, accessCodeRequired: Boolean(memAccessCode) });
    }

    if (pathname === "/api/mailbox/passcode") {
        if (req.method === "GET") {
            return sendJson(res, 200, {
                ok: true,
                accessCodeRequired: Boolean(memAccessCode),
                source: memAccessCode ? "cloud_do" : "none"
            });
        }
        if (req.method === "POST") {
            const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
            if (body.action === "clear") memAccessCode = "";
            else memAccessCode = String(body.code || "").trim();
            return sendJson(res, 200, { ok: true, accessCodeRequired: Boolean(memAccessCode) });
        }
    }

    if (pathname === "/api/mailbox/projects" && req.method === "GET") {
        return sendJson(res, 200, {
            ok: true,
            projectOverrides: memProjectOverrides,
            serverTime: Date.now()
        });
    }

    if (pathname === "/api/mailbox/projects/rename" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const auth = checkInteractiveAuth(req, reqUrl, body);
        if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
        const appId = String(body.appId || "").trim().slice(0, 64);
        const title = String(body.title || "").trim().slice(0, 80);
        if (!appId || !/^[a-z0-9][a-z0-9-_]{0,63}$/i.test(appId)) {
            return sendJson(res, 400, { ok: false, error: "invalid_app_id" });
        }
        if (!title) {
            return sendJson(res, 400, { ok: false, error: "empty_title" });
        }
        memProjectOverrides[appId] = { title, updatedAt: Date.now() };
        for (const m of memMessages) {
            if (m.appId === appId) m.appTitle = title;
        }
        return sendJson(res, 200, {
            ok: true,
            appId,
            title,
            projectOverrides: memProjectOverrides,
            messages: memMessages,
            replies: memReplies,
            serverTime: Date.now()
        });
    }

    if (pathname === "/api/mailbox" && req.method === "GET") {
        if (reqUrl.searchParams.get("summary") === "1") {
            const pendingUndispatchedCount = memMessages.filter((m) => (!m.status || m.status === "pending") && !m.dispatched).length;
            return sendJson(res, 200, {
                ok: true,
                summary: true,
                pendingUndispatchedCount,
                replyTimestamps: memReplies.slice(-50).map((r) => Number(r.createdAt) || 0),
                presence: getPresenceSummary(),
                guard: memGuard,
                projectOverrides: memProjectOverrides,
                accessCodeRequired: Boolean(memAccessCode),
                dispatchRequestedAt: memDispatchRequestedAt,
                serverTime: Date.now()
            });
        }
        return sendJson(res, 200, {
            ok: true,
            messages: memMessages,
            replies: memReplies,
            presence: getPresenceSummary(),
            guard: memGuard,
            projectOverrides: memProjectOverrides,
            accessCodeRequired: Boolean(memAccessCode),
            dispatchRequestedAt: memDispatchRequestedAt,
            serverTime: Date.now()
        });
    }

    if (pathname === "/api/mailbox/guard") {
        if (req.method === "GET") {
            const pending = memMessages.filter((m) => m.status === "pending");
            return sendJson(res, 200, {
                ok: true,
                guard: memGuard,
                presence: getPresenceSummary(),
                pendingCount: pending.length,
                pendingMessages: pending,
                serverTime: Date.now()
            });
        }
        if (req.method === "POST") {
            const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
            const auth = checkInteractiveAuth(req, reqUrl, body);
            if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
            memGuard = { enabled: Boolean(body.enabled), updatedAt: Date.now(), updatedBy: body.updatedBy || "web" };
            return sendJson(res, 200, { ok: true, guard: memGuard, presence: getPresenceSummary(), serverTime: Date.now() });
        }
    }

    if (pathname === "/api/mailbox/presence" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        memPresence.set(body.sessionId || "default", {
            state: body.active === false ? "away" : "active",
            appId: body.appId || "",
            viewName: body.view || "workspace",
            uploading: Boolean(body.uploading),
            lastSeen: Date.now()
        });
        return sendJson(res, 200, { ok: true, presence: getPresenceSummary(), serverTime: Date.now() });
    }

    if (pathname === "/api/mailbox/message" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const auth = checkInteractiveAuth(req, reqUrl, body);
        if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
        const attachments = Array.isArray(body.attachments) ? body.attachments : [];
        const text = String(body.text || "").trim() || (attachments.length > 0 ? `[上传了 ${attachments.length} 个附件]` : "");
        if (!text) return sendJson(res, 400, { ok: false, error: "empty_message" });
        const now = Date.now();
        const msg = {
            id: `msg_${now}_${Math.random().toString(36).slice(2, 6)}`,
            authorName: body.authorName || "协作者",
            appId: body.appId || "",
            appTitle: body.appTitle || "",
            viewMode: body.viewMode || "workspace",
            target: body.target || {},
            text,
            attachments,
            aiAckText: `已记录你的需求${attachments.length ? `（含 ${attachments.length} 个附件）` : ""}。可继续补充或点击「提交执行」启动开发。`,
            status: "pending",
            dispatched: Boolean(body.dispatchNow),
            createdAt: now,
            createdStr: new Date(now).toISOString().slice(5, 16).replace("T", " ")
        };
        memMessages.push(msg);
        memGuard = { enabled: true, updatedAt: now, updatedBy: "message_auto" };
        return sendJson(res, 200, {
            ok: true,
            message: msg,
            aiAckText: msg.aiAckText,
            guard: memGuard,
            messages: memMessages,
            replies: memReplies,
            serverTime: now
        });
    }

    if (pathname === "/api/mailbox/dispatch" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const auth = checkInteractiveAuth(req, reqUrl, body);
        if (!auth.allowed) return sendJson(res, 401, { ok: false, error: auth.error, accessCodeRequired: true });
        const now = Date.now();
        const scopedAppId = String(body.appId || "").trim();
        for (const m of memMessages) {
            if (m.status === "pending" && (!scopedAppId || m.appId === scopedAppId)) {
                m.dispatched = true;
            }
        }
        memDispatchRequestedAt = now;
        memGuard = { enabled: true, updatedAt: now, updatedBy: "dispatch_auto" };
        return sendJson(res, 200, {
            ok: true,
            dispatchRequestedAt: now,
            guard: memGuard,
            projectOverrides: memProjectOverrides,
            messages: memMessages,
            replies: memReplies,
            serverTime: now
        });
    }

    if (pathname === "/api/mailbox/reply" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const now = Date.now();
        const reply = {
            id: `reply_${now}`,
            replyToId: body.replyToId || "",
            senderName: body.senderName || "J Studio AI",
            badgeTitle: body.badgeTitle || "已交付上线",
            text: String(body.text || "").trim(),
            appId: body.appId || "",
            appUrl: body.appUrl || (body.appId ? `/apps/${body.appId}/` : ""),
            attachments: Array.isArray(body.attachments) ? body.attachments : [],
            createdAt: now,
            createdStr: new Date(now).toISOString().slice(5, 16).replace("T", " ")
        };
        memReplies.push(reply);
        const ids = String(body.replyToId || "").split(",").map((s) => s.trim()).filter(Boolean);
        for (const m of memMessages) {
            if (body.fulfillAllPending && m.status === "pending") m.status = "fulfilled";
            else if (ids.includes(m.id)) m.status = "fulfilled";
        }
        return sendJson(res, 200, { ok: true, messages: memMessages, replies: memReplies, serverTime: now });
    }

    if (pathname === "/api/mailbox/status" && req.method === "POST") {
        const body = JSON.parse((await readBody(req)).toString("utf8") || "{}");
        const ids = Array.isArray(body.ids) ? body.ids : [];
        for (const m of memMessages) {
            if (ids.includes(m.id) && body.status) m.status = body.status;
        }
        return sendJson(res, 200, { ok: true, messages: memMessages, replies: memReplies, serverTime: Date.now() });
    }

    // Static assets serving (including pure viewer routes /view, /works, /play, /forest, /s/<app-id>)
    const cleanPath = pathname.replace(/\/+$/, "") || "/";
    let relPath = pathname === "/" ? "/index.html" : pathname;
    if (cleanPath === "/view" || cleanPath === "/works" || cleanPath === "/showcase") {
        relPath = "/view.html";
    } else if (cleanPath === "/play" || cleanPath === "/forest") {
        relPath = "/apps/wow-quest-log/index.html";
    } else if (/^\/s\/[a-z0-9-]+$/i.test(cleanPath)) {
        relPath = `/apps/${cleanPath.slice(3)}/index.html`;
    } else if (relPath.endsWith("/")) {
        relPath += "index.html";
    }
    const fullPath = path.resolve(ROOT, "." + relPath);
    if (!fullPath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
    }
    if (pathname === "/apps/manifest.json" && req.method === "GET") {
        try {
            const mfObj = JSON.parse(fs.readFileSync(fullPath, "utf8"));
            if (Array.isArray(mfObj?.apps)) {
                for (const app of mfObj.apps) {
                    const customTitle = memProjectOverrides[app.id]?.title;
                    if (typeof customTitle === "string" && customTitle.trim()) {
                        app.title = customTitle.trim();
                    }
                }
            }
            return sendJson(res, 200, mfObj);
        } catch (_) {}
    }
    const ext = path.extname(fullPath).toLowerCase();
    const ctype = MIME[ext] || "application/octet-stream";
    res.writeHead(200, {
        "Content-Type": ctype,
        "Cache-Control": ext === ".json" ? "no-store, no-cache, must-revalidate" : "no-cache"
    });
    fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, HOST, () => {
    console.log(`🚀 J Studio 本地开发服务器已启动: http://${HOST}:${PORT}`);
});
