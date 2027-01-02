#!/usr/bin/env python3
"""
scripts/self_check.py - J Studio 全自动语法、多模态上传与无头浏览器端到端自检脚本

验收项：
1. JSON 配置文件 (version.json, apps/manifest.json, wrangler.jsonc, site.webmanifest) 与图标资源完整性；
2. 全部 JS / MJS 文件通过 `node --check` 语法检查；
3. 无头 Chromium 分别在桌面端 (1280x840) 与手机端 (390x844) 访问工作台及 apps/manifest.json 中所有已注册子项目：
   - 0 console.error
   - 0 pageerror (未捕获异常)
   - 0 意外 HTTP >= 400 请求
   - 0 水平滚动溢出
4. 端到端验证：
   - 对话框口令拦截与验证解锁闭环；
   - 图片 + 视频文件上传、聊天内联图片灯箱与视频渲染；
   - 大文件分片上传 (/api/mailbox/media/multipart) 与 HTTP 206 Range 视频流拖动请求；
   - 「提交执行」唤醒标记、mailbox_cli.mjs 自动下载原图/原视频至 .mailbox-cache/ 以及正式回信渲染。
"""
import io
import json
import os
import pathlib
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def check_json_and_files():
    required_files = [
        "index.html",
        "worker.js",
        "wrangler.jsonc",
        "version.json",
        "apps/manifest.json",
        "site.webmanifest",
        "shared/studio.css",
        "shared/studio.js",
        "shared/collaborator.js",
        "scripts/mailbox_cli.mjs",
        "scripts/dev_server.mjs",
        "favicon-16x16.png",
        "favicon-32x32.png",
        "apple-touch-icon.png",
        "icon-192.png",
        "icon-512.png",
    ]
    for rel in required_files:
        p = ROOT / rel
        assert p.is_file() and p.stat().st_size > 0, f"缺少必要文件或文件为空: {rel}"

    vdata = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))
    assert "version" in vdata and "build" in vdata, "version.json 缺少 version 或 build 字段"

    manifest = json.loads((ROOT / "apps" / "manifest.json").read_text(encoding="utf-8"))
    assert isinstance(manifest.get("apps"), list), "apps/manifest.json 的 apps 必须为数组"

    for app in manifest["apps"]:
        app_id = app.get("id")
        assert app_id, "apps/manifest.json 存在缺少 id 的项目条目"
        entry = app.get("entry") or f"/apps/{app_id}/index.html"
        entry_rel = entry.lstrip("/")
        if entry_rel.endswith("/"):
            entry_rel += "index.html"
        assert (ROOT / entry_rel).is_file(), f"子项目入口文件不存在: {entry_rel}"

    wrangler = json.loads((ROOT / "wrangler.jsonc").read_text(encoding="utf-8"))
    assert wrangler.get("name") in ("j", "j-studio"), "wrangler.jsonc name 应为 j 或 j-studio"
    print("✅ [1/4] JSON 结构与静态文件完整性检查通过")
    return manifest["apps"]


def check_js_syntax():
    js_files = [
        "worker.js",
        "shared/studio.js",
        "shared/collaborator.js",
        "scripts/mailbox_cli.mjs",
        "scripts/dev_server.mjs",
    ]
    for app_js in (ROOT / "apps").rglob("*.js"):
        js_files.append(str(app_js.relative_to(ROOT)))

    for rel in js_files:
        res = subprocess.run(["node", "--check", str(ROOT / rel)], capture_output=True, text=True)
        if res.returncode != 0:
            raise AssertionError(f"JS 语法错误 ({rel}):\n{res.stderr}")
    print(f"✅ [2/4] JS 语法校验通过 ({len(js_files)} 个文件)")


def make_minimal_mp4_bytes() -> bytes:
    # Minimal valid ISO BMFF ftyp + moov header bytes + payload padding for HTTP Range & upload testing
    ftyp = (
        b"\x00\x00\x00\x18ftypmp42"
        b"\x00\x00\x00\x00mp42isom"
    )
    mdat_payload = b"\x11\x22\x33\x44" * 2048  # 8 KB payload
    mdat_size = (8 + len(mdat_payload)).to_bytes(4, "big")
    return ftyp + mdat_size + b"mdat" + mdat_payload


