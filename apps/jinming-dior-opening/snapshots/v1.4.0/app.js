/**
 * apps/jinming-dior-opening/app.js
 * 金鸣 43 年开场序章、日拱一卒篇、金鸣起源篇 & 成长与远行篇 · 迪奥工坊回忆叙事工作台 (v1.4.0)
 */
const PART1_CHAPTERS = [
    { index: 1, startSec: 0.0,  endSec: 8.3,  title: "开场第 1 幕 · 步入苍柏牌坊", vo: "各位，在视频前的金鸣的家人，大家好。", transition: "1.4s 暖金记忆柔光叠化：由步入古石牌坊缓缓切入竹影回忆" },
    { index: 2, startSec: 8.3,  endSec: 16.7, title: "开场第 2 幕 · 翠竹凝眸轻抚", vo: "今天很荣幸有这样的机缘，来给大家一起分享，这43年是怎么走过的。", transition: "剔除原片转头说话段，85mm 柔焦慢镜凝驻仰望微笑，化入林径" },
    { index: 3, startSec: 16.7, endSec: 25.4, title: "开场第 3 幕 · 林径沉思回望", vo: "埋头做了43个年头，今天回头再看，还真是有很多事情可以拿出来说说，", transition: "净空构图隐去手部纸巾，平稳跟随背影前行，暖阳渐起过渡至石阶" },
    { index: 4, startSec: 25.4, endSec: 34.6, title: "开场第 4 幕 · 逆光拾级追忆", vo: "也算是为自己回家的路做一份回忆，今天这是个好的机会，", transition: "丁达尔暖阳穿过枝叶洒向古亭檐角，以呼吸感金晖化入亭内空间" },
    { index: 5, startSec: 34.6, endSec: 44.0, title: "开场第 5 幕 · 步入古亭凭栏", vo: "一起来回顾金鸣43年回家的路，也是我天惠一条回家的路，", transition: "剔除中段指景闲聊，环绕跟拍凭栏驻足，柔和拉近至越肩远眺" },
    { index: 6, startSec: 44.0, endSec: 54.0, title: "开场第 6 幕 · 静望身心归处", vo: "也是我期望着的带着所有金鸣的家人，找到一条身心归处的路。", transition: "越肩静望湖畔秋杉与远塔，浮现「心回家的路」片名后接入第二段" },
];

const PART2_CHAPTERS = [
    { index: 1, startSec: 0.0,  endSec: 11.4, title: "第二段第 1 幕 · 胭脂路老洋楼与高定旗舰双店", vo: "到今天为止，金鸣已经有两家店铺，", transition: "参考图#03/#04胭脂路二层小洋楼「金鸣服饰」由怀旧档案银盐渐入暖金日光，叠化至参考图#05金鸣现代高定门头与手工镊子绣金珠" },
    { index: 2, startSec: 11.4, endSec: 18.0, title: "第二段第 2 幕 · 廿八位超25至30年工艺老师傅", vo: "培养了二十三名工艺超三十年的师傅，五名工艺超二十五年的师傅，", transition: "老工坊暖黄吊灯下四位老师傅执木弯尺手工画版、飞针缝制锦缎旗袍历史纪实影像" },
    { index: 3, startSec: 18.0, endSec: 30.3, title: "第二段第 3 幕 · 万千家人与婚嫁旗袍高级礼服群像", vo: "服务了四万三千多人次，婚嫁旗袍每年九十家，长期合作的高级工作服九家，以及全国五家深度合作的商家。", transition: "参考图#02金鸣沙龙16位中外模特与客户身着朱红婚嫁旗袍、织金礼服及高定西装礼服16:9宽画幅缓慢拉远" },
    { index: 4, startSec: 30.3, endSec: 50.8, title: "第二段第 4 幕 · 90年代老窗画粉与深夜脚踏车苦守", vo: "在这个时代来说的话，金鸣这四十三年来真是有点想笑，我们真是日拱一卒，一步步地在向前走着。但是即使是这样，其实我们也做得很难。", transition: "老汉正街木窗前老师傅执画粉打版，1.3s暖金叠化至雨夜铜台灯下老式脚踏缝纫机与铸铁熨斗微光" },
    { index: 5, startSec: 50.8, endSec: 72.1, title: "第二段第 5 幕 · 流水线万件时代 vs 43年满墙牛皮纸版", vo: "当然，这个时代是个高节奏和产出的年代，有的品牌已经流水化作业，日生产万件；而我们就用了四十三年的时间，足足的四十三年的时间，来做好两家店，服务好我们的客户。", transition: "窗外冷调高速服装流水线与案头静守纸版铜顶针强烈对照，化入满墙43年客订牛皮纸版与白发师傅试身理领" },
    { index: 6, startSec: 72.1, endSec: 102.0, title: "第二段第 6 幕 · 枫林秋水镜湖倒影与天惠莞尔一笑", vo: "这一切都是为什么呢？我儿子常问我：“老妈，你这每天累得跟个驴似的，为啥还笑得跟个傻子似的？”我听了莞尔一笑。其实这真是一条很难走的路，也就是很难走，我们一走就是四十三年！为什么？其实也很简单。", transition: "参考图#01丁天惠紫衣立于秋水红枫镜湖全景，随“莞尔一笑”叠化推近至暖阳红枫人物真迹特写留白渐隐" },
];

