#!/usr/bin/env node
/**
 * scripts/role_publish.mjs - 双窗口 (J + J-video git worktree) 零冲突原子发布器
 *
 * 自动拉取最新 origin/main 的 version.json 与 apps/manifest.json，
 * 无损合并当前窗口负责的 apps/<app-id>/ 清单条目、自动递增最新 build + 1，
 * 仅暂存当前子项目与清单文件并推送到 origin HEAD:main（若遇并发推送自动重试最多 3 次）。
 *
 * 用法：
 *   node scripts/role_publish.mjs \
 *     --app planet-lumina-doc \
 *     --title "地球秘境：微光与生灵" \
 *     --desc "由 Google AI Studio Gemini Omni 1.2 原生生成的四章有声自然纪录片放映厅。" \
 *     --category "ai-video" \
 *     --category-label "AI 纪录片" \
 *     --icon "影" \
 *     --app-version "1.0.0" \
 *     --summary "上线四章 Gemini Omni 1.2 原生有声自然纪录片《地球秘境：微光与生灵》" \
 *     --announcement "全新 AI 原生有声纪录片《地球秘境：微光与生灵》已上线，点击即可连播四章高清音画！"
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

function parseArgs(argv) {
    const out = { _: [], extra: [] };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a.startsWith("--")) {
            const key = a.slice(2);
            const next = argv[i + 1];
            if (next && !next.startsWith("--")) {
                if (key === "extra") out.extra.push(next);
                else out[key] = next;
                i++;
            } else {
                out[key] = true;
            }
        } else {
            out._.push(a);
        }
    }
    return out;
}

function git(args, opts = {}) {
    return execFileSync("git", args, {
        cwd: ROOT,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        ...opts
    }).trim();
}

function bumpPatchOrMinor(verStr, isNewApp) {
    const parts = String(verStr || "1.0.0").split(".").map((n) => Number(n) || 0);
    while (parts.length < 3) parts.push(0);
    if (isNewApp) {
        parts[1] += 1;
        parts[2] = 0;
    } else {
        parts[2] += 1;
    }
    return `${parts[0]}.${parts[1]}.${parts[2]}`;
}

function nowIsoLocal() {
    const d = new Date();
    const offMin = -d.getTimezoneOffset();
    const sign = offMin >= 0 ? "+" : "-";
    const abs = Math.abs(offMin);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function fetchCloudProjectOverrides() {
    let remoteUrl = "https://j.52shuxue.cc";
    try {
        const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, ".mailbox-config.json"), "utf8"));
        if (cfg?.remoteUrl) remoteUrl = String(cfg.remoteUrl).replace(/\/+$/, "");
    } catch (_) {}
    try {
        const out = execFileSync("curl", ["-fsSL", "--max-time", "3", `${remoteUrl}/api/mailbox/projects`], {
            cwd: ROOT,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"]
        });
        const data = JSON.parse(out);
        if (data?.ok && data?.projectOverrides && typeof data.projectOverrides === "object") {
            return data.projectOverrides;
        }
    } catch (_) {}
    return {};
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const appId = String(args.app || "").trim();
    const summary = String(args.summary || "").trim();
    if (!appId || !summary) {
        console.error('❌ 用法: node scripts/role_publish.mjs --app <app-id> --summary "<更新说明>" [--announcement "<横幅文案>"] [--silent]');
        process.exit(1);
    }

    const appDir = path.join(ROOT, "apps", appId);
    if (!fs.existsSync(appDir)) {
        console.error(`❌ 未找到子项目目录: apps/${appId}`);
        process.exit(1);
    }

    const silent = Boolean(args.silent);
    const announcement = silent ? "" : String(args.announcement || "").trim();
    const ts = nowIsoLocal();
    const cloudOverrides = fetchCloudProjectOverrides();

    // Snapshot local manifest entry for appId if already edited locally
    let localAppEntry = null;
    try {
        const localMf = JSON.parse(fs.readFileSync(path.join(ROOT, "apps", "manifest.json"), "utf8"));
        localAppEntry = (localMf.apps || []).find((a) => a.id === appId) || null;
    } catch (_) {}

    for (let attempt = 1; attempt <= 3; attempt++) {
        git(["fetch", "origin", "main"]);

        // Read authoritative remote version.json & apps/manifest.json from origin/main
        const remoteVer = JSON.parse(git(["show", "origin/main:version.json"]));
        const remoteMf = JSON.parse(git(["show", "origin/main:apps/manifest.json"]));

        const remoteApps = Array.isArray(remoteMf.apps) ? remoteMf.apps : [];
        for (const item of remoteApps) {
            const ovTitle = cloudOverrides[item.id]?.title;
            if (typeof ovTitle === "string" && ovTitle.trim()) {
                item.title = ovTitle.trim();
            }
        }
        const existingIdx = remoteApps.findIndex((a) => a.id === appId);
        const isNewApp = existingIdx === -1;

        const baseEntry = existingIdx >= 0 ? remoteApps[existingIdx] : (localAppEntry || {});
        const coverGuess = fs.existsSync(path.join(appDir, "assets", "cover.webp"))
            ? `/apps/${appId}/assets/cover.webp`
            : (baseEntry.cover || undefined);

        const cloudCustomTitle = cloudOverrides[appId]?.title;
        const resolvedTitle = (!args["force-title"] && typeof cloudCustomTitle === "string" && cloudCustomTitle.trim())
            ? cloudCustomTitle.trim()
            : String(args.title || localAppEntry?.title || baseEntry.title || appId);

        const mergedEntry = {
            ...baseEntry,
            id: appId,
            title: resolvedTitle,
            description: String(args.desc || localAppEntry?.description || baseEntry.description || summary),
            category: String(args.category || localAppEntry?.category || baseEntry.category || "tools"),
            categoryLabel: String(args["category-label"] || localAppEntry?.categoryLabel || baseEntry.categoryLabel || "AI 应用"),
            icon: String(args.icon || localAppEntry?.icon || baseEntry.icon || "A"),
            ...(coverGuess ? { cover: coverGuess } : {}),
            entry: `/apps/${appId}/index.html`,
            version: String(args["app-version"] || localAppEntry?.version || baseEntry.version || "1.0.0"),
            updatedAt: ts,
            versions: Array.isArray(localAppEntry?.versions)
                ? localAppEntry.versions
                : (Array.isArray(baseEntry.versions) ? baseEntry.versions : [])
        };

        if (existingIdx >= 0) {
            remoteApps[existingIdx] = mergedEntry;
        } else {
            remoteApps.unshift(mergedEntry);
        }

        // Reset only version.json & apps/manifest.json before rebasing onto origin/main
        try { git(["checkout", "--", "version.json", "apps/manifest.json"]); } catch (_) {}

        // Commit app directory first if it has uncommitted changes so rebase is clean
        git(["add", `apps/${appId}`]);
        for (const ex of args.extra) {
            git(["add", ex]);
        }

        // Rebase onto origin/main keeping our app changes
        try {
            git(["rebase", "--autostash", "origin/main"]);
        } catch (rebErr) {
            try { git(["rebase", "--abort"]); } catch (_) {}
            throw new Error(`Rebase origin/main 遇到冲突，请检查: ${rebErr.message}`);
        }

        // Re-read origin/main build after rebase and write merged manifest + incremented version.json
        const nextBuild = (Number(remoteVer.build) || 0) + 1;
        const nextVerStr = String(args["root-version"] || bumpPatchOrMinor(remoteVer.version, isNewApp));

        fs.writeFileSync(
            path.join(ROOT, "apps", "manifest.json"),
            JSON.stringify({ apps: remoteApps }, null, 2) + "\n",
            "utf8"
        );

        const prevHist = Array.isArray(remoteVer.history) ? remoteVer.history : [];
        const nextVerObj = {
            version: nextVerStr,
            build: nextBuild,
            activeAppId: appId,
            silent,
            announcement,
            summary,
            updatedAt: ts,
            history: [
                {
                    version: nextVerStr,
                    build: nextBuild,
                    appId,
                    summary,
                    updatedAt: ts
                },
                ...prevHist
            ].slice(0, 25)
        };
        fs.writeFileSync(path.join(ROOT, "version.json"), JSON.stringify(nextVerObj, null, 2) + "\n", "utf8");

        git(["add", `apps/${appId}`, "apps/manifest.json", "version.json", ...args.extra]);

        // Guard against any autostash conflict markers before committing
        const stagedFiles = git(["diff", "--cached", "--name-only"]).split("\n").map((s) => s.trim()).filter(Boolean);
        for (const rel of stagedFiles) {
            const full = path.join(ROOT, rel);
            if (fs.existsSync(full) && fs.statSync(full).isFile() && /\.(js|mjs|css|html|json|jsonc)$/i.test(rel)) {
                const txt = fs.readFileSync(full, "utf8");
                if (/^(<<<<<<<|=======|>>>>>>>)/m.test(txt)) {
                    throw new Error(`检测到未解决的合并冲突标记: ${rel}，已中止发布！`);
                }
            }
        }

        const msg = `feat(${appId}): v${mergedEntry.version} (build ${nextBuild}) ${summary.slice(0, 60)}`;
        git(["commit", "-m", msg]);

        try {
            git(["push", "origin", "HEAD:main"]);
            console.log(`✅ [PUBLISHED] ${appId} v${mergedEntry.version} · root build=${nextBuild} 已原子推送至 origin/main！`);
            return;
        } catch (pushErr) {
            console.warn(`⚠️ 第 ${attempt} 次推送遇到远端并发更新，正在自动变基重试...`);
            // Undo last commit softly and loop to fetch newer origin/main
            git(["reset", "--soft", "HEAD~1"]);
        }
    }

    console.error("❌ 连续 3 次并发推送重试失败，请检查网络或远端状态。");
    process.exit(1);
}

main();