def test_multipart_and_range_api(base_url: str, access_code: str):
    headers_json = {"Content-Type": "application/json", "X-Access-Code": access_code}
    raw_video = make_minimal_mp4_bytes() * 4  # ~32 KB split across 2 parts

    req_init = urllib.request.Request(
        f"{base_url}/api/mailbox/media/multipart?action=create",
        data=json.dumps({
            "fileName": "multipart_demo.mp4",
            "mime": "video/mp4",
            "size": len(raw_video),
            "preferredChunkSize": 16384
        }).encode("utf-8"),
        headers=headers_json,
        method="POST"
    )
    with urllib.request.urlopen(req_init, timeout=5) as resp:
        init_data = json.loads(resp.read().decode("utf-8"))
    assert init_data.get("ok"), f"分片上传初始化失败: {init_data}"

    key = init_data["key"]
    upload_id = init_data["uploadId"]
    media_id = init_data["mediaId"]
    half = len(raw_video) // 2
    parts = []

    for idx, chunk in enumerate([raw_video[:half], raw_video[half:]], start=1):
        req_part = urllib.request.Request(
            f"{base_url}/api/mailbox/media/multipart?action=upload-part&key={key}&uploadId={upload_id}&partNumber={idx}",
            data=chunk,
            headers={"Content-Type": "application/octet-stream", "X-Access-Code": access_code},
            method="PUT"
        )
        with urllib.request.urlopen(req_part, timeout=5) as resp:
            pdata = json.loads(resp.read().decode("utf-8"))
        assert pdata.get("ok"), f"分片 {idx} 上传失败: {pdata}"
        parts.append(pdata["part"])

    req_comp = urllib.request.Request(
        f"{base_url}/api/mailbox/media/multipart?action=complete",
        data=json.dumps({
            "mediaId": media_id,
            "key": key,
            "uploadId": upload_id,
            "parts": parts,
            "fileName": "multipart_demo.mp4",
            "mime": "video/mp4",
            "size": len(raw_video)
        }).encode("utf-8"),
        headers=headers_json,
        method="POST"
    )
    with urllib.request.urlopen(req_comp, timeout=5) as resp:
        comp_data = json.loads(resp.read().decode("utf-8"))
    assert comp_data.get("ok") and comp_data["media"]["size"] == len(raw_video), "分片合并大小不一致"

    # Verify HTTP 206 Partial Content Range response (critical for Safari/Chrome video scrubbing)
    media_url = f"{base_url}{comp_data['media']['url']}"
    req_range = urllib.request.Request(media_url, headers={"Range": "bytes=0-15"}, method="GET")
    with urllib.request.urlopen(req_range, timeout=5) as resp:
        assert resp.status == 206, f"期望 HTTP 206 Partial Content，实际为 {resp.status}"
        cr = resp.headers.get("Content-Range", "")
        body_slice = resp.read()
        assert cr == f"bytes 0-15/{len(raw_video)}", f"Content-Range 不正确: {cr}"
        assert body_slice == raw_video[:16], "Range 返回字节与原视频切片不一致"


