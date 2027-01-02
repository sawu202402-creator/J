const ASSET_VER = "?v=1.2.0";

const SCENES = [
    {
        id: "bridge",
        tag: "图一 · 长江大桥与嘉陵摩托（4K）",
        name: "《夫妻骑嘉陵过武汉长江大桥》",
        meta: "原图视角&摩托比例 · 宽阔双向4车道 · 男士清瘦年轻化",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc5_bridge.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_bridge_pair.webp", label: "桥头堡与双向4车道宽桥面参考" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "骑车男士 · 80年代初清瘦年轻样貌" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "后座女士 · 24岁年轻化还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整长江大桥全景", origin: "50% 50%", scale: 1 },
            { id: "towers", label: "放大：左侧外移桥头堡与双向4车道宽桥面", origin: "55% 38%", scale: 2.0 },
            { id: "couple", label: "放大：嘉陵摩托夫妻原图朝向与清瘦五官", origin: "76% 43%", scale: 2.75 }
        ],
        editions: [
            {
                id: "sc5_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "图一 · 原图视角 + 双向4车道宽桥面 + 清瘦年轻夫妻（3840×2160）",
                title: "《夫妻骑嘉陵过武汉长江大桥》原图结构角度保留 · 双向4车道宽桥面 & 清瘦年轻换脸",
                file: `/apps/jinming-vintage-portraits/assets/sc5_bridge_01_80s_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_01_夫妻骑嘉陵过武汉长江大桥_双向4车道宽桥面_80年代柔焦胶片版_4K.jpg",
                shortName: "01 长江大桥 · 柔焦胶片主推",
                desc: "按导演反馈全面校准：① 100% 保留原图镜头视角、前景红嘉陵摩托位置比例及夫妻迎风向左前欢笑的原图朝向与神态；② 左侧重檐四角攒尖顶桥头堡外移至左侧临江人行道（含外挑半圆临江观景台），右侧打开宽阔通畅的双向 4 车道柏油桥面；③ 男士按 80 年代初 23 岁真迹清瘦骨相瘦脸年轻化，女士还原 24 岁年轻笑颜。"
            },
            {
                id: "sc5_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "图一 · 精细胶片颗粒版（3840×2160）",
                title: "《夫妻骑嘉陵过武汉长江大桥》精细胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc5_bridge_02_crisp_grain_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_01_夫妻骑嘉陵过武汉长江大桥_双向4车道宽桥面_精细胶片颗粒版_4K.jpg",
                shortName: "02 长江大桥 · 精细颗粒版",
                desc: "保留更清晰的桥头堡重檐线脚、宽阔双向 4 车道标线、雕花栏杆与嘉陵摩托夫妻眉眼细节，配以适度 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "snow",
        tag: "图二 · 雪夜街角夫妻（4K）",
        name: "《雪夜裁衣》原图低头朝向 · 路灯光影校准",
        meta: "严格保持原图低头看布料朝向 · 男士清瘦 · 女士左亮右暗路灯受光",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc1_snow.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "男士 · 80年代初清瘦年轻样貌" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "女士 · 24岁年轻化与雪夜路灯受光" }
        ],
        zooms: [
            { id: "full", label: "4K 完整雪夜全景", origin: "50% 50%", scale: 1 },
            { id: "couple", label: "放大：夫妻原图低头朝向与光影", origin: "54% 26%", scale: 2.35 },
            { id: "leftman", label: "放大：左一男士（清瘦低头裁衣神态）", origin: "49% 23%", scale: 3.0 },
            { id: "rightwoman", label: "放大：右一女士（低头朝向 & 左暖光右夜影）", origin: "63% 28%", scale: 3.0 }
        ],
        editions: [
            {
                id: "sc1_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "图二 · 原图低头朝向 + 女士雪夜路灯光影校准版（3840×2160）",
                title: "《雪夜裁衣》保持原图低头裁衣朝向 · 男士清瘦化 & 女士左暖光右暗影校准",
                file: `/apps/jinming-vintage-portraits/assets/sc1_snow_01_80s_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_02_雪夜裁衣_原图朝向与光影校准_80年代柔焦胶片版_4K.jpg",
                shortName: "03 雪夜裁衣 · 柔焦胶片主推",
                desc: "按导演意见精准修正：① 夫妻双人严格保持原图低头注视桌面剪刀与布料的头部朝向和专注微笑神态（不再抬头看镜头）；② 左一男士收窄脸颊更显清瘦年轻；③ 右一女士严格匹配左上方暖黄路灯单一主光源——仅左侧脸颊受暖琥珀色路灯照亮，右侧半脸自然融入冬夜深暖暗影。"
            },
            {
                id: "sc1_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "图二 · 精细胶片颗粒版（3840×2160）",
                title: "《雪夜裁衣》精细胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc1_snow_02_crisp_grain_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_02_雪夜裁衣_原图朝向与光影校准_精细胶片颗粒版_4K.jpg",
                shortName: "04 雪夜裁衣 · 精细颗粒版",
                desc: "保留更清晰的雪花、毛呢纹理与低头眉眼细节，叠加适度 80 年代银盐胶片颗粒。"
            }
        ]
    },
    {
        id: "lamp",
        tag: "图三 · 灯下画版缝衣（双版 4K）",
        name: "《灯下裁衣的夫妻》双人彻底换脸重塑",
        meta: "彻底抹除旧演员五官重塑 · 男士清瘦年轻 · 女士蓬松短卷发",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc2_lamp.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "左一画版男士 · 清瘦年轻骨相重塑" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "右一缝衣女士 · 24岁年轻骨相重塑" }
        ],
        zooms: [
            { id: "full", label: "4K 完整台灯工坊全景", origin: "50% 50%", scale: 1 },
            { id: "man", label: "放大：左一画版男士（彻底换脸 · 清瘦年轻）", origin: "44% 26%", scale: 2.5 },
            { id: "woman", label: "放大：右一穿针女士（彻底换脸 · 24岁微卷发）", origin: "82% 33%", scale: 2.5 }
        ],
        editions: [
            {
                id: "sc2_soft",
                tabLabel: "01 · 对应 4K-2 复古柔焦胶片版（主推）",
                badge: "图三 · 双人彻底换脸重塑 & 80年代柔焦胶片版（对应 4K-2 · 3840×2160）",
                title: "《灯下裁衣的夫妻》夫妻双人彻底换脸重塑（对应 4K-2 柔焦胶片版）",
                file: `/apps/jinming-vintage-portraits/assets/sc2_lamp_01_80s_soft_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_03_灯下裁衣的夫妻_4K-2_彻底换脸_80年代柔焦胶片版.jpg",
                shortName: "05 灯下夫妻 · 4K-2 柔焦胶片版",
                desc: "彻底清空原图旧 AI 演员五官与麻花辫残影后从零重塑：① 左一画版男士精准还原 80 年代初 24 岁清瘦利落骨相，保持原图低头看纸版的角度与专注微笑；② 右一缝衣女士精准还原 24 岁秀美鹅蛋脸、高挺鼻梁与 80 年代蓬松齐肩微卷发，保持原图低头穿针侧颜与捏针右手丝毫不动。"
            },
            {
                id: "sc2_crisp",
                tabLabel: "02 · 对应 4K 精细胶片颗粒版",
                badge: "图三 · 双人彻底换脸重塑 & 精细胶片颗粒版（对应 4K · 3840×2160）",
                title: "《灯下裁衣的夫妻》夫妻双人彻底换脸重塑（对应 4K 精细颗粒版）",
                file: `/apps/jinming-vintage-portraits/assets/sc2_lamp_02_fine_grain_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_03_灯下裁衣的夫妻_4K_彻底换脸_精细胶片颗粒版.jpg",
                shortName: "06 灯下夫妻 · 4K 精细颗粒版",
                desc: "对应《灯下裁衣的夫妻_4K》：双人五官彻底替换且男士清瘦年轻化，保留更高锐度与真实 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "alley",
        tag: "图四 · 雪巷一家三口（4K）",
        name: "《雪巷边的裁缝一家》双人彻底换脸+孩童补光",
        meta: "蹲姿夫妻彻底换脸（男士清瘦）· 保留原图俯身逗娃神态",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc3_alley.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "右侧蹲姿男士 · 清瘦年轻样貌重塑" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "中间蹲姿女士 · 24岁年轻样貌重塑" }
        ],
        zooms: [
            { id: "full", label: "4K 完整雪巷全景", origin: "50% 50%", scale: 1 },
            { id: "couple", label: "放大：蹲姿夫妻彻底换脸（清瘦年轻）", origin: "58% 50%", scale: 2.85 },
            { id: "boy", label: "放大：案下孩童（新冬衣 & 右侧受光）", origin: "23% 82%", scale: 2.75 }
        ],
        editions: [
            {
                id: "sc3_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "图四 · 蹲姿夫妻彻底换脸 + 孩童新衣补光主推版（3840×2160）",
                title: "《雪巷边的裁缝一家》蹲姿夫妻彻底换脸（男士清瘦）+ 孩童新冬衣受光修正",
                file: `/apps/jinming-vintage-portraits/assets/sc3_alley_01_80s_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_04_雪巷边的裁缝一家_彻底换脸_80年代柔焦胶片版_4K.jpg",
                shortName: "07 雪巷一家 · 柔焦胶片主推",
                desc: "彻底抹除原图旧五官与旧发辫后 1:1 原位重塑：① 右侧蹲姿男士替换为 24 岁清瘦利落真迹面容，中间蹲姿女士替换为 24 岁年轻蓬松微卷发真迹面容，100% 保持原图俯身向左下方看着孩子的慈爱欢笑角度；② 案下孩童换整洁枣红新冬衣并保持右脸温暖受光、左脸入影。"
            },
            {
                id: "sc3_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "图四 · 精细胶片颗粒版（3840×2160）",
                title: "《雪巷边的裁缝一家》精细胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc3_alley_02_crisp_grain_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_04_雪巷边的裁缝一家_彻底换脸_精细胶片颗粒版_4K.jpg",
                shortName: "08 雪巷一家 · 精细颗粒版",
                desc: "保留更清晰的雪巷砖墙、老摩托与一家三口五官细节，配以适度 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "father",
        tag: "图五 · 父子裁衣老胶片（4K）",
        name: "《父子裁衣的老胶片时光》21岁年轻小伙版",
        meta: "左一儿子年轻化至21岁清瘦小伙 · 零中年皱纹 · 保持低头学艺神态",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc4_father.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "左一儿子 · 年轻化至21岁清瘦小伙" }
        ],
        zooms: [
            { id: "full", label: "4K 完整老胶片全景", origin: "50% 50%", scale: 1 },
            { id: "leftman", label: "放大：左一儿子（21岁清瘦年轻小伙）", origin: "53% 20%", scale: 2.85 },
            { id: "pair", label: "放大：老父亲与20岁出头儿子同框", origin: "58% 28%", scale: 2.15 }
        ],
        editions: [
            {
                id: "sc4_sepia",
                tabLabel: "01 · 老胶片银盐柔焦颗粒主推版（4K）",
                badge: "图五 · 21岁清瘦年轻小伙换脸 & 80年代银盐主推版（3840×2160）",
                title: "《父子裁衣的老胶片时光》左一儿子年轻化至 21 岁清瘦小伙（80年代银盐胶片版）",
                file: `/apps/jinming-vintage-portraits/assets/sc4_father_01_sepia_80s_4k.jpg${ASSET_VER}`,
                beforeOverride: "/apps/jinming-vintage-portraits/assets/before_sc4_father.webp",
                downloadName: "金鸣_05_父子裁衣的老胶片时光_21岁年轻小伙版_80年代银盐胶片_4K.jpg",
                shortName: "09 父子老胶片 · 21岁小伙银盐版",
                desc: "按导演意见彻底消除中年沧桑感：结合先生 1983 年 20 岁出头真迹照片与五官骨相，将左一学艺儿子塑造为 21～22 岁清瘦紧致、无眼袋无皱纹的年轻小伙面容，100% 保持原图安静垂眸注视老父亲剪裁丝绸的谦逊神态与银盐老胶片颗粒质感。"
            },
            {
                id: "sc4_color",
                tabLabel: "02 · 附赠：牡丹丝绸 21 岁小伙暖金彩胶片版（4K）",
                badge: "图五 · 21岁清瘦年轻小伙暖金彩色胶片版（3840×2160）",
                title: "《剪刀下的深褐牡丹丝绸》21岁清瘦年轻小伙暖金彩胶片版",
                file: `/apps/jinming-vintage-portraits/assets/sc4_father_02_color_80s_4k.jpg${ASSET_VER}`,
                beforeOverride: "/apps/jinming-vintage-portraits/assets/before_sc4_color.webp",
                downloadName: "金鸣_05_剪刀下的深褐牡丹丝绸_21岁年轻小伙版_暖金彩胶片_4K.jpg",
                shortName: "10 父子裁衣 · 21岁小伙暖金彩版",
                desc: "同步将彩版《剪刀下的深褐牡丹丝绸》左一儿子重塑为 21～22 岁清瘦年轻小伙面容，配以 80 年代初暖金彩色胶片柔焦颗粒质感。"
            }
        ]
    },
    {
        id: "street",
        tag: "图六【新增】· 老街店前量布（4K）",
        name: "《老街店前量布的夫妻》原图朝向换脸",
        meta: "双人彻底换脸 · 男士清瘦年轻 · 100%保持原图低头量布朝向",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc8_street.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_man_0844.webp", label: "男士 · 80年代初清瘦年轻样貌" },
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_4746.webp", label: "女士 · 24岁年轻化还原" }
        ],
        zooms: [
            { id: "full", label: "4K 完整老街店铺全景", origin: "50% 50%", scale: 1 },
            { id: "couple", label: "放大：量布夫妻双人原图朝向与五官", origin: "65% 44%", scale: 2.55 },
            { id: "man", label: "放大：左一画粉男士（清瘦年轻侧俯）", origin: "60% 44%", scale: 3.1 },
            { id: "woman", label: "放大：右一按尺女士（24岁年轻低头）", origin: "71% 44%", scale: 3.1 }
        ],
        editions: [
            {
                id: "sc8_soft",
                tabLabel: "01 · 80年代柔焦胶片主推版（4K）",
                badge: "图六 · 老街店前量布夫妻换脸 & 80年代柔焦胶片主推版（3840×2160）",
                title: "《老街店前量布的夫妻》男士女士换脸 · 严格保持原图低头画粉量布朝向",
                file: `/apps/jinming-vintage-portraits/assets/sc8_street_01_80s_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_06_老街店前量布的夫妻_原图朝向换脸_80年代柔焦胶片版_4K.jpg",
                shortName: "11 老街量布 · 柔焦胶片主推",
                desc: "按您上传的《老街店前量布的夫妻_4K》原位精修：① 左侧深蓝夹克男士替换为 80 年代初 24 岁清瘦利落真迹面容，100% 保持原图俯身向右下看画粉的侧俯角度；② 右侧枣红西装蝴蝶结衬衫女士替换为 24 岁年轻真迹鹅蛋脸面容，100% 保持原图低头按木尺看布料的温柔微笑朝向；③ 注入 80 年代初午后暖阳胶片颗粒与微柔焦质感。"
            },
            {
                id: "sc8_crisp",
                tabLabel: "02 · 精细胶片颗粒备选版（4K）",
                badge: "图六 · 精细胶片颗粒版（3840×2160）",
                title: "《老街店前量布的夫妻》精细胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc8_street_02_crisp_grain_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_06_老街店前量布的夫妻_原图朝向换脸_精细胶片颗粒版_4K.jpg",
                shortName: "12 老街量布 · 精细颗粒版",
                desc: "保留更清晰的老街青砖铺门、缝纫机与夫妻眉眼细节，配以适度 80 年代胶片颗粒。"
            }
        ]
    },
    {
        id: "paris",
        tag: "图七【新增】· 留法女孩携样册（4K）",
        name: "《留法女孩携巴黎样册》右侧换脸低头看面料",
        meta: "右侧人物换成丁总现貌参考图 · 视线低头注视手下面料",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc6_paris.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_present.webp", label: "丁总现貌参考图（蓬松微卷短发 & 无框眼镜）" }
        ],
        zooms: [
            { id: "full", label: "4K 完整工坊看样全景", origin: "50% 50%", scale: 1 },
            { id: "rightwoman", label: "放大：右侧人物（现貌换脸 & 低头看手下面料）", origin: "62% 36%", scale: 2.75 },
            { id: "pair", label: "放大：双人共同低头审看巴黎面料样册", origin: "54% 45%", scale: 2.0 }
        ],
        editions: [
            {
                id: "sc6_main",
                tabLabel: "01 · 纪实电影质感主推版（4K）",
                badge: "图七 · 右侧人物换现貌并调整为低头看手下面料（3840×2160）",
                title: "《十余年后留法女孩携巴黎样册重逢》右侧人物换图二真貌 · 俯首注视手下面料",
                file: `/apps/jinming-vintage-portraits/assets/sc6_paris_01_main_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_07_留法女孩携巴黎样册_右侧换脸低头看面料_4K.jpg",
                shortName: "13 巴黎样册 · 纪实主推版",
                desc: "按您的要求精准重塑：① 将原图右侧直视镜头的红框眼镜人物彻底擦除，替换为上传图二丁总真实近照样貌（标志性蓬松微卷深棕短发、秀气细银半框/无框眼镜与温婉端庄骨相）；② 将头部角度与视线自然调整为俯首向左下方注视双手按着的桌面面料小样，与身旁年轻设计师视线默契呼应。"
            },
            {
                id: "sc6_soft",
                tabLabel: "02 · 柔和胶片颗粒备选版（4K）",
                badge: "图七 · 柔和胶片颗粒版（3840×2160）",
                title: "《十余年后留法女孩携巴黎样册重逢》柔和胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc6_paris_02_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_07_留法女孩携巴黎样册_右侧换脸低头看面料_柔焦胶片版_4K.jpg",
                shortName: "14 巴黎样册 · 柔和胶片版",
                desc: "叠加更温润的 35mm 电影胶片柔焦与细腻颗粒，方便与纪录片前后镜头影调统一。"
            }
        ]
    },
    {
        id: "tea",
        tag: "图八【新增】· 茶室闺蜜茶叙（4K）",
        name: "《阳光茶室闺蜜茶叙》左侧换人+换同款华服",
        meta: "左侧女士人脸与衣服全套换成图二（酒红立领+翡翠吊坠+浅粉披肩）",
        beforeFile: "/apps/jinming-vintage-portraits/assets/before_sc7_tea.webp",
        refs: [
            { file: "/apps/jinming-vintage-portraits/assets/ref_woman_present.webp", label: "图二人物与服装参考（酒红立领+绿绳翡翠+浅粉丝巾披肩）" }
        ],
        zooms: [
            { id: "full", label: "4K 完整阳光茶室全景", origin: "50% 50%", scale: 1 },
            { id: "leftwoman", label: "放大：左侧女士（真貌+酒红华服翡翠披肩全套替换）", origin: "36% 45%", scale: 2.35 },
            { id: "face", label: "放大：面部神态与细框眼镜细节", origin: "38% 28%", scale: 3.1 }
        ],
        editions: [
            {
                id: "sc7_main",
                tabLabel: "01 · 纪实电影质感主推版（4K）",
                badge: "图八 · 左侧女士人脸+服装全套替换为图二人物（3840×2160）",
                title: "《阳光茶室新中式华服闺蜜茶叙》左侧女士换图二真貌 + 同款酒红中式立领/翡翠吊坠/浅粉披肩",
                file: `/apps/jinming-vintage-portraits/assets/sc7_tea_01_main_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_08_茶室闺蜜茶叙_左侧女士换脸换同款酒红华服披肩_4K.jpg",
                shortName: "15 茶室茶叙 · 换人换衣主推",
                desc: "严格落实「衣服换，人脸也换！」：① 面部与发型完整还原图二丁总真貌（蓬松微卷深棕短发、细银无框眼镜与晨光下亲切谈笑神态）；② 服装与配饰彻底替换原蓝色上衣与白珍珠项链，1:1 还原图二同款深酒红褐紫丝绸中式立领上衣（含领口圆钻扣）、墨绿绳翠绿翡翠吊坠及优雅垂搭双肩的浅粉藕色丝巾披肩，自然融入茶室晨光竹影与青花盖碗桌面。"
            },
            {
                id: "sc7_soft",
                tabLabel: "02 · 柔和胶片颗粒备选版（4K）",
                badge: "图八 · 柔和胶片颗粒版（3840×2160）",
                title: "《阳光茶室新中式华服闺蜜茶叙》柔和胶片颗粒版",
                file: `/apps/jinming-vintage-portraits/assets/sc7_tea_02_film_4k.jpg${ASSET_VER}`,
                downloadName: "金鸣_08_茶室闺蜜茶叙_左侧女士换脸换同款酒红华服披肩_柔焦胶片版_4K.jpg",
                shortName: "16 茶室茶叙 · 柔和胶片版",
                desc: "叠加温暖晨光电影柔晕与细腻胶片颗粒。"
            }
        ]
    }
];

