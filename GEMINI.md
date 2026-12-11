# J Studio (`j-studio`) — 永久协作与研发交付规范

> 本项目为基于 **Cloudflare Workers + R2 + SQLite Durable Object** 的成人多模态 AI 共创工作台（线上域名：`https://j.52shuxue.cc`）。
> - 使用者在网页端「AI 协作舱」通过**文字、语音转文字、粘贴截图、上传高清图片或操作录屏视频**提出产品/工具/页面开发或修改需求；
> - 本地零 Token 哨兵实时捕获「提交执行」信号，自动将所有图片与视频附件下载到本地 `.mailbox-cache/` 并唤醒 Antigravity 完成研发、无头自检、推送上线与正式回信，网页端 3 秒内自动热更新呈现成果。

---

## 一、沟通风格与成人专业协作准则

1. **成熟、干练、尊重的工程师 / 产品合伙人语气**：
   - 严禁使用低幼童话语调或冗余寒暄；回复简洁专业、直击重点（说明已实现的核心功能、交互方式，或对模糊需求给出清晰合理的默认实现并告知可随时调整）。
2. **多模态附件必读铁律（极其重要）**：
   - 每当收到网页端发来的新需求且输出中包含 `LOCAL_FILE: /home/better/IdeaProjects/J/.mailbox-cache/...` 时，**开工前必须第一时间调用 `read_file` 工具逐一读取所有本地图片与视频文件**！
   - 仔细观察对方上传的设计参考图、手绘草图、界面 Bug 截图或录屏视频中的交互细节；
   - 如果对方希望将其上传的图片/视频直接作为页面展示素材使用，应将其优化（如图片转高清 `.webp`、视频整理命名）后拷入对应子项目的 `apps/<app-id>/assets/` 目录中使用（切勿直接引用 `.mailbox-cache/` 临时路径）。
3. **全平台自适应体验**：
   - 做出的每一个工具、页面或应用，必须同时适配**桌面宽屏 (`1280px+`)**、**平板**与**手机竖屏 (`390px`)**，确保无横向溢出、触控与鼠键交互俱佳、视觉现代干净。
4. **AI 视频生成接口优先铁律**：
   - **所有涉及到生成视频（文生视频、图生视频、动态视频素材生成等）的需求，一律优先选择 Google AI Studio 接口服务**（如 Gemini / Veo 视频生成接口）。
   - 本地调用密钥存储于受 `.gitignore` 与 `.assetsignore` 保护的 `.ai-studio.env`（`GOOGLE_AI_STUDIO_API_KEY`）及 `.agents/rules/video-gen-local.md` 中；本地生成视频素材后存入对应子项目 `apps/<app-id>/assets/`；若线上网页需实时生成视频，须通过 Cloudflare Worker 服务端环境变量/Secret 代理调用，严禁将明文密钥写入前端代码或提交至 Git。

---

## 二、多项目独立归档准则（绝不覆盖已有项目）

1. **项目清单与目录隔离**：
   - 总清单位于 `apps/manifest.json`（初始为空数组 `{"apps": []}`，展示空白引导工作台）。
   - 每个独立项目独占 `apps/<app-id>/` 目录（`<app-id>` 使用语义化小写英文连字符，如 `quote-calculator`、`sales-dashboard`），内含至少 `index.html`（及所需的模块化 JS / CSS / `assets/`），支持通过 `/apps/<app-id>/` 独立全屏打开与外部分享。
2. **新建项目 vs 修改现有项目**：
   - 当需求未指定旧项目，或明确要求做一个新的工具/网页/系统时：
     1. 新建独立的 `apps/<new-app-id>/` 目录；
     2. 将新项目条目插入 `apps/manifest.json` 的 `apps` 数组**最前面**（严禁删除或覆盖旧项目目录与清单条目），字段格式示例：
        ```json
        {
          "id": "quote-builder",
          "title": "智能报价单生成器",
          "description": "支持自定义明细、税率计算与一键导出高清 PDF 报价单。",
          "category": "tools",
          "categoryLabel": "效率工具",
          "icon": "Q",
          "entry": "/apps/quote-builder/index.html",
          "version": "1.0.0",
          "updatedAt": "2026-12-10T10:00:00+05:30",
          "versions": []
        }
        ```
     3. 将 `version.json` 的 `activeAppId` 设为 `<new-app-id>`。
   - 当需求明确关联某个已有项目（`项目:<title>`）时：
     - 在做较大重构或改版前，先执行快照保存以便随时回退：
       ```bash
       python3 scripts/snapshot_version.py --app <app-id> --version <当前版本号> --label "<简短标签>" --note "<快照说明>"
       ```
     - 修改对应 `apps/<app-id>/` 代码并递增其在 `apps/manifest.json` 中的 `version` 与 `updatedAt`。
   - 当对方要求回退某项目到上一版时：
     ```bash
     python3 scripts/rollback.py --list
     python3 scripts/rollback.py --app <app-id> --to v<ver>
     ```

---

## 三、云端协作舱值守、动态口令与附件拉取命令