def run_e2e_browser_checks(registered_apps):
    port = find_free_port()
    base_url = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env["PORT"] = str(port)
    env["HOST"] = "127.0.0.1"

    proc = subprocess.Popen(
        ["node", str(ROOT / "scripts" / "dev_server.mjs")],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    created_cache_dirs = []
    pre_existing_cache = set()
    cache_root = ROOT / ".mailbox-cache"
    if cache_root.is_dir():
        pre_existing_cache = {p.name for p in cache_root.iterdir()}

    try:
        # Wait for dev server ready
        ready = False
        for _ in range(40):
            try:
                with urllib.request.urlopen(f"{base_url}/api/health", timeout=1) as r:
                    if r.status == 200:
                        ready = True
                        break
            except Exception:
                time.sleep(0.1)
        assert ready, "本地测试服务器启动超时"

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_path = pathlib.Path(tmpdir)
            img_path = tmp_path / "design_sketch.png"
            img = Image.new("RGB", (320, 200), (24, 92, 168))
            img.save(img_path, "PNG")
            img_bytes = img_path.read_bytes()

            vid_path = tmp_path / "screen_demo.mp4"
            vid_bytes = make_minimal_mp4_bytes()
            vid_path.write_bytes(vid_bytes)

            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)

                # 1. Desktop & Mobile responsive zero-error checks
                for vp_name, width, height in [("desktop", 1280, 840), ("mobile", 390, 844)]:
                    context = browser.new_context(viewport={"width": width, "height": height})
                    page = context.new_page()
                    console_errors = []
                    page_errors = []
                    bad_responses = []

                    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
                    page.on("pageerror", lambda err: page_errors.append(str(err)))
                    page.on("response", lambda r: bad_responses.append(f"{r.status} {r.url}") if r.status >= 400 else None)

                    page.goto(base_url, wait_until="networkidle")
                    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                    assert overflow <= 1, f"{vp_name} 视口出现水平滚动溢出: {overflow}px"
                    assert not console_errors, f"{vp_name} 工作台出现 console.error: {console_errors}"
                    assert not page_errors, f"{vp_name} 工作台出现未捕获异常: {page_errors}"
                    assert not bad_responses, f"{vp_name} 工作台出现 >=400 请求: {bad_responses}"

                    # Also verify every registered sub-app if any exist
                    for app in registered_apps:
                        app_id = app["id"]
                        entry = app.get("entry") or f"/apps/{app_id}/index.html"
                        page.goto(f"{base_url}{entry}", wait_until="networkidle")
                        app_overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                        assert app_overflow <= 1, f"子项目 {app_id} ({vp_name}) 水平溢出: {app_overflow}px"
                        assert not console_errors, f"子项目 {app_id} ({vp_name}) console.error: {console_errors}"
                        assert not page_errors, f"子项目 {app_id} ({vp_name}) pageerror: {page_errors}"
                        assert not bad_responses, f"子项目 {app_id} ({vp_name}) HTTP 错误: {bad_responses}"

                    context.close()

                print("✅ [3/4] 桌面端与手机端响应式零报错渲染检查通过")

                # 2. Full interactive Passcode Dialog + Image/Video Upload + CLI Download & Reply E2E
                res_pc = subprocess.run(
                    ["node", str(ROOT / "scripts" / "mailbox_cli.mjs"), "passcode", "set", "J2026", "--url", base_url],
                    capture_output=True, text=True, check=True
                )
                assert "已更新云端互动访问口令" in res_pc.stdout

                test_multipart_and_range_api(base_url, "J2026")

                context = browser.new_context(viewport={"width": 1280, "height": 840})
                page = context.new_page()
                page_errors = []
                page.on("pageerror", lambda err: page_errors.append(str(err)))

                page.goto(base_url, wait_until="networkidle")
                page.click("#collabToggleBtn")
                page.wait_for_selector("#collabPanel:not(.is-hidden)")

                # Sending a message when passcode is required should pop up #passcodeModal dialog
                page.fill("#chatInput", "帮我根据下面上传的截图和视频做一个数据看板原型")
                page.click("#sendMsgBtn")
                page.wait_for_selector("#passcodeModal:not(.is-hidden)")

                # Enter passcode in dialog -> unlocks and automatically completes message send!
                page.fill("#passcodeInput", "J2026")
                page.click("#submitPasscodeBtn")
                page.wait_for_selector("#passcodeModal", state="hidden")
                page.wait_for_selector(".msg-card.is-user")

                # Upload both PNG image and MP4 video via file input
                page.set_input_files("#mediaFileInput", [str(img_path), str(vid_path)])
                page.wait_for_function(
                    "() => document.querySelectorAll('.stage-item').length === 2 && !document.querySelector('#sendMsgBtn').disabled"
                )
                page.fill("#chatInput", "附上设计草图与交互演示视频")
                page.click("#sendMsgBtn")

                # Verify inline image & video attachment rendered in timeline
                page.wait_for_selector(".att-img-btn img")
                page.wait_for_selector(".att-video-box video")
                img_loaded = page.evaluate("() => document.querySelector('.att-img-btn img').naturalWidth > 0")
                assert img_loaded, "聊天时间线中的上传图片缩略图未能正常加载"

                # Test lightbox open & close
                page.click(".att-img-btn")
                page.wait_for_selector("#mediaLightbox", state="visible")
                page.click("#closeLightboxBtn")
                page.wait_for_selector("#mediaLightbox", state="hidden")

                # Click "提交执行" (Dispatch)
                page.wait_for_selector("#dispatchBanner", state="visible")
                page.click("#dispatchNowBtn")
                page.wait_for_selector("#dispatchBanner", state="hidden")

                # Test CLI pull --pending --download downloads exact PNG and MP4 to .mailbox-cache
                res_pull = subprocess.run(
                    ["node", str(ROOT / "scripts" / "mailbox_cli.mjs"), "pull", "--pending", "--download", "--url", base_url],
                    capture_output=True, text=True, check=True
                )
                assert "PENDING_COUNT=2" in res_pull.stdout, f"期望 2 条待处理需求，实际输出:\n{res_pull.stdout}"
                assert "LOCAL_FILE:" in res_pull.stdout, "CLI 未自动下载并输出 LOCAL_FILE 本地附件路径"

                if cache_root.is_dir():
                    for p_dir in cache_root.iterdir():
                        if p_dir.name not in pre_existing_cache:
                            created_cache_dirs.append(p_dir)

                downloaded_pngs = [f for d in created_cache_dirs for f in d.glob("*design_sketch.png")]
                downloaded_mp4s = [f for d in created_cache_dirs for f in d.glob("*screen_demo.mp4")]
                assert len(downloaded_pngs) == 1 and downloaded_pngs[0].read_bytes() == img_bytes, "CLI 下载的 PNG 与原图字节不一致"
                assert len(downloaded_mp4s) == 1 and downloaded_mp4s[0].read_bytes() == vid_bytes, "CLI 下载的 MP4 与原视频字节不一致"

                # Test CLI reply delivery card rendering
                subprocess.run(
                    [
                        "node", str(ROOT / "scripts" / "mailbox_cli.mjs"),
                        "reply", "--all-pending",
                        "--badge", "已交付上线",
                        "--text", "看板原型第一版已部署完成，请直接在左侧工作台体验。",
                        "--url", base_url
                    ],
                    capture_output=True, text=True, check=True
                )
                page.click("#refreshMailboxBtn")
                page.wait_for_selector(".msg-card.is-reply")
                reply_txt = page.text_content(".msg-card.is-reply .msg-text")
                assert "看板原型第一版已部署完成" in reply_txt

                # 3. Verify Project Rename & Per-Project Scoped AI Collaborator Timeline Filtering
                if len(registered_apps) >= 1:
                    first_app_id = registered_apps[0]["id"]
                    renamed_title = "重命名验证·专属项目A"

                    # Click rename button on first workspace project card
                    page.click(".app-card .app-rename-btn")
                    page.wait_for_selector("#renameProjectModal:not(.is-hidden)")
                    page.fill("#renameProjectInput", renamed_title)
                    page.click("#submitRenameBtn")
                    page.wait_for_selector("#renameProjectModal", state="hidden")

                    first_card_title = page.text_content(".app-card .app-card-title")
                    assert first_card_title == renamed_title, f"卡片标题未即时更新: {first_card_title}"

                    # Switch AI Collaborator target scope to first_app_id -> global messages must NOT mix in!
                    page.select_option("#targetScopeSelect", first_app_id)
                    assert page.locator(".msg-card.is-user").count() == 0, "选定项目后不应混入全局或其他项目的历史提示"
                    assert renamed_title in (page.text_content(".chat-empty-hint") or ""), "选定项目空白提示未显示重命名后的项目名"

                    # Send a prompt scoped strictly to first_app_id
                    scoped_prompt = "仅针对项目A的独立修改提示9527"
                    page.fill("#chatInput", scoped_prompt)
                    page.click("#sendMsgBtn")
                    page.wait_for_selector(".msg-card.is-user")
                    assert page.locator(".msg-card.is-user").count() == 1
                    assert scoped_prompt in (page.text_content(".msg-card.is-user .msg-text") or "")

                    # Switch to second project (or back to new-project scope "") -> first_app_id prompt must be hidden!
                    if len(registered_apps) >= 2:
                        second_app_id = registered_apps[1]["id"]
                        page.select_option("#targetScopeSelect", second_app_id)
                        assert page.locator(".msg-card.is-user").count() == 0, "切换到第二个项目后不应显示项目A的提示"

                    page.select_option("#targetScopeSelect", "")
                    visible_texts = " ".join(page.locator(".msg-card.is-user .msg-text").all_text_contents())
                    assert scoped_prompt not in visible_texts, "切回新建项目对话后不应混入项目A的提示"

                    # Reload page and confirm renamed title persists via /apps/manifest.json dynamic overlay
                    page.reload(wait_until="networkidle")
                    persisted_title = page.text_content(".app-card .app-card-title")
                    assert persisted_title == renamed_title, f"刷新页面后重命名未持久化: {persisted_title}"

                assert not page_errors, f"交互流程出现未捕获异常: {page_errors}"

                context.close()
                browser.close()

        print("✅ [4/4] 对话框口令验证、图片/分片大视频上传、HTTP 206 流式读取与 CLI 多模态落盘回信闭环全部通过！")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()
        # Clean temporary self-check cache artifacts
        for d in created_cache_dirs:
            shutil.rmtree(d, ignore_errors=True)
        if cache_root.is_dir() and not any(cache_root.iterdir()):
            cache_root.rmdir()


def main():
    apps = check_json_and_files()
    check_js_syntax()
    run_e2e_browser_checks(apps)
    print("\n🎉 J Studio 全量自检 100% PASS！")


if __name__ == "__main__":
    main()