class VintagePortraitsApp {
    constructor() {
        this.activeScene = SCENES[0];
        this.activeEdition = this.activeScene.editions[0];
        this.activeMode = "inspect";
        this.loadedFilmImg = null;

        this._bindElements();
        this._renderSceneSwitcher();
        this._renderQuickDownloadGrid();
        this._bindEvents();
        this.selectScene(SCENES[0].id);
    }

    _bindElements() {
        this.sceneSwitcher = document.getElementById("sceneSwitcher");
        this.editionTabs = document.getElementById("editionTabs");
        this.downloadBtn = document.getElementById("downloadCurrentBtn");

        this.modeInspectBtn = document.getElementById("modeInspectBtn");
        this.modeCompareBtn = document.getElementById("modeCompareBtn");
        this.modeFilmBtn = document.getElementById("modeFilmBtn");

        this.inspectSection = document.getElementById("inspectSection");
        this.compareSection = document.getElementById("compareSection");
        this.filmSection = document.getElementById("filmSection");

        this.mainImg = document.getElementById("mainPortraitImg");
        this.zoomToolbar = document.getElementById("zoomToolbar");

        this.baContainer = document.getElementById("baContainer");
        this.baAfterImg = document.getElementById("baAfterImg");
        this.baBeforeImg = document.getElementById("baBeforeImg");
        this.baBeforeClip = document.getElementById("baBeforeClip");
        this.baHandle = document.getElementById("baHandle");
        this.baRange = document.getElementById("baRange");
        this.refCardsBox = document.getElementById("refCardsBox");

        this.filmCanvas = document.getElementById("filmCanvas");
        this.blurRange = document.getElementById("blurRange");
        this.grainRange = document.getElementById("grainRange");
        this.blurVal = document.getElementById("blurVal");
        this.grainVal = document.getElementById("grainVal");
        this.resetFilmBtn = document.getElementById("resetFilmBtn");
        this.exportFilmBtn = document.getElementById("exportFilmBtn");

        this.activeBadge = document.getElementById("activeBadge");
        this.activeTitle = document.getElementById("activeTitle");
        this.activeDesc = document.getElementById("activeDesc");
        this.quickDownloadGrid = document.getElementById("quickDownloadGrid");
    }