const PART3_CHAPTERS = [
    { index: 1, startSec: 0.0,   endSec: 14.1,   title: "第三段第 1 幕 · 初到武汉的烟火岁月", vo: "这是我从家乡来到武汉做的第一个事情。之后我也做过饭店，生意特别好；也做过副食店，很安逸。", transition: "80年代初武昌老街晨雾与长江大桥远影，热气腾腾的竹笼早点铺与安逸的邻里副食玻璃罐柜台缓缓横移" },
    { index: 2, startSec: 14.1,  endSec: 31.4,   title: "第三段第 2 幕 · 九平米门面与摆在街边的木案板", vo: "但是最终，我还是回头用我与先生自有的那个九平米的门面，做了一家服装店——那个时候应该叫裁缝店，店铺太小，案板都是摆在外面的。", transition: "1.3s暖金叠化至九平米青砖木门小铺，屋内仅容一台脚踏缝纫机，年轻夫妻并肩在屋檐外石板街木案板上画粉裁布" },
    { index: 3, startSec: 31.4,  endSec: 52.5,   title: "第三段第 3 幕 · 让身边人变美的朴素初心", vo: "但是无论是服装店也好，裁缝店也罢，我们那个时候还没有什么品牌之类的概念，我希望能打造出一系列的衣服，让自己变美，让身边的人变美就很好；但是那个时候没有实力，所以就做了一家。", transition: "午后暖阳铺门木立镜前，年轻女裁缝为邻里姑娘试穿新裁枣红上衣，众人端详微笑" },
    { index: 4, startSec: 52.5,  endSec: 73.2,   title: "第三段第 4 幕 · 黄鹤楼下胭脂路最早的街边案板", vo: "也正好的是，我们的门面是在胭脂路，是黄鹤楼下有名的定制一条街。这条街我们开始做的时候，也没有几家是做裁缝的，哈哈，现在想起来还真是。", transition: "远眺晨雾金晖中的黄鹤楼飞檐，寂静青石板胭脂路梧桐树下唯有一张裁缝木案板静立街边" },
    { index: 5, startSec: 73.2,  endSec: 117.6,  title: "第三段第 5 幕 · 先生吕仁民世家与粮道街「吕鸿发裁记」", vo: "而且也是冥冥之中的缘分，就不得不说到我的先生吕仁民：裁缝出身，父亲也是武昌城小有名气的裁缝；先生的爷爷吕念衡先生，那是那个年代武昌城很有名头的裁缝，那个时候在粮道街上有一家“吕鸿发”裁记——我想这也是我们金鸣最早的渊源了。要是把这个也讲进来，估计又是一个篇章了，再开一个篇章慢慢再续。", transition: "老武昌木院父子执铁剪相传，叠化至粮道街青石板「吕鸿发裁记」金字黑匾与油灯裁衣，收束于线装纸版手札与圆框铜镜留白" },
    { index: 6, startSec: 117.6, endSec: 150.95, title: "第三段第 6 幕 · 宝宝吕晶与大雪街角案板下「金鸣」诞生", vo: "回到金鸣，做裁缝的第二年，我和先生生下我们的宝宝，叫做吕晶。在娃儿五岁那年，一个大雪纷飞的傍晚，案板依然在街角，案板下娃儿红着脸嘻嘻笑。娃儿他叫吕晶，索性二位先生各取一个字，金（晶）鸣（民）由此诞生了！", transition: "灯下轻拥新生儿吕晶，叠化至1988大雪傍晚昏黄路灯下街角木案板，五岁娃儿在案板下冻红小脸嘻嘻欢笑，父母相视而笑定格「金鸣」诞生" },
];

