/**
 * apps/planet-lumina-doc/app.js
 * jm ·《心回家的路》（新增 4.1 段迪奥高定工坊空间与匠艺接续篇 + 第四段+4.1段无缝连播 + 全集 14 支 1080p/4K 超清成片 · v3.0.0）
 */
const CLIPS = [
    {
        index: 0,
        durationSec: 35,
        badge: "新增 4.1 段 · 1080p Full HD",
        title: "4.1 段 · 迪奥工坊辅料线墙、缝制工坊与立裁刺绣篇（1080p）",
        lens: "1920×1080 Full HD · 承接第四段极简去杂规整 · 零英文/零抖音水印/零竖屏黑边 · Kodak 500T 迪奥工坊影调与室内钢琴大提琴",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section4_1_atelier.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec4_1_poster.webp",
        downloadName: "jm_4.1段_迪奥工坊辅料线墙缝制立裁刺绣篇_1920x1080超清.mp4",
        quote: "100% 承接第四段迪奥高定工坊空间去杂与秩序重构：从胡桃木花边丝带阁、百格珍珠母贝鎏金盘扣匣、满墙五彩桑蚕丝线、去标精工缝纫机、双廊高定缝制大厅，深入明黄飞天重缎黑金里料、人台白坯立体裁剪、白发老绣娘木窗翠丝刺绣与高定华服陈列沙龙厅。",
        scriptInfo: `【新增 4.1 段独立成片 · 承接第四段迪奥工坊极简去杂风格 · 1920×1080 Full HD（24fps · 35.4s 九镜一气呵成）】
• 承接第四段核心美学准则：1:1 保留原片空间透视、五彩线墙、人物面容与中式高定器物，彻底清除 SF 快递纸箱、塑料收纳袋/透明塑料盒、缝纫机英文 WEST 与黄胶带、车间明装黄管/红塑料挂串、安全出口绿灯牌、抖音号水印字幕及后三镜 68% 竖屏大黑边，全程零英文。
• 九镜递进时间轴：
  01 [00.0 - 04.2s] 胡桃木花边丝带辅料阁 —— 承接第四段面料柜，清空快递箱与塑料袋，彩色刺绣花边与真丝缎带整齐列于胡桃木格架
  02 [03.8 - 08.0s] 百格珍珠母贝与鎏金盘扣匣 —— 塑料抽屉升级为胡桃木黄铜玻璃百宝格，天然珍珠、母贝扣与鎏金花丝扣温润生辉
  03 [07.5 - 11.7s] 满墙五彩桑蚕丝绣线阵 —— 100% 保留角落双面原木线架数百卷五彩丝线原貌，右侧铁货架规整为沉稳胡桃木护墙
  04 [11.2 - 15.0s] 窗前精工缝纫机台与金丝线轴 —— 去除红色英文钢印、黄胶带与塑料筐，象牙白高定机头与胡桃木香槟金丝线盘沐浴暖阳
  05 [14.5 - 18.6s] 高定成衣缝制主工坊双廊大厅 —— 清空顶面黄管与桌下杂箱，与第四段裁剪大厅同款暖米色嵌入式灯光下匠人静心车缝
  06 [18.1 - 22.0s] 明黄飞天刺绣重缎与黑金织锦里料 —— 去除抖音水印字幕与黑边，16:9 满屏微距呈现指尖翻展黑金暗花织锦里料与敦煌飞天明黄面缎
  07 [21.5 - 25.4s] 立裁师人台白坯中式立领立体裁剪 —— 消除左右黑边与人台印字，100% 锁脸延展为 16:9 暖阳工坊立裁中景
  08 [24.9 - 29.0s] 白发老绣娘木窗暖阳翠丝刺绣 —— 消除黑边、旧报纸与塑料瓶，100% 锁脸延展为中式木格花窗伦勃朗暖光穿针引翠丝
  09 [28.5 - 35.4s] 金鸣高定华服成衣陈列沙龙厅 —— 去除安全出口灯牌与塑料挂串，人字拼木地板与两侧对称黑金挂架华服在博物馆级射灯下庄严收束`
    },
    {
        index: 1,
        durationSec: 55,
        badge: "第四段 + 4.1段接续 · 1080p",
        title: "第四段 + 4.1 段 · 迪奥工坊空间与匠艺完整接续篇（1080p）",
        lens: "1920×1080 Full HD · 第四段（纸版长廊→纸版墙→裁剪大厅→中文木牌面料柜）0.55s 无黑场直融 4.1 段九镜 · 连续钢琴大提琴",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section4_plus_4_1_dior.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec4_plus_4_1_poster.webp",
        downloadName: "jm_第四段加4.1段_迪奥工坊无缝接续完整版_1920x1080超清.mp4",
        quote: "将第四段与新增 4.1 段以无黑场光学叠化与连续室内钢琴大提琴弦乐一镜到底接续（55 秒 · 13 镜完整迪奥高定工坊巡礼）：从客订纸版档案、裁剪面料大厅，一路深入辅料百宝匣、五彩丝线墙、缝制主工坊、飞天重缎里料、白坯立裁、老绣娘刺绣至成衣沙龙展厅。",
        scriptInfo: `【第四段 + 4.1 段无缝接续完整版 · 1920×1080 Full HD（55 秒 · 13 镜完整迪奥高定工坊巡礼）】
00:00.0 - 00:20.5  [第四段 · 满满当当真实客订纸版长廊 → 双层纸版墙 → 极简净空裁剪大厅 → 纯中文木牌「桑蚕重缎·织金云锦」面料柜]
00:20.0 - 00:55.4  [0.55s 无黑场光学叠化无缝接续 4.1 段 · 花边丝带辅料阁 → 百格珍珠鎏金盘扣匣 → 五彩桑蚕丝线墙 → 精工缝纫机台 → 高定缝制主工坊 → 明黄飞天重缎与黑金织锦里料 → 人台白坯立体裁剪 → 白发老绣娘木窗刺绣 → 高定华服陈列沙龙厅]`
    },
    {
        index: 2,
        durationSec: 46,
        badge: "迪奥精剪篇 · 1080p Full HD",
        title: "迪奥工坊一针一线匠心精剪篇（1080p）",
        lens: "1920×1080 Full HD · 彻底消除竖屏右侧 58% 黑边与黑闪穿帮 · 首镜花鸟刺绣 AI 超分至 1080p · Kodak 500T 迪奥工坊微距影调",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_dior_atelier_1080p.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/dior_atelier_1080p_poster.webp",
        downloadName: "jm_迪奥工坊一针一线匠心精剪篇_1920x1080超清.mp4",
        quote: "“坚持用一针一线，缝制有情感、有温度的作品……我们用四十余年的时间，以感恩养心、匠心修行的理念，慢慢地打磨这一方小天地。”",
        scriptInfo: `【45.7s 原片 · 迪奥高定工坊色调与剪辑精修版 · 1920×1080 Full HD（24fps · 16 镜一气呵成）】
• 首镜花鸟刺绣 AI 1080p 超分与运动对齐融合；后 40 秒偏左竖屏重构为 100% 满屏 16:9 高定微距构图，音频于“去创造，去传承”平稳收束入温暖钢琴尾奏。`
    },
    {
        index: 3,
        durationSec: 6,
        badge: "第八段最后8镜 · 4K UHD",
        title: "第八段最后 8 镜 · 华服大秀与金鸣金标（4K UHD）",
        lens: "3840×2160 真 4K 超清 · 切点 31–38（140 帧 @ 24fps） · 5.5K 母版双向光流细节融合 + 100% 官方原版篆印金标",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section8_last8_4k.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec8_last8_4k_poster.webp",
        downloadName: "jm_第八段最后8个镜头_切点31至38_3840x2160真4K超清.mp4",
        quote: "第八段压轴 8 镜（切点 31–38）升级 3840×2160 真 4K 超清：从明黄龙袍立领盘扣、五彩祥云盘龙腰身、海水江崖同心珠绣鱼尾摆、宫廷金冕剪影，到 T 台重鼓真动态亮相与官方「金鸣高级定制」篆印金标编钟落定。",
        scriptInfo: `【第八段最后 8 个镜头独立 4K 母版 · 3840×2160 真 4K UHD · 5.83 秒（140 帧 @ 24fps · 对应第八段 14.17s–20.00s）】`
    },
    {
        index: 4,
        durationSec: 211,
        badge: "第一至八段总片(含4.1) · 1080p",
        title: "《心回家的路》第一至八段总成片（已接续 4.1 段 · 1080p）",
        lens: "1920×1080 Full HD · 已在第四段后无缝接续 4.1 段迪奥工坊篇 · 开篇归途 → 胭脂路 → 微距手工 → 第四段+4.1段 → 制衣四序 → 庭院雅集 → 挥毫自赏 → 宫廷大片",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_preview_full.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cover.webp",
        downloadName: "jm_心回家的路_第一至八段含4.1段完整总成片_1080p.mp4",
        quote: "全片 3 分 31 秒完整史诗（1920×1080 Full HD）：已在第四段（纸版与中文木牌面料柜）之后无缝接续新增 4.1 段（辅料百宝匣、五彩丝线墙、缝制主工坊、飞天重缎里料、白坯立裁、老绣娘刺绣与华服沙龙），再自然汇入第五至八段压轴落定「金鸣高级定制」。",
        scriptInfo: `【第一至八段（含新增 4.1 段无缝接续）211 秒（03:31 · 1920×1080 Full HD）完整时间轴】
00:00.0 - 00:27.4  [第一段 · 心回家的路开篇 & 43 年初心致辞 · 1080p]
00:27.4 - 00:45.6  [第二段 · 黄鹤楼大景 → 胭脂路推进 → 金鸣服饰旗袍门头 · 1080p]
00:45.6 - 00:57.7  [第三段 · 迪奥高定工坊微距手工篇 · 1080p]
00:57.7 - 01:17.6  [第四段 · 满满当当真实客订纸版原貌 & 纯中文木牌面料柜 · 1080p]
01:17.6 - 01:51.9  [新增 4.1 段 · 辅料花边阁 → 百格珍珠盘扣匣 → 五彩丝线墙 → 精工缝纫机 → 缝制主工坊 → 明黄飞天缎黑金里料 → 人台白坯立裁 → 白发老绣娘刺绣 → 高定华服沙龙 · 1080p]
01:51.9 - 02:12.8  [第五段 · 量体 · 打版 · 缝制 · 手工（颈肩以下不露脸工序篇） · 1080p]
02:12.8 - 02:53.6  [第六段 · 纯中式原图庭院实景十镜 + 结尾中式茶席家人雅集 · 1080p]
02:53.6 - 03:11.7  [第七段 · 客户华服书斋挥毫写字、静赏墨宝与红木立镜揽镜自赏篇 · 1080p]
03:11.7 - 03:31.7  [第八段 · 20.0 秒 38 切点宫廷新中式非遗高定宣传片 · 1080p]`
    },
    {
        index: 5,
        durationSec: 10,
        badge: "第十一段 · 4K 超清 10s",
        title: "第十一段 · 丁天惠执笔书写与百年传承（4K UHD）",
        lens: "3840×2160 真 4K 超清 · 100% 锁脸去雾 · 缓慢书写镜头上移 → 自然叠化 → 笔尖慢写镜头拉远",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section11_heritage_10s.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec11_p1_dior.webp",
        downloadName: "jm_第十一段_丁天惠执笔书写与百年传承_4K超清横屏.mp4",
        quote: "“各位亲爱的朋友们，大家好，我是金鸣服饰主理人丁天惠，今天，想和大家聊聊，属于金鸣服饰，跨越近百年、代代传承的故事。”",
        scriptInfo: `【第十一段独立成片 · 3840×2160 真 4K UHD · 10.00 秒（16:9 横屏 · 24fps 迪奥高定工坊胶片质感）】`
    },
    {
        index: 6,
        durationSec: 20,
        badge: "第八段 · 1080p 20s",
        title: "第八段 · 宫廷非遗圆弧高定宣传片（1080p）",
        lens: "1920×1080 Full HD · 480 帧 38 切点踩死节拍 · 故宫黑金非遗美学",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section8_opus_arc.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec8_poster_opus_arc.webp",
        downloadName: "jm_第八段_20秒38切点_宫廷非遗圆弧高定宣传片_1080p.mp4",
        quote: "38 个切点毫厘不差锁定同一几何圆弧轨迹：从 JINMING 圆拱门头、明黄御锦、二十余件非遗高定器物与同心金钻手工钉珠，高燃落定明黄祥龙华服与金鸣金印。",
        scriptInfo: `【第八段独立检视 · 1920×1080 Full HD · 20.00 秒（480 帧 @ 24fps）38 切点圆弧视觉语法】`
    },
    {
        index: 7,
        durationSec: 18,
        badge: "第七段 · 1080p 18s",
        title: "第七段 · 客户华服写字与揽镜自赏篇（1080p）",
        lens: "已升级 1920×1080 Full HD · 青瓷绿祥龙旗袍挥毫赏字 · 金回纹织锦旗袍越肩揽镜自赏",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section7_calligraphy.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec7_c03_mirror_dior.webp",
        downloadName: "jm_第七段_客户华服写字与揽镜自赏_1080p.mp4",
        quote: "身着金鸣定制华服于书斋挥毫写字、静赏墨宝，并于红木立镜前会心揽镜自赏（1920×1080 Full HD）。",
        scriptInfo: `【第七段独立检视 · 1920×1080 Full HD（18.4 秒三镜一气呵成）】`
    },
    {
        index: 8,
        durationSec: 41,
        badge: "第六段 · 1080p 41s",
        title: "第六段 · 纯中式客户动态与茶席雅集篇（1080p）",
        lens: "已升级 1920×1080 Full HD · 100% 原图纯中式庭院延伸十镜 + 结尾中式茶席家人欢聚",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section6_clients.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec6_c11_gathering_dior.webp",
        downloadName: "jm_第六段_纯中式庭院客户华服与茶席雅集_1080p.mp4",
        quote: "纯正中式庭院十组华服动态与结尾红流苏吊灯茶席家人欢聚（1920×1080 Full HD）。",
        scriptInfo: `【第六段独立检视 · 1920×1080 Full HD（41.4 秒十一镜全收录）】`
    },
    {
        index: 9,
        durationSec: 22,
        badge: "第五段 · 1080p 22s",
        title: "第五段 · 量体·打版·缝制·手工四道工序篇（1080p）",
        lens: "已升级 1920×1080 Full HD · 全程颈肩以下零人脸 · 迪奥工坊微距滤镜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section5_craftflow.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp12_meas_dior.webp",
        downloadName: "jm_第五段_量体打版缝制手工_1080p.mp4",
        quote: "按「量体 → 打版 → 缝制 → 手工」制衣程序串联，严格采用颈肩以下不露脸特写与迪奥高定胶片光影（1920×1080 Full HD）。",
        scriptInfo: `【第五段独立回顾 · 1920×1080 Full HD · 量体 → 打版 → 缝制 → 手工】`
    },
    {
        index: 10,
        durationSec: 21,
        badge: "第四段 · 1080p 21s",
        title: "第四段 · 满架客订纸版与中文木牌面料篇（1080p）",
        lens: "已升级 1920×1080 Full HD · 真实客订纸版原貌满满当当 · 纯中文木牌面料柜",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section4_atelier.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp11_fabrics_dior.webp",
        downloadName: "jm_第四段_满架客订纸版与中文木牌面料篇_1080p.mp4",
        quote: "还原原片满满当当的真实客订纸版原貌、极简净空裁剪大厅与纯中文木牌高定面料柜（1920×1080 Full HD）。",
        scriptInfo: `【第四段独立回顾 · 1920×1080 Full HD】`
    },
    {
        index: 11,
        durationSec: 14,
        badge: "第三段 · 1080p 14s",
        title: "第三段 · 迪奥高定工坊微距手工篇（1080p）",
        lens: "已升级 1920×1080 Full HD · 珠绣钉珠 + 云肩滚边 + 正面高频走针",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section3_dior.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp5_beading_dior.webp",
        downloadName: "jm_第三段_迪奥高定工坊手工展示篇_1080p.mp4",
        quote: "手工母贝珠绣 → 斜侧云肩织金滚边 → 正面针脚高频缝合与面料微移（1920×1080 Full HD）。",
        scriptInfo: `【第三段独立回顾 · 1920×1080 Full HD】`
    },
    {
        index: 12,
        durationSec: 20,
        badge: "第二段 · 1080p 20s",
        title: "第二段 · 黄鹤楼至胭脂路金鸣服饰（1080p）",
        lens: "已升级 1920×1080 Full HD · 黄鹤楼大景 → 胭脂路路口慢推 → 金鸣服饰门头",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section2_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/sec2_huanghelou.webp",
        downloadName: "jm_第二段_黄鹤楼至胭脂路金鸣服饰_1080p.mp4",
        quote: "黄鹤楼晨雾金晖大景俯转至胭脂路路口推进与金鸣服饰门头（1920×1080 Full HD）。",
        scriptInfo: `【第二段独立回顾 · 1920×1080 Full HD】`
    },
    {
        index: 13,
        durationSec: 27,
        badge: "第一段 · 1080p 27s",
        title: "第一段 · 开篇与 43 年初心致辞（1080p）",
        lens: "已升级 1920×1080 Full HD · 心回家的路开篇 + 青林谜镇牌坊与暮色山亭环绕",
        videoUrl: "/apps/planet-lumina-doc/assets/jm_section1_only.mp4",
        posterUrl: "/apps/planet-lumina-doc/assets/cmp2_paifang_ai.webp",
        downloadName: "jm_第一段_心回家的路开篇与致辞_1080p.mp4",
        quote: "“各位金鸣的家人，大家好。我是丁天惠……这条路，我们一走就是 43 年。”（1920×1080 Full HD）",
        scriptInfo: `【第一段独立回顾 · 1920×1080 Full HD】`
    }
];