    _renderSceneSwitcher() {
        this.sceneSwitcher.innerHTML = "";
        for (const sc of SCENES) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "scene-card";
            btn.dataset.sceneId = sc.id;
            btn.innerHTML = `
                <span class="scene-tag">${sc.tag}</span>
                <strong class="scene-name">${sc.name}</strong>
                <span class="scene-meta">${sc.meta}</span>
            `;
            btn.addEventListener("click", () => this.selectScene(sc.id));
            this.sceneSwitcher.appendChild(btn);
        }
    }

    _bindEvents() {
        this.modeInspectBtn.addEventListener("click", () => this.setMode("inspect"));
        this.modeCompareBtn.addEventListener("click", () => this.setMode("compare"));
        this.modeFilmBtn.addEventListener("click", () => this.setMode("film"));

        const updateSlider = (pct) => {
            const clamped = Math.max(0, Math.min(100, Number(pct)));
            this.baRange.value = String(clamped);
            this.baBeforeClip.style.width = `${clamped}%`;
            this.baHandle.style.left = `${clamped}%`;
            this._syncBeforeWidth();
        };
        this.baRange.addEventListener("input", () => updateSlider(this.baRange.value));

        let dragging = false;
        const onPointer = (e) => {
            const rect = this.baContainer.getBoundingClientRect();
            if (!rect.width) return;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            updateSlider(((clientX - rect.left) / rect.width) * 100);
        };
        this.baContainer.addEventListener("pointerdown", (e) => { dragging = true; onPointer(e); });
        window.addEventListener("pointermove", (e) => { if (dragging) onPointer(e); });
        window.addEventListener("pointerup", () => { dragging = false; });
        window.addEventListener("resize", () => this._syncBeforeWidth());

        const onFilmInput = () => {
            const blurPx = (Number(this.blurRange.value) / 10).toFixed(1);
            this.blurVal.textContent = `+${blurPx} px`;
            this.grainVal.textContent = `+${this.grainRange.value}`;
            this._renderFilmCanvas({ exportFull: false });
        };
        this.blurRange.addEventListener("input", onFilmInput);
        this.grainRange.addEventListener("input", onFilmInput);
        this.resetFilmBtn.addEventListener("click", () => {
            this.blurRange.value = "0";
            this.grainRange.value = "0";
            onFilmInput();
        });
        this.exportFilmBtn.addEventListener("click", () => {
            this._renderFilmCanvas({ exportFull: true });
        });
    }

    _syncBeforeWidth() {
        const w = this.baContainer.clientWidth;
        if (w > 0) this.baBeforeImg.style.width = `${w}px`;
    }

    selectScene(sceneId) {
        this.activeScene = SCENES.find((s) => s.id === sceneId) || SCENES[0];
        this.sceneSwitcher.querySelectorAll(".scene-card").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.sceneId === this.activeScene.id);
        });
        this._renderEditionTabs();
        this._renderZoomToolbar();
        this._renderRefCards();
        this.selectEdition(this.activeScene.editions[0].id);
    }

    _renderEditionTabs() {
        this.editionTabs.innerHTML = "";
        for (const ed of this.activeScene.editions) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "edition-tab";
            btn.dataset.editionId = ed.id;
            btn.textContent = ed.tabLabel;
            btn.addEventListener("click", () => this.selectEdition(ed.id));
            this.editionTabs.appendChild(btn);
        }
    }

    _renderZoomToolbar() {
        this.zoomToolbar.innerHTML = "";
        this.activeScene.zooms.forEach((z, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "zoom-chip" + (idx === 0 ? " is-active" : "");
            btn.textContent = z.label;
            btn.addEventListener("click", () => {
                this.mainImg.style.transformOrigin = z.origin;
                this.mainImg.style.transform = `scale(${z.scale})`;
                this.zoomToolbar.querySelectorAll(".zoom-chip").forEach((c) => c.classList.toggle("is-active", c === btn));
            });
            this.zoomToolbar.appendChild(btn);
        });
        this.mainImg.style.transformOrigin = "50% 50%";
        this.mainImg.style.transform = "scale(1)";
    }

    _renderRefCards() {
        this.refCardsBox.innerHTML = "";
        for (const r of this.activeScene.refs) {
            const fig = document.createElement("figure");
            fig.className = "ref-card";
            fig.innerHTML = `<img src="${r.file}" alt="${r.label}" /><figcaption>${r.label}</figcaption>`;
            this.refCardsBox.appendChild(fig);
        }
    }

    _renderQuickDownloadGrid() {
        this.quickDownloadGrid.innerHTML = "";
        for (const sc of SCENES) {
            for (const ed of sc.editions) {
                const a = document.createElement("a");
                a.className = "dl-item";
                a.href = ed.file;
                a.download = ed.downloadName;
                a.innerHTML = `
                    <div class="dl-meta">
                        <span class="dl-title">${ed.shortName}</span>
                        <span class="dl-sub">3840 × 2160 · 80年代初胶片 4K</span>
                    </div>
                    <span class="dl-pill">下载 4K</span>
                `;
                this.quickDownloadGrid.appendChild(a);
            }
        }
    }

    selectEdition(editionId) {
        const found = this.activeScene.editions.find((e) => e.id === editionId) || this.activeScene.editions[0];
        this.activeEdition = found;

        this.editionTabs.querySelectorAll(".edition-tab").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.editionId === found.id);
        });

        this.mainImg.src = found.file;
        this.baAfterImg.src = found.file;
        this.baBeforeImg.src = found.beforeOverride || this.activeScene.beforeFile;

        this.downloadBtn.href = found.file;
        this.downloadBtn.download = found.downloadName;

        this.activeBadge.textContent = found.badge;
        this.activeTitle.textContent = found.title;
        this.activeDesc.textContent = found.desc;

        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => {
            this.loadedFilmImg = im;
            if (this.activeMode === "film") {
                this._renderFilmCanvas({ exportFull: false });
            }
        };
        im.src = found.file;

        requestAnimationFrame(() => this._syncBeforeWidth());
    }

    setMode(mode) {
        this.activeMode = mode;
        this.modeInspectBtn.classList.toggle("is-active", mode === "inspect");
        this.modeCompareBtn.classList.toggle("is-active", mode === "compare");
        this.modeFilmBtn.classList.toggle("is-active", mode === "film");

        this.inspectSection.classList.toggle("is-hidden", mode !== "inspect");
        this.compareSection.classList.toggle("is-hidden", mode !== "compare");
        this.filmSection.classList.toggle("is-hidden", mode !== "film");

        if (mode === "compare") {
            requestAnimationFrame(() => this._syncBeforeWidth());
        } else if (mode === "film") {
            this._renderFilmCanvas({ exportFull: false });
        }
    }

    _renderFilmCanvas({ exportFull = false } = {}) {
        const img = this.loadedFilmImg;
        if (!img || !img.naturalWidth) return;

        const extraBlur = Number(this.blurRange.value) / 10;
        const extraGrain = Number(this.grainRange.value);

        const canvas = exportFull ? document.createElement("canvas") : this.filmCanvas;
        const targetW = exportFull ? img.naturalWidth : Math.min(1080, img.naturalWidth);
        const scale = targetW / img.naturalWidth;
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);

        const ctx = canvas.getContext("2d");
        ctx.filter = extraBlur > 0 ? `blur(${(extraBlur * (exportFull ? 1.5 : 1)).toFixed(2)}px)` : "none";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = "none";

        if (extraGrain > 0) {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgData.data;
            const amp = extraGrain * 1.45;
            for (let i = 0; i < data.length; i += 4) {
                const n = (Math.random() + Math.random() - 1) * amp;
                data[i] = Math.max(0, Math.min(255, data[i] + n));
                data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
                data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
            }
            ctx.putImageData(imgData, 0, 0);
        }

        if (exportFull) {
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = this.activeEdition.downloadName.replace(/\.jpg$/i, "_自定义胶片颗粒导出版.jpg");
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 2500);
            }, "image/jpeg", 0.94);
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__JINMING_VINTAGE_PORTRAITS_APP__ = new VintagePortraitsApp();
});