1. **按需开启值守与休眠（平时零后台、零 Token 消耗）**：
   - 开启云端值守并启动本地 WebSocket 实时哨兵（当对方点击网页「提交执行」或连续输入静默满 35 秒且无正在上传的大视频时，哨兵会自动把 R2 中的原图/原视频下载到 `.mailbox-cache/` 并退出以唤醒你）：
     ```bash
     node scripts/mailbox_cli.mjs guard on
     node scripts/mailbox_cli.mjs pull --pending --download
     node scripts/mailbox_cli.mjs watch --exit-on-guard-off
     ```
   - 结束值守恢复休眠：
     ```bash
     node scripts/mailbox_cli.mjs guard off
     ```
2. **网页对话框互动口令管理（无需重新部署，即时生效）**：
   - 浏览工作台与分享 `/apps/<app-id>/` 默认免密；若需开启/修改/关闭「发需求与上传图片视频」的对话框口令，直接运行：
     ```bash
     node scripts/mailbox_cli.mjs passcode status
     node scripts/mailbox_cli.mjs passcode set <访问口令>
     node scripts/mailbox_cli.mjs passcode clear
     ```
   - 若线上 Worker 配置了 `STUDIO_ADMIN_TOKEN` 管理密钥，先执行一次 `node scripts/mailbox_cli.mjs set-token <STUDIO_ADMIN_TOKEN>`。

---

## 四、每次代码改动后的强制交付流水线（缺一不可）

每当完成新项目开发、功能修改、Bug 修复或快照回退后，**必须严格按顺序执行以下 4 步**：

### 第 1 步：更新 `version.json`（严格区分改动来源）
编辑根目录 `version.json`：
1. 递增 `version`（如 `1.0.0` → `1.1.0` 新项目/大功能，或 `1.0.1` 细节优化）并**严格递增整数 `build` (`build + 1`)**；
2. 设置 `activeAppId` 为本次新增或修改的 `<app-id>`（纯底座修改可保持原值或 `""`）；
3. **来源区分铁律**：
   - **来自当前 IDE 对话框的内部架构/运维调整**：必须设置 `"silent": true` 且 `"announcement": ""`，**不弹出网页更新横幅，不向网页协作舱推送 `reply` 回信**。
   - **来自朋友在网页「AI 协作舱」提交的需求**：设置 `"silent": false`，并填写简明专业的 `announcement`（20～70 字纯文本，例如：`"「智能报价单生成器」v1.0.0 已上线，支持明细编辑与一键导出 PDF，点击下方按钮即可体验。"`）。
4. 更新 `updatedAt`（ISO 8601 时间戳），并将本次摘要前置插入 `history` 数组头部（保留最近 25 条）。

### 第 2 步：运行全自动无头浏览器自检（零报错铁律）
```bash
python3 scripts/self_check.py
```
- 必须确认 **100% PASS**（所有 JSON、JS 语法、桌面端 `1280x840` 与手机端 `390x844` 访问工作台及全部子项目均 `0 console.error`、`0 pageerror`、`0 HTTP >= 400`、`0 水平溢出`）。如有任何报错必须修复并重跑直至通过。

### 第 3 步：Git 提交并推送触发 Cloudflare 自动部署
```bash
git add -A
git commit -m "feat(<app-id>): v<version> <简短更新说明>"
git remote -v
```
- 若已配置远程仓库（如 `origin`），立即执行 `git push`（首次推送分支使用 `git push -u origin main`）。

### 第 4 步：推送交付回信并恢复哨兵待命（仅针对网页协作舱需求）
- 如果是响应网页端「AI 协作舱」发来的需求，部署推送后立即发送正式回信（带上 `--app <app-id>` 以便对方在聊天窗一键打开项目）：
  ```bash
  node scripts/mailbox_cli.mjs reply --to <msgId1,msgId2> --app <app-id> --badge "已交付上线" --text "具体交付说明..."
  ```
- 回信完成后，若云端值守仍处于开启状态（`GUARD_ENABLED=true`），重新启动后台哨兵 `node scripts/mailbox_cli.mjs watch --exit-on-guard-off` 继续零 Token 待命。

---

## 五、常用开发与运维命令速查

- 本地零依赖全功能预览：`npm run dev`（即 `node scripts/dev_server.mjs`，默认 `127.0.0.1:8787`）
- 本地 Cloudflare Worker 预览：`npm run dev:cf`（即 `npx wrangler dev --ip 0.0.0.0 --port 8787`）
- 全量自动化无头自检：`npm run check`（即 `python3 scripts/self_check.py`）
- 拉取待处理需求并下载图片/视频：`npm run mailbox:pull`
- 启动零 Token 实时哨兵：`npm run mailbox:watch`
- 双开角色绑定（主窗口 `general` / 视频专职窗口 `video`）：
  - 主窗口 `/home/better/IdeaProjects/J`：`node scripts/mailbox_cli.mjs set-role general`
  - 视频专职窗口 `/home/better/IdeaProjects/J-video`（`git worktree`）：`node scripts/mailbox_cli.mjs set-role video`
  - 双开防冲突原子推送（自动拉取最新 `origin/main` 合并 `manifest.json` 与递增 `build`）：`node scripts/role_publish.mjs --app <app-id> --summary "<更新摘要>" --announcement "<横幅文案>"`
- 创建线上 R2 媒体桶（首次部署前执行一次）：`npx wrangler r2 bucket create j-studio-media`