const PART4_CHAPTERS = [
    { index: 1, startSec: 0.0,    endSec: 35.59,  title: "第四段第 1 幕 · 夫妻灯下缝纫与一桥摩托车迎风奔驰", vo: "做衣服的开始几年，先生在外面接活，回家打版、缝纫，我引线手工。依稀还记得那个时候，我们连锁边机都没有，先生就会骑着他的摩托车，带着我走一桥去对面的汉正街加工。在桥上奔驰的感觉，像极了自由；风吹在耳边，一桥的广阔，让我不禁对未来充满着希望和期待！", transition: "夜灯下夫妻打版引线，1.3s叠化至落日金晖中的武汉长江大桥一桥桥面，年轻夫妻骑摩托迎着江风自由驰骋向汉正街" },
    { index: 2, startSec: 35.59,  endSec: 101.69, title: "第四段第 2 幕 · 大家闺秀石奶奶与古典团花全家福", vo: "而恰恰是这前几年的坚持，我们也遇到了很好的机缘，最特别有两件事让我记忆犹新。第一件事，我们有一位邻居石奶奶，在我心里，她是大家闺秀的典范。她的外孙女从国外回来，找到我们想做一些传统的服饰；当我拿出古典团花的面料时，一下子就吸引到了她们，我们旋即给她们做了全家福……而我的心，却是在这一刻意识到：咱们老祖宗的审美志趣，还有服装给人带来的愉悦、带来的归属感。", transition: "暖阳木案展开古典团花织锦面料令石奶奶与海归外孙女倾心，叠化至中式厅堂全家身着合身传统华服神气喜悦的全家福" },
    { index: 3, startSec: 101.69, endSec: 174.10, title: "第四段第 3 幕 · 年前下午的一份善念、留法归来与大使制衣", vo: "第二件事情，是源自一份善念。那是一个年前的下午，一位清秀的女孩在我们店里“不小心”带走了一件衣服……我拿起衣服整齐地叠好，放在她的手上，送她远去。十几年后，忽然之间，一个身影再次出现在我们的铺子里——她回来了，带着法国的时装和资讯！通过她，我们慢慢也开启了我们的国际视野，也有幸为驻外大使做衣服。", transition: "冬日年前黄昏铺门前将叠好的新衣温柔递给清秀女孩，1.3s时空叠化至十余年后女孩携巴黎时装样册重逢工坊与外交礼服立裁" },
    { index: 4, startSec: 174.10, endSec: 228.90, title: "第四段第 4 幕 · 四十年相伴初心与先生汉正街婉拒开厂", vo: "也是在那些年，一位美丽的小姑娘出现在我眼前，她说：“我也很喜欢做衣服，你们还要人不？”这一留，就是四十年。当年我还依稀记得，隔三差五地就有厂里的人请我先生回去做打版师傅……当时的汉正街人声鼎沸，先生的发小想跟他一起开个厂；先生一度非常为难，最后还是婉拒了，因为他知道，做衣服这件事情，不只是赚钱那么简单。", transition: "铺门晨光中小姑娘满怀热爱求学留守四十年，叠化至90年代人声鼎沸的汉正街布市，先生向发小拱手婉拒开厂坚守定制初心" },
    { index: 5, startSec: 228.90, endSec: 268.05, title: "第四段第 5 幕 · 胭脂路粉刷焕新与留给金鸣的二层小洋楼", vo: "后来，因为我们这条定制的街道越来越出名，来做布匹生意的、做裁缝的多了起来。街道顺应形势，把整条街都粉刷一新，特地把以前的一栋二层小洋楼留给了我们，希望我们作为领头羊，带着大家一起干。其实我真没有什么别的想法，我就是单纯地喜欢，也就欣然接受——反正是做衣服就好！", transition: "粉刷焕新、裁缝云集的胭脂路定制街景，叠化至真实历史资料照片：花篮锦簇的胭脂路二层小洋楼「金鸣服饰」" },
    { index: 6, startSec: 268.05, endSec: 300.03, title: "第四段第 6 幕 · 香港研学、受邀迪奥、外滩与巴黎杜乐丽花园展", vo: "再往后，我们组织团队去香港学习，也先后受邀走进迪奥，登上武汉时装周、上海外滩定制周与武汉静态展，更与纺织大学的教授携手合作，受邀远赴法国巴黎杜乐丽花园参展，让东方定制一步步走向更大的舞台。", transition: "由香港、迪奥与上海外滩高定秀场聚光灯，叠化至法国巴黎杜乐丽花园展馆内与纺织大学教授共创的东方高定华服展陈" },
    { index: 7, startSec: 300.03, endSec: 364.72, title: "第四段第 7 幕 · 恩施土家族闺蜜建言与汉街二层「金鸣生活馆」", vo: "一路走来，许多客户都成了我的闺蜜。与我最早相识的是一位恩施的土家族美丽女士——刚认识她时还是一名小护士，如今已是医院副院长了。她对我说：“要不你再寻觅一处安静的所在？也希望身心能得到安静。”……索性，我们就在汉街置办了一处清闲的所在，“金鸣生活馆”就这样成立了——一个两层的门面，只希望大家能安安静静地欣赏和挑选，得一份从容与自在。这，就是我们的第二家店。", transition: "茶席暖阳下与恩施闺蜜静语交心，叠化至汉街两层「JINMING 金鸣生活馆」实景门头与静谧人字拼地板华服沙龙空间从容收尾" },
];

