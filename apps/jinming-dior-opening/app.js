/**
 * apps/jinming-dior-opening/app.js
 * 金鸣 43 年 · 第三段《金鸣起源篇》与第四段《成长与远行篇》全真迹重制版 & 一至四段 11 分 19 秒总片工作台 (v1.5.0)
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
    { index: 1, startSec: 0.0,  endSec: 11.4, title: "第二段第 1 幕 · 胭脂路老洋楼与高定旗舰双店", vo: "到今天为止，金鸣已经有两家店铺，", transition: "胭脂路二层小洋楼「金鸣服饰」由怀旧档案银盐渐入暖金日光，叠化至现代高定门头与手工镊子绣金珠" },
    { index: 2, startSec: 11.4, endSec: 18.0, title: "第二段第 2 幕 · 廿八位超25至30年工艺老师傅", vo: "培养了二十三名工艺超三十年的师傅，五名工艺超二十五年的师傅，", transition: "老工坊暖黄吊灯下四位老师傅执木弯尺手工画版、飞针缝制锦缎旗袍历史纪实影像" },
    { index: 3, startSec: 18.0, endSec: 30.3, title: "第二段第 3 幕 · 万千家人与婚嫁旗袍高级礼服群像", vo: "服务了四万三千多人次，婚嫁旗袍每年九十家，长期合作的高级工作服九家，以及全国五家深度合作的商家。", transition: "金鸣沙龙16位中外模特与客户身着朱红婚嫁旗袍、织金礼服及高定西装礼服16:9宽画幅缓慢拉远" },
    { index: 4, startSec: 30.3, endSec: 50.8, title: "第二段第 4 幕 · 90年代老窗画粉与深夜脚踏车苦守", vo: "在这个时代来说的话，金鸣这四十三年来真是有点想笑，我们真是日拱一卒，一步步地在向前走着。但是即使是这样，其实我们也做得很难。", transition: "老汉正街木窗前老师傅执画粉打版，1.3s暖金叠化至雨夜铜台灯下老式脚踏缝纫机与铸铁熨斗微光" },
    { index: 5, startSec: 50.8, endSec: 72.1, title: "第二段第 5 幕 · 流水线万件时代 vs 43年满墙牛皮纸版", vo: "当然，这个时代是个高节奏和产出的年代，有的品牌已经流水化作业，日生产万件；而我们就用了四十三年的时间，足足的四十三年的时间，来做好两家店，服务好我们的客户。", transition: "窗外冷调高速服装流水线与案头静守纸版铜顶针强烈对照，化入满墙43年客订牛皮纸版与白发师傅试身理领" },
    { index: 6, startSec: 72.1, endSec: 102.0, title: "第二段第 6 幕 · 枫林秋水镜湖倒影与天惠莞尔一笑", vo: "这一切都是为什么呢？我儿子常问我：“老妈，你这每天累得跟个驴似的，为啥还笑得跟个傻子似的？”我听了莞尔一笑。其实这真是一条很难走的路，也就是很难走，我们一走就是四十三年！为什么？其实也很简单。", transition: "丁天惠紫衣立于秋水红枫镜湖全景，随“莞尔一笑”叠化推近至暖阳红枫人物真迹特写留白渐隐" },
];

const PART3_CHAPTERS = [
    { index: 1, startSec: 0.0,   endSec: 6.8,    title: "第三段第 1 幕 · 首镜即起旁白：故乡青林寺谜语村牌坊、山顶亭与美丽新貌", vo: "这是我从家乡来到武汉做的第一个事情。", transition: "0.55s 首镜即同步响起温润旁白：青林寺「青林谜镇」4K牌坊 → 山顶飞檐古亭 → 谜语村白墙黛瓦新貌" },
    { index: 2, startSec: 6.8,   endSec: 19.65,  title: "第三段第 2 幕 · 悬浮底框老照片：老家老宅红衣照、童年双辫照与 1983 东湖初到武汉", vo: "之后我也做过饭店，生意特别好；也做过副食店，很安逸。", transition: "博物馆亚麻鎏金底框 + 2.5D 物理投影悬浮视差：老家老房子合照 → 国营红花照相童年双麻花辫照 → 「1983武汉东湖」左一天惠四人合影" },
    { index: 3, startSec: 19.65, endSec: 38.6,   title: "第三段第 3 幕 · 悬浮底框新婚开店照 & 胭脂路 3 号无牌九平米小铺街边案板", vo: "但是最终，我还是回头用我与先生自有的那个九平米的门面，做了一家服装店——那个时候应该叫裁缝店，店铺太小，案板都是摆在外面的。但是无论是服装店也好，裁缝店也罢，我们那个时候还没有什么品牌之类的概念，", transition: "悬浮底框呈现丁天惠与吕仁民新婚开店黑白老照片，叠化至按胭脂路3号实景地理位置复原的 80 年代无名九平米青砖木门小裁缝铺与屋檐外木案板（年轻夫妻真容打版）" },
    { index: 4, startSec: 38.6,  endSec: 51.61,  title: "第三段第 4 幕 · 悬浮底框老照片：刚到武汉穿旗袍在黄鹤楼留影（左一天惠）", vo: "我希望能打造出一系列的衣服，让自己变美，让身边的人变美就很好；但是那个时候没有实力，所以就做了一家。", transition: "去反光真迹老照片立体悬浮于胡桃亚麻底框之上：年轻天惠（左一）身着棕色白花旗袍立于黄鹤楼前，呼应“让自己变美，让身边的人变美”" },
    { index: 5, startSec: 51.61, endSec: 72.17,  title: "第三段第 5 幕 · 80 年代胭脂路 3 号老街原貌与右侧半遮黄鹤楼", vo: "也正好的是，我们的门面是在胭脂路，是黄鹤楼下有名的定制一条街。这条街我们开始做的时候，也没有几家是做裁缝的，哈哈，现在想起来还真是。", transition: "纯正八十年代武昌胭脂路老街风貌（木板门、晾衣竹竿、二八自行车、右侧屋檐下唯一一张木案板），右侧青砖屋顶后方露出被遮挡一半的黄鹤楼飞檐" },
    { index: 6, startSec: 72.17, endSec: 115.46, title: "第三段第 6 幕 · 吕仁民父子相传 & 悬浮黑白老照片「粮道街吕鸿发裁记」", vo: "而且也是冥冥之中的缘分，就不得不说到我的先生吕仁民：裁缝出身，父亲也是武昌城小有名气的裁缝；先生的爷爷吕念衡先生，那是那个年代武昌城很有名头的裁缝，那个时候在粮道街上有一家“吕鸿发”裁记——我想这也是我们金鸣最早的渊源了。要是把这个也讲进来，估计又是一个篇章了，再开一个篇章慢慢再续。", transition: "吕仁民年轻真容与融合父亲神态的老裁缝执剪相传 → 悬浮底框呈现老武昌历史照与粮道街唯一右侧主匾「吕鸿发裁记」黑白历史照片 → 传世纸版手札" },
    { index: 7, startSec: 115.46,endSec: 150.30, title: "第三段第 7 幕 · 悬浮底框一家三口合照 & 大雪街角五岁吕晶真容「金鸣」诞生", vo: "回到金鸣，做裁缝的第二年，我和先生生下我们的宝宝，叫做吕晶。在娃儿五岁那年，一个大雪纷飞的傍晚，案板依然在街角，案板下娃儿红着脸嘻嘻笑。娃儿他叫吕晶，索性二位先生各取一个字，金（晶）鸣（民）由此诞生了！", transition: "悬浮底框呈现丁天惠、吕仁民与襁褓吕晶一家三口黑白合照，叠化至五岁大雪傍晚街角木案板：丁天惠与吕仁民真容相视欢笑，案板下五岁吕晶（按童年照真容还原）红脸嘻嘻笑" },
];

const PART4_CHAPTERS = [
    { index: 1, startSec: 0.0,    endSec: 35.59,  title: "第四段第 1 幕 · 吕仁民丁天惠真容夜灯缝纫 & 骑两轮嘉陵摩托驰骋长江一桥", vo: "做衣服的开始几年，先生在外面接活，回家打版、缝纫，我引线手工。依稀还记得那个时候，我们连锁边机都没有，先生就会骑着他的摩托车，带着我走一桥去对面的汉正街加工。在桥上奔驰的感觉，像极了自由；风吹在耳边，一桥的广阔，让我对未来充满着希望和期待！", transition: "按吕仁民与丁天惠真容还原夜灯下打版引线，叠化至老长江大桥桥头堡与红色两轮「嘉陵」摩托车落日迎风奔驰" },
    { index: 2, startSec: 35.59,  endSec: 101.69, title: "第四段第 2 幕 · 身着旗袍的丁天惠展开团花锦缎 & 石奶奶孙女一家真迹合照", vo: "而恰恰是这前几年的坚持，我们也遇到了很好的机缘，最特别有两件事让我记忆犹新。第一件事，我们有一位邻居石奶奶，在我心里，她是大家闺秀的典范。她的外孙女从国外回来，找到我们想做一些传统的服饰；当我拿出古典团花的面料时，一下子就吸引到了她们，我们旋即给她们做了全家福……而我的心，却是在这一刻意识到：咱们老祖宗的审美志趣，还有服装给人带来的愉悦与归属感。", transition: "身着雅致旗袍的丁天惠为石奶奶与外孙女展开古典团花织锦，无缝叠化入挂在金鸣墙上的石奶奶孙女一家五口中式团花全家福真迹" },
    { index: 3, startSec: 101.69, endSec: 174.10, title: "第四段第 3 幕 · 老铺门前赠予红色过年棉袄、留法归来与大使制衣", vo: "第二件事情，是源自一份善念。那是一个年前的下午，一位清秀的女孩在我们店里“不小心”带走了一件衣服……我拿起衣服整齐地叠好，放在她的手上，送她远去。十几年后，忽然之间，一个身影再次出现在我们的铺子里——她回来了，带着法国的时装和资讯！通过她，我们慢慢也开启了我们的国际视野，也有幸为驻外大使做衣服。", transition: "延续第三段尾声青砖木窗老铺形象：丁天惠将整齐叠好的红色过年新棉袄递给清秀女孩，时空叠化至十余年后女孩携巴黎样册回到工坊与丁天惠重逢" },
    { index: 4, startSec: 174.10, endSec: 228.90, title: "第四段第 4 幕 · 年轻姑娘求学留守四十年 & 先生汉正街婉拒办厂", vo: "也是在那些年，一位美丽的小姑娘出现在我眼前，她说：“我也很喜欢做衣服，你们还要人不？”这一留，就是四十年。当年我还依稀记得，隔三差五地就有厂里的人请我先生回去做打版师傅……当时的汉正街人声鼎沸，先生的发小想跟他一起开个厂；先生一度非常为难，最后还是婉拒了，因为他知道，做衣服这件事情，不只是赚钱那么简单。", transition: "铺门晨光中年轻时的丁天惠笑迎求学小姑娘、身后年轻姑娘们踏机缝纫，叠化至汉正街布市先生婉拒发小开厂坚守定制初心" },
    { index: 5, startSec: 228.90, endSec: 268.05, title: "第四段第 5 幕 · 胭脂路原照去电线净街精修 & 二层小洋楼「绿墙 → 白墙」变迁", vo: "后来，因为我们这条定制的街道越来越出名，来做布匹生意的、做裁缝的多了起来。街道顺应形势，把整条街都粉刷一新，特地把以前的一栋二层小洋楼留给了我们，希望我们作为领头羊，带着大家一起干。其实我真没有什么别的想法，我就是单纯地喜欢，也就欣然接受——反正是做衣服就好！", transition: "100% 保留上传实拍原建筑去电线杂车净街优化的「胭脂山衣坊」与胭脂路骑楼，接二层小洋楼「金鸣服饰」早期绿墙真迹叠化至如今白墙真迹" },
    { index: 6, startSec: 268.05, endSec: 300.03, title: "第四段第 6 幕 · 武汉时装周实拍大秀 & 法国时装周与巴黎杜乐丽花园真迹现场", vo: "再往后，我们组织团队去香港学习，也先后受邀走进迪奥，登上武汉时装周、上海外滩定制周与武汉静态展，更与纺织大学的教授携手合作，受邀远赴法国巴黎杜乐丽花园参展，让东方定制走向更大的舞台。", transition: "融入《秀2021》武汉时装周金龙鱼尾旗袍、手绘牡丹大秀与丁天惠捧花谢幕实拍视频，接法国时装周巴黎展位试衣与杜乐丽花园真迹合影" },
    { index: 7, startSec: 300.03, endSec: 364.72, title: "第四段第 7 幕 · 丁天惠与新中式时髦闺蜜茶叙 & 汉街「金鸣生活馆」开业走秀实拍", vo: "一路走来，我们的客户也都很好，许多客户都成了我的闺蜜。与我最早相识的，是一位恩施的土家族美丽女士……索性，我们就在汉街置办了一处清闲的所在，“金鸣生活馆”就这样成立了——一个两层的门面，只希望大家能安安静静地欣赏和挑选，得一份从容与自在。这，就是我们的第二家店。", transition: "丁天惠如今真容与身着新中式华服的50余岁时髦闺蜜茶席交心 → 汉街新店珠绣门头 → 汉街生活馆开业剪彩与两层纯白拱廊沙龙走秀实拍从容收尾" },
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
        index: 20 + i,
        startSec: Math.round((303.24 + c.startSec) * 10) / 10,
        endSec: Math.round((303.24 + c.endSec) * 10) / 10,
        title: c.title,
        vo: c.vo,
        transition: c.transition,
    })),
];

const EDITIONS = {
    part3: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part3_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part3_poster.webp",
        durationSec: 150.30,
        downloadName: "金鸣43年_第三段v1.6首镜起旁白_7张老照片博物馆悬浮底框版_含字幕.mp4",
        downloadLabel: "⬇ 下载当前选中：第三段悬浮底框版 (.MP4 02:30)",
        pill: "点击有声播放 · 最新第三段《金鸣起源篇：首镜即起旁白 + 7张历史老照片博物馆立体悬浮底框版》（02:30）",
        chapters: PART3_CHAPTERS,
    },
    part4: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part4_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part4_poster.webp",
        durationSec: 364.72,
        downloadName: "金鸣43年_第四段全真迹重制版_一桥嘉陵摩托_石奶奶全家福_时装周与汉街开业实拍_含字幕.mp4",
        downloadLabel: "⬇ 下载当前选中：重制第四段 (.MP4 06:05)",
        pill: "点击有声播放 · 全真迹重制第四段《成长与远行篇：一桥嘉陵摩托、石奶奶团花全家福、武汉/法国时装周与汉街开业实拍》（06:05）",
        chapters: PART4_CHAPTERS,
    },
    tetralogy: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part1_2_3_4_combined.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 667.96,
        downloadName: "金鸣43年_第一至四段无缝连播总片_含第三段首镜旁白悬浮底框版与第四段真迹版_11m08s.mp4",
        downloadLabel: "⬇ 下载当前选中：一至四段连播总片 (.MP4 11:08)",
        pill: "点击有声播放 · 第一+二+三(首镜旁白·悬浮底框)+四(真迹重制)无缝连播总片（11:08 完整史诗版）",
        chapters: TETRALOGY_CHAPTERS,
    },
    part2: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part2_180cpm.mp4",
        poster: "/apps/jinming-dior-opening/assets/part2_poster.webp",
        durationSec: 101.94,
        downloadName: "金鸣43年_第二段_日拱一卒历史资料版_含字幕.mp4",
        downloadLabel: "⬇ 下载当前选中：第二段历史版 (.MP4 01:42)",
        pill: "点击有声播放 · 第二段《日拱一卒的 43 年 · 历史资料版》（180字/分 · 01:42）",
        chapters: PART2_CHAPTERS,
    },
    part1: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_opening_4k_master.mp4",
        poster: "/apps/jinming-dior-opening/assets/cover.webp",
        durationSec: 54.0,
        downloadName: "金鸣43年_第一段苍柏园开场_4K超清含字幕版.mp4",
        downloadLabel: "⬇ 下载当前选中：第一段 4K 开场 (.MP4 00:54)",
        pill: "点击有声播放 · 第一段《苍柏园寻归开场》（3840×2160 真 4K · 00:54）",
        chapters: PART1_CHAPTERS,
    },
    part3clean: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part3_clean_hd.mp4",
        poster: "/apps/jinming-dior-opening/assets/part3_poster.webp",
        durationSec: 150.30,
        downloadName: "金鸣43年_第三段v1.6首镜起旁白_老照片悬浮底框版_无字幕纯净版.mp4",
        downloadLabel: "⬇ 下载当前选中：第三段无字净版 (.MP4 02:30)",
        pill: "点击有声播放 · 第三段（首镜起旁白 + 老照片立体悬浮底框）无字幕纯净剪辑版（02:30）",
        chapters: PART3_CHAPTERS,
    },
    part4clean: {
        url: "/apps/jinming-dior-opening/assets/jinming_dior_part4_clean_hd.mp4",
        poster: "/apps/jinming-dior-opening/assets/part4_poster.webp",
        durationSec: 364.72,
        downloadName: "金鸣43年_第四段真迹重制版_无字幕纯净画面加配音版.mp4",
        downloadLabel: "⬇ 下载当前选中：第四段无字净版 (.MP4 06:05)",
        pill: "点击有声播放 · 第四段全真迹重制无字幕纯净剪辑版（含180字/分旁白与配乐 · 06:05）",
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
        this.dynamicDownloadLink = document.getElementById("dynamicCurrentDownloadLink");

        this.tabButtons = {
            part4: document.getElementById("tabPart4Btn"),
            part3: document.getElementById("tabPart3Btn"),
            tetralogy: document.getElementById("tabTetralogyBtn"),
            part2: document.getElementById("tabPart2Btn"),
            part1: document.getElementById("tabPart1Btn"),
            part3clean: document.getElementById("tabPart3CleanBtn"),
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

        this.mode = "part3";
        this.rate = 1.0;
        this.peaks = Array.from({ length: 160 }, (_, i) => 0.22 + 0.58 * Math.abs(Math.sin(i * 0.27 + Math.cos(i * 0.11))));

        this._renderChapters();
        this._bindEvents();
        this._syncDownloadBtn();
        this._syncUI();
    }

    _currentEdition() {
        return EDITIONS[this.mode] || EDITIONS.part3;
    }

    _syncDownloadBtn() {
        if (!this.dynamicDownloadLink) return;
        const ed = this._currentEdition();
        this.dynamicDownloadLink.href = ed.url;
        this.dynamicDownloadLink.setAttribute("download", ed.downloadName);
        this.dynamicDownloadLink.textContent = ed.downloadLabel;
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
        this._syncDownloadBtn();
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

class Hd4kGalleryController {
    constructor() {
        this.grid = document.getElementById("hd4kGrid");
        this.filterBar = document.getElementById("hd4kFilterBar");
        this.summaryBadge = document.getElementById("hd4kSummaryBadge");
        this.zipMeta = {
            p2: document.getElementById("zipMetaP2"),
            p3: document.getElementById("zipMetaP3"),
            p4: document.getElementById("zipMetaP4"),
        };

        this.lightbox = document.getElementById("hd4kLightbox");
        this.lbBackdrop = document.getElementById("hd4kLbBackdrop");
        this.lbImg = document.getElementById("hd4kLbImg");
        this.lbBadge = document.getElementById("hd4kLbBadge");
        this.lbTitle = document.getElementById("hd4kLbTitle");
        this.lbOpenRaw = document.getElementById("hd4kLbOpenRaw");
        this.lbDownload = document.getElementById("hd4kLbDownload");
        this.lbPrev = document.getElementById("hd4kLbPrev");
        this.lbNext = document.getElementById("hd4kLbNext");
        this.lbClose = document.getElementById("hd4kLbClose");

        this.items = [];
        this.visibleItems = [];
        this.filter = "all";
        this.lbIndex = 0;

        if (this.grid) {
            this._bindEvents();
            this._loadCatalog();
        }
    }

    _partLabel(item) {
        if (item.part === "p2") return `第二段 #${String(item.idx).padStart(2, "0")}`;
        if (item.part === "p3") return `第三段 #${String(item.idx).padStart(2, "0")}`;
        if (item.part === "p3_clean") return `第三段 · 无框精修 #${item.idx - 14}`;
        return `第四段 #${String(item.idx).padStart(2, "0")}`;
    }

    async _loadCatalog() {
        try {
            const resp = await fetch("/apps/jinming-dior-opening/assets/hd_4k/catalog.json");
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            this.items = Array.isArray(data.items) ? data.items : [];

            if (data.zips) {
                if (data.zips.p2 && this.zipMeta.p2) {
                    this.zipMeta.p2.textContent = `${data.zips.p2.count} 张 4K · ${data.zips.p2.sizeMB} MB`;
                }
                if (data.zips.p3 && this.zipMeta.p3) {
                    this.zipMeta.p3.textContent = `${data.zips.p3.count} 张 4K · ${data.zips.p3.sizeMB} MB`;
                }
                if (data.zips.p4 && this.zipMeta.p4) {
                    this.zipMeta.p4.textContent = `${data.zips.p4.count} 张 4K · ${data.zips.p4.sizeMB} MB`;
                }
            }
            this._renderGrid();
        } catch (err) {
            console.warn("Failed to load 4K catalog:", err);
        }
    }

    _renderGrid() {
        this.visibleItems = this.filter === "all"
            ? this.items
            : this.items.filter((it) => it.part === this.filter);

        if (this.summaryBadge) {
            this.summaryBadge.textContent = `当前展示 ${this.visibleItems.length} / ${this.items.length} 张 · 3840×2160 真 4K`;
        }

        const frag = document.createDocumentFragment();
        this.visibleItems.forEach((item, idx) => {
            const card = document.createElement("article");
            card.className = "hd4k-card";
            const badgeText = this._partLabel(item);

            card.innerHTML = `
                <div class="hd4k-thumb-wrap" title="点击放大检视 4K 超清原图">
                    <img src="${item.thumb}" alt="${item.title}" loading="lazy" decoding="async" />
                    <span class="hd4k-part-badge">${badgeText}</span>
                    <span class="hd4k-res-badge">${item.res} · 4K</span>
                </div>
                <div class="hd4k-card-body">
                    <h3 class="hd4k-card-title">${item.title}</h3>
                    <div class="hd4k-card-foot">
                        <span class="hd4k-size">${item.sizeMB} MB · 无黑边</span>
                        <div class="hd4k-btn-row">
                            <button class="btn btn-ghost btn-sm js-preview-4k" type="button">🔍 检视 4K</button>
                            <a class="btn btn-outline btn-sm" href="${item.url}" download="${item.cnName}">⬇ 下载原图</a>
                        </div>
                    </div>
                </div>
            `;

            const openFn = () => this._openLightbox(idx);
            card.querySelector(".hd4k-thumb-wrap").addEventListener("click", openFn);
            card.querySelector(".js-preview-4k").addEventListener("click", openFn);
            frag.appendChild(card);
        });
        this.grid.replaceChildren(frag);
    }

    _openLightbox(index) {
        if (!this.visibleItems.length || !this.lightbox) return;
        this.lbIndex = (index + this.visibleItems.length) % this.visibleItems.length;
        const item = this.visibleItems[this.lbIndex];
        this.lbImg.src = item.url;
        this.lbImg.alt = item.title;
        this.lbBadge.textContent = `${this._partLabel(item)} · ${item.res} (${item.sizeMB} MB)`;
        this.lbTitle.textContent = item.title;
        this.lbOpenRaw.href = item.url;
        this.lbDownload.href = item.url;
        this.lbDownload.setAttribute("download", item.cnName);
        this.lightbox.hidden = false;
    }

    _closeLightbox() {
        if (!this.lightbox) return;
        this.lightbox.hidden = true;
    }

    _bindEvents() {
        if (this.filterBar) {
            this.filterBar.querySelectorAll(".hd4k-filter-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    this.filter = btn.dataset.filter || "all";
                    this.filterBar.querySelectorAll(".hd4k-filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
                    this._renderGrid();
                });
            });
        }

        if (this.lbClose) this.lbClose.addEventListener("click", () => this._closeLightbox());
        if (this.lbBackdrop) this.lbBackdrop.addEventListener("click", () => this._closeLightbox());
        if (this.lbPrev) this.lbPrev.addEventListener("click", () => this._openLightbox(this.lbIndex - 1));
        if (this.lbNext) this.lbNext.addEventListener("click", () => this._openLightbox(this.lbIndex + 1));

        window.addEventListener("keydown", (ev) => {
            if (!this.lightbox || this.lightbox.hidden) return;
            if (ev.key === "Escape") this._closeLightbox();
            if (ev.key === "ArrowLeft") this._openLightbox(this.lbIndex - 1);
            if (ev.key === "ArrowRight") this._openLightbox(this.lbIndex + 1);
        });
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__DIOR_OPENING_STUDIO__ = new DiorOpeningStudio();
    window.__HD4K_GALLERY__ = new Hd4kGalleryController();
});