function fmtSec(s) {
    const sec = Math.max(0, Math.floor(Number(s) || 0));
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class JinmingPreviewCinema {
    constructor() {
        this.currentIndex = 0;
        this.video = document.getElementById("docVideo");
        this.viewport = document.getElementById("videoViewport");
        this.ambilight = document.getElementById("ambilightCanvas");
        this.ambiCtx = this.ambilight.getContext("2d");

        this.bigPlayOverlay = document.getElementById("bigPlayOverlay");
        this.bigPlayPillText = document.getElementById("bigPlayPillText");
        this.downloadChapterLink = document.getElementById("downloadChapterLink");
        this.promptCodeBox = document.getElementById("promptCodeBox");
        this.chaptersGrid = document.getElementById("chaptersGrid");

        this.playSec41Btn = document.getElementById("playSec41Btn");
        this.playSec4Plus41Btn = document.getElementById("playSec4Plus41Btn");
        this.playDiorNewBtn = document.getElementById("playDiorNewBtn");
        this.playSec8Last8Btn = document.getElementById("playSec8Last8Btn");
        this.playSec11OnlyBtn = document.getElementById("playSec11OnlyBtn");
        this.playFullFilmBtn = document.getElementById("playFullFilmBtn");
        this.playSec8OnlyBtn = document.getElementById("playSec8OnlyBtn");
        this.playSec7OnlyBtn = document.getElementById("playSec7OnlyBtn");
        this.playSec6OnlyBtn = document.getElementById("playSec6OnlyBtn");
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.muteBtn = document.getElementById("muteBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.progressTrack = document.getElementById("masterProgressTrack");
        this.progressFill = document.getElementById("masterProgressFill");

        this._ambiTimer = null;

        this._renderClipCards();
        this._bindEvents();
        this.selectClip(0, false);
    }

    _renderClipCards() {
        const frag = document.createDocumentFragment();
        for (const clip of CLIPS) {
            const card = document.createElement("article");
            card.className = "chapter-card";
            card.dataset.idx = String(clip.index);
            card.innerHTML = `
                <div class="chapter-thumb-box">
                    <img src="${clip.posterUrl}" alt="${clip.title}" loading="lazy" decoding="async" />
                    <span class="chapter-idx-tag">${clip.badge}</span>
                </div>
                <div class="chapter-body">
                    <h3>${clip.title}</h3>
                    <div class="chapter-lens">${clip.lens}</div>
                    <p class="chapter-quote">${clip.quote}</p>
                </div>
            `;
            card.addEventListener("click", () => this.selectClip(clip.index, true));
            frag.appendChild(card);
        }
        this.chaptersGrid.replaceChildren(frag);
    }

    _bindEvents() {
        const togglePlay = () => {
            if (this.video.paused) {
                this.video.preload = "auto";
                this.video.play().catch(() => {});
            } else {
                this.video.pause();
            }
        };

        this.bigPlayOverlay.addEventListener("click", togglePlay);
        this.video.addEventListener("click", togglePlay);
        this.playPauseBtn.addEventListener("click", togglePlay);

        if (this.playSec41Btn) {
            this.playSec41Btn.addEventListener("click", () => {
                this.selectClip(0, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec4Plus41Btn) {
            this.playSec4Plus41Btn.addEventListener("click", () => {
                this.selectClip(1, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playDiorNewBtn) {
            this.playDiorNewBtn.addEventListener("click", () => {
                this.selectClip(2, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec8Last8Btn) {
            this.playSec8Last8Btn.addEventListener("click", () => {
                this.selectClip(3, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playFullFilmBtn) {
            this.playFullFilmBtn.addEventListener("click", () => {
                this.selectClip(4, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec11OnlyBtn) {
            this.playSec11OnlyBtn.addEventListener("click", () => {
                this.selectClip(5, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec8OnlyBtn) {
            this.playSec8OnlyBtn.addEventListener("click", () => {
                this.selectClip(6, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec7OnlyBtn) {
            this.playSec7OnlyBtn.addEventListener("click", () => {
                this.selectClip(7, true);
                this.video.currentTime = 0;
            });
        }

        if (this.playSec6OnlyBtn) {
            this.playSec6OnlyBtn.addEventListener("click", () => {
                this.selectClip(8, true);
                this.video.currentTime = 0;
            });
        }

        this.restartBtn.addEventListener("click", () => {
            this.video.preload = "auto";
            this.video.currentTime = 0;
            this.video.play().catch(() => {});
        });

        this.muteBtn.addEventListener("click", () => {
            this.video.muted = !this.video.muted;
            this._syncControlStates();
        });

        this.fullscreenBtn.addEventListener("click", () => {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            } else if (this.viewport.requestFullscreen) {
                this.viewport.requestFullscreen().catch(() => {});
            } else if (this.video.webkitEnterFullscreen) {
                this.video.webkitEnterFullscreen();
            }
        });

        this.progressTrack.addEventListener("click", (ev) => {
            const rect = this.progressTrack.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            if (Number.isFinite(this.video.duration) && this.video.duration > 0) {
                this.video.currentTime = ratio * this.video.duration;
            }
        });

        this.video.addEventListener("play", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
        this.video.addEventListener("pause", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
        this.video.addEventListener("timeupdate", () => this._updateProgress());
        this.video.addEventListener("loadedmetadata", () => this._updateProgress());
        this.video.addEventListener("ended", () => {
            this._syncControlStates();
            this._syncAmbilightTimer();
        });
    }

    selectClip(index, autoplay = false) {
        const clip = CLIPS[index] || CLIPS[0];
        this.currentIndex = clip.index;

        this.video.preload = autoplay ? "auto" : "none";
        if (this.video.getAttribute("src") !== clip.videoUrl) {
            this.video.src = clip.videoUrl;
        }
        if (this.video.getAttribute("poster") !== clip.posterUrl) {
            this.video.poster = clip.posterUrl;
        }
        this.downloadChapterLink.href = clip.videoUrl;
        this.downloadChapterLink.download = clip.downloadName;
        if (this.bigPlayPillText) {
            this.bigPlayPillText.textContent = `点击有声播放 ${clip.title}（${fmtSec(clip.durationSec)}）`;
        }
        this.promptCodeBox.textContent = clip.scriptInfo;

        this.chaptersGrid.querySelectorAll(".chapter-card").forEach((c) => {
            c.classList.toggle("is-active", Number(c.dataset.idx) === clip.index);
        });

        this._updateProgress();
        this._syncControlStates();

        if (autoplay) {
            this.video.play().catch(() => {});
        }
    }

    _updateProgress() {
        const clip = CLIPS[this.currentIndex] || CLIPS[0];
        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0
            ? this.video.duration
            : (clip.durationSec || 134);
        const cur = this.video.currentTime || 0;
        const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
        this.progressFill.style.width = `${pct}%`;

        this.timeReadout.textContent = `${clip.title} · ${fmtSec(cur)} / ${fmtSec(dur)}`;
    }

    _syncControlStates() {
        const playing = !this.video.paused && !this.video.ended;
        this.bigPlayOverlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放";
        this.muteBtn.textContent = this.video.muted ? "声音: 静音" : "声音: 开";
    }

    _syncAmbilightTimer() {
        const playing = !this.video.paused && !this.video.ended;
        if (!playing || window.innerWidth <= 768) {
            if (this._ambiTimer) {
                clearInterval(this._ambiTimer);
                this._ambiTimer = null;
            }
            return;
        }
        if (!this._ambiTimer) {
            this._ambiTimer = setInterval(() => {
                if (!this.video.paused && !this.video.ended && this.video.readyState >= 2) {
                    try {
                        this.ambiCtx.drawImage(this.video, 0, 0, 64, 36);
                    } catch (_) {}
                }
            }, 110);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__OMNI_DOC_APP__ = new JinmingPreviewCinema();
});