const TETRALOGY_CHAPTERS = [
    ...PART1_CHAPTERS,
    ...PART2_CHAPTERS.map((c, i) => ({
        index: 7 + i,
        startSec: Math.round((53.0 + c.startSec) * 10) / 10,
        endSec: Math.round((53.0 + c.endSec) * 10) / 10,
        title: c.title,
        vo: c.vo,
        transition: c.transition,
    })),
    ...PART3_CHAPTERS.map((c, i) => ({
        index: 13 + i,
        startSec: Math.round((153.94 + c.startSec) * 10) / 10,
        endSec: Math.round((153.94 + c.endSec) * 10) / 10,
        title: c.title,
        vo: c.vo,
        transition: c.transition,
    })),
    ...PART4_CHAPTERS.map((c, i) => ({
        index: 19 + i,
        startSec: Math.round((303.88 + c.startSec) * 10) / 10,
        endSec: Math.round((303.88 + c.endSec) * 10) / 10,
        title: c.title,
        vo: c.vo,
        transition: c.transition,
    })),
];

const EDITIONS = {
    part4: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part4_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part4_poster.webp",
        durationSec: 364.72,
        pill: "点击有声播放 · 第四段《成长与远行篇：一桥摩风、两桩善缘、胭脂路洋楼与汉街生活馆》（180字/分女性融合声线 · 06:05）",
        chapters: PART4_CHAPTERS,
    },
    tetralogy: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part1_2_3_4_combined.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 668.60,
        pill: "点击有声播放 · 第一+二+三+四段无缝连播总片（苍柏园开场 + 日拱一卒 + 金鸣起源 + 成长与远行 · 11:09）",
        chapters: TETRALOGY_CHAPTERS,
    },
    part3: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part3_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part3_poster.webp",
        durationSec: 150.95,
        pill: "点击有声播放 · 第三段《金鸣起源篇：九平米门面与大雪中金鸣诞生》（180字/分女性融合声线 · 02:31）",
        chapters: PART3_CHAPTERS,
    },
    part2: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part2_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part2_poster.webp",
        durationSec: 101.94,
        pill: "点击有声播放 · 第二段《日拱一卒的 43 年 · 历史资料版》（180字/分女性融合声线 · 01:42）",
        chapters: PART2_CHAPTERS,
    },
    part1: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_opening_4k_master.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 54.0,
        pill: "点击有声播放 · 第一段《苍柏园寻归开场》（3840×2160 真 4K · 00:54）",
        chapters: PART1_CHAPTERS,
    },
    part4clean: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part4_clean_hd.mp4",
        poster: "/apps/jinming-dior-opening/assets/part4_poster.webp",
        durationSec: 364.72,
        pill: "点击有声播放 · 第四段无字幕纯净剪辑版（含180字/分旁白与配乐 · 06:05）",
        chapters: PART4_CHAPTERS,
    },
};

function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

class DiorOpeningStudio {
    constructor() {
        this.video = document.getElementById("openVideo");
        this.viewport = document.getElementById("videoViewport");
        this.overlay = document.getElementById("playOverlay");
        this.playPillText = document.getElementById("playPillText");

        this.tabButtons = {
            part4: document.getElementById("tabPart4Btn"),
            tetralogy: document.getElementById("tabTetralogyBtn"),
            part3: document.getElementById("tabPart3Btn"),
            part2: document.getElementById("tabPart2Btn"),
            part1: document.getElementById("tabPart1Btn"),
            part4clean: document.getElementById("tabPart4CleanBtn"),
        };

        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.restartBtn = document.getElementById("restartBtn");
        this.fullscreenBtn = document.getElementById("fullscreenBtn");
        this.timeReadout = document.getElementById("timeReadout");
        this.speedGroup = document.getElementById("speedGroup");
        this.chaptersGrid = document.getElementById("chaptersGrid");
        this.canvas = document.getElementById("waveCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.mode = "part4";
        this.rate = 1.0;
        this.peaks = Array.from({ length: 160 }, (_, i) => 0.22 + 0.58 * Math.abs(Math.sin(i * 0.27 + Math.cos(i * 0.11))));

        this._renderChapters();
        this._bindEvents();
        this._syncUI();
    }

    _currentEdition() {
        return EDITIONS[this.mode] || EDITIONS.part4;
    }

    _renderChapters() {
        const ed = this._currentEdition();
        const frag = document.createDocumentFragment();
        for (const ch of ed.chapters) {
            const card = document.createElement("article");
            card.className = "chap-card";
            card.dataset.idx = String(ch.index);
            card.innerHTML = `
                <div class="chap-meta">
                    <span>分镜 ${String(ch.index).padStart(2, "0")}</span>
                    <span>${fmtTime(ch.startSec)} – ${fmtTime(ch.endSec)}</span>
                </div>
                <h3 class="chap-title">${ch.title}</h3>
                <p class="chap-vo">“${ch.vo}”</p>
                <p class="chap-trans">🎞 故事转场：${ch.transition}</p>
            `;
            card.addEventListener("click", () => {
                this.video.preload = "auto";
                this.video.currentTime = ch.startSec;
                this.video.playbackRate = this.rate;
                this.video.play().catch(() => {});
            });
            frag.appendChild(card);
        }
        this.chaptersGrid.replaceChildren(frag);
    }

    _switchEdition(nextMode) {
        if (!EDITIONS[nextMode] || this.mode === nextMode) return;
        this.video.pause();
        this.mode = nextMode;
        const ed = this._currentEdition();

        for (const [k, btn] of Object.entries(this.tabButtons)) {
            if (btn) btn.classList.toggle("is-active", k === nextMode);
        }

        this.video.preload = "metadata";
        this.video.src = ed.url;
        this.video.poster = ed.poster;
        if (this.playPillText) {
            this.playPillText.textContent = ed.pill;
        }
        this._renderChapters();
        this.video.load();
        this._syncUI();
    }

    _togglePlay() {
        if (this.video.paused) {
            this.video.preload = "auto";
            this.video.playbackRate = this.rate;
            this.video.play().catch(() => {});
        } else {
            this.video.pause();
        }
    }

    _bindEvents() {
        for (const [k, btn] of Object.entries(this.tabButtons)) {
            if (btn) btn.addEventListener("click", () => this._switchEdition(k));
        }

        this.playPauseBtn.addEventListener("click", () => this._togglePlay());
        this.overlay.addEventListener("click", () => this._togglePlay());
        this.video.addEventListener("click", () => this._togglePlay());

        this.restartBtn.addEventListener("click", () => {
            this.video.preload = "auto";
            this.video.currentTime = 0;
            this.video.playbackRate = this.rate;
            this.video.play().catch(() => {});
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

        this.speedGroup.querySelectorAll(".speed-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.rate = Number(btn.dataset.rate) || 1.0;
                if ("preservesPitch" in this.video) this.video.preservesPitch = true;
                if ("webkitPreservesPitch" in this.video) this.video.webkitPreservesPitch = true;
                this.video.playbackRate = this.rate;
                this.speedGroup.querySelectorAll(".speed-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
            });
        });

        this.canvas.addEventListener("click", (ev) => {
            const ed = this._currentEdition();
            const rect = this.canvas.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : ed.durationSec;
            this.video.preload = "auto";
            this.video.currentTime = ratio * dur;
            this._syncUI();
        });

        this.video.addEventListener("play", () => this._syncUI());
        this.video.addEventListener("pause", () => this._syncUI());
        this.video.addEventListener("ended", () => this._syncUI());
        this.video.addEventListener("timeupdate", () => this._syncUI());
        this.video.addEventListener("loadedmetadata", () => this._syncUI());
        window.addEventListener("resize", () => this._syncUI());
    }

    _syncUI() {
        const ed = this._currentEdition();
        const playing = !this.video.paused && !this.video.ended;
        this.overlay.classList.toggle("is-playing", playing);
        this.playPauseBtn.textContent = playing ? "❚❚ 暂停" : "▶ 播放当前片";

        const dur = Number.isFinite(this.video.duration) && this.video.duration > 0 ? this.video.duration : ed.durationSec;
        const cur = this.video.currentTime || 0;
        const ratio = Math.max(0, Math.min(1, cur / Math.max(1, dur)));
        this.timeReadout.textContent = `${fmtTime(cur)} / ${fmtTime(Math.round(dur))}`;

        this._drawWaveform(ratio);

        let activeIdx = null;
        for (const ch of ed.chapters) {
            if (cur >= ch.startSec && cur <= ch.endSec) {
                activeIdx = ch.index;
            }
        }
        this.chaptersGrid.querySelectorAll(".chap-card").forEach((c) => {
            c.classList.toggle("is-active", activeIdx !== null && Number(c.dataset.idx) === activeIdx);
        });
    }

    _drawWaveform(progressRatio) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(260, Math.floor(this.canvas.clientWidth || 900));
        const cssH = Math.max(44, Math.floor(this.canvas.clientHeight || 54));
        if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
            this.canvas.width = cssW * dpr;
            this.canvas.height = cssH * dpr;
        }
        const ctx = this.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const n = this.peaks.length;
        const step = cssW / n;
        const barW = Math.max(2, step * 0.62);
        const midY = cssH * 0.5;
        const cutIdx = progressRatio * n;

        for (let i = 0; i < n; i++) {
            const amp = Math.max(0.08, Math.min(1, this.peaks[i]));
            const h = Math.max(4, amp * cssH * 0.84);
            const x = i * step + (step - barW) * 0.5;
            const y = midY - h * 0.5;
            ctx.fillStyle = i <= cutIdx ? "#ecd094" : "rgba(228, 191, 122, 0.23)";
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(x, y, barW, h, 2);
            } else {
                ctx.rect(x, y, barW, h);
            }
            ctx.fill();
        }
        ctx.restore();
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__DIOR_OPENING_STUDIO__ = new DiorOpeningStudio();
});
