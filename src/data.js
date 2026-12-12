/* Camp 48 — 剧本与题库数据
   5 幕 / 15 节拍 / 100 题
   每个 check 的一行 = pre + ___ + post */

const CAMP48 = {
  meta: {
    title: "Camp 48",
    cn: "四十八小时",
    tagline: "四十八小时，把英语说出来。",
    lead: "英语社团的两天一夜。一条规矩：尽量说英语。"
  },

  cast: {
    you:     { name: "你",       tag: "PLAYER" },
    mia:     { name: "Mia",      tag: "清单女孩" },
    leo:     { name: "Leo",      tag: "总丢东西" },
    ben:     { name: "Ben",      tag: "嘴最毒" },
    emma:    { name: "Emma",     tag: "交换生" },
    teacher: { name: "Mr. Lee",  tag: "带队老师" }
  },

  points: {
    p_pron_poss:    "形容词性物主代词",
    p_pron_nounposs:"名词性物主代词",
    p_pron_nom:     "人称代词主格",
    p_pron_obj:     "人称代词宾格",
    p_dem:          "指示代词",
    p_indef:        "不定代词 anything",
    p_art:          "冠词 a / an / the",
    p_some:         "不可数名词 + some",
    p_gen_s:        "名词所有格 's",
    p_gen_shared:   "共有所有格",
    p_nmod:         "名词修饰（two-day）",
    p_num:          "数词",
    p_3sg:          "一般现在时 · 三单",
    p_plural:       "复数主语 · 动词原形",
    p_be:           "be 动词 · 主谓一致",
    p_aux_base:     "助动词后用原形",
    p_aux_be:       "助动词与 be 动词",
    p_prog:         "现在进行时（含 lying）",
    p_havegot:      "have got 句型",
    p_can:          "情态动词 can",
    p_let:          "let sb. do",
    p_vdoing:       "enjoy / spend doing",
    p_inf:          "动词不定式 to do",
    p_whinf:        "疑问词 + to do",
    p_fixed:        "It's time / Let's",
    p_atweekend:    "at weekends",
    p_therebe:      "there be（存在/就近/否定）",
    p_wh:           "特殊疑问词",
    p_conj:         "并列连词 but / so / or",
    p_prep_time:    "时间介词 at / on / in",
    p_prep_place:   "方位介词 behind / against",
    p_lex:          "词汇与短语辨析",
    p_pragmatic:    "情景交际"
  },

  rules: {
    p_pron_poss:    "名词前用形容词性物主代词，如 his bottle。先确认物主是谁。",
    p_pron_nounposs:"mine / yours / his / hers 本身就能当名词，后面不再跟名词。",
    p_pron_nom:     "句子主语位置用主格：I / he / she / they。",
    p_pron_obj:     "动词或介词后面用宾格：me / him / her / them。",
    p_dem:          "近的用 this / these，远的用 that / those；复数别用 this。",
    p_indef:        "疑问句和否定句里表示“任何东西”用 anything。",
    p_art:          "元音音素开头用 an，其余用 a；特指用 the。",
    p_some:         "不可数名词前用 some，不能用 many。",
    p_gen_s:        "人或动物后面加 's 表示“的”。",
    p_gen_shared:   "两人共有一件东西，只在最后一个人后面加 's。",
    p_nmod:         "“两天的”这种复合形容词要加连字符：two-day。",
    p_num:          "数量用基数词 twenty，不是序数词。",
    p_3sg:          "一般现在时，主语是 he / she / it 时，动词加 -s。",
    p_plural:       "主语是 they / we 时，动词用原形。",
    p_be:           "be 动词跟着主语变：I am / he is / they are。",
    p_aux_base:     "助动词 don't / doesn't 后面用动词原形。",
    p_aux_be:       "实义动词的否定用 doesn't，不要和 isn't 混。",
    p_prog:         "现在进行时 = be + 动词 -ing；lie 变 lying。",
    p_havegot:      "have got 表示“有”，got 不能换成 get。",
    p_can:          "情态动词 can 后面永远跟动词原形。",
    p_let:          "let sb. do sth.：let 后面的人称用宾格，动词用原形。",
    p_vdoing:       "enjoy doing 表示喜欢做，spend time doing 表示花时间做。",
    p_inf:          "want / would like 后面跟 to + 动词原形。",
    p_whinf:        "疑问词后面可以直接跟 to do：how to put up…",
    p_fixed:        "Let's + 动词原形；It's time for + 名词。",
    p_atweekend:    "英式英语常说 at weekends，美式英语常说 on weekends。",
    p_therebe:      "there be 就近一致；否定说 there isn't any…",
    p_wh:           "问地点 where，问时间 when，问归属 whose，问数量 how many / how much。",
    p_conj:         "转折用 but，结果用 so，选择用 or。",
    p_prep_time:    "具体时刻用 at，具体某天用 on，月份年份用 in。",
    p_prep_place:   "behind 在后面，against 靠着、顶着。",
    p_lex:          "先看清词义和搭配再选：put up 是“搭起”。",
    p_pragmatic:    "别人道谢答 You're welcome；被邀请答 I'd love to。"
  },

  acts: [
    {
      id: "a1", theme: "dawn", clock: "07:00", title: "集合",
      place: "校门口 · 草地",
      enter: "07:00，校门口。风把旗子吹得直响。Mr. Lee 站在大巴旁，手里是一张写满名字的名单。",
      goal: "在车门关上前，把四十八小时的营地物资全部装上车。",
      medal: { gold: "晨光领队", silver: "准点上车", bronze: "赶上了车" },
      beats: [
        {
          id: "e1b1", title: "装车",
          enter: "Mia 抱着清单站在行李堆旁。Leo 的包鼓得像要炸开。",
          done: "行李都贴好了标签，唯独一只红色帐篷袋没有署名。",
          checks: [
            { id: "q001", who: "mia", pre: "Is this ", post: " bottle?", opts: ["your","his","her","their"], ans: 1, p: "p_pron_poss", ok: "Leo 接过水壶：“Thanks — I lost it.”", no: "Leo 绕着行李堆找了一圈，没说话。" },
            { id: "q002", who: "leo", pre: "These are ", post: " bags, not ours.", opts: ["their","they","them","theirs"], ans: 0, p: "p_pron_poss", ok: "两个背包被拎回各自的位置。", no: "背包混在了一起，谁也分不清。" },
            { id: "q003", who: "leo", pre: "I've ", post: " two bottles and a map.", opts: ["got","get","getting","gots"], ans: 0, p: "p_havegot", ok: "包里东西齐了，他拍了拍包。", no: "他翻了半天，什么都没找出来。" },
            { id: "q004", who: "mia", pre: "", post: " bags are in the bus.", opts: ["These","This","That","It"], ans: 0, p: "p_dem", ok: "四个包都上了车。", no: "她指着自己的脚边，大家都笑了。" },
            { id: "q005", who: "teacher", pre: "That's ", post: " tent.", opts: ["Leo","Leos","Leo's","Leos'"], ans: 2, p: "p_gen_s", ok: "帐篷上贴了 Leo 的名字。", no: "没人知道那顶帐篷是谁的。" },
            { id: "q006", who: "mia", pre: "This is ", post: " tent.", opts: ["Lily and Tom's","Lily's and Tom's","Lily and Tom","Lily's and Tom"], ans: 0, p: "p_gen_shared", ok: "Lily 和 Tom 一起点头。", no: "两个人都摇头：不是我们的。" },
            { id: "q007", who: "teacher", pre: "It's a ", post: " trip.", opts: ["two days","two-day","two day","two-days"], ans: 1, p: "p_nmod", ok: "两天一夜，说清楚了。", no: "司机反问：“两天，还是两趟？”" },
            { id: "q008", who: "mia", pre: "We have ", post: " students today.", opts: ["twenty","twentieth","twentyth","twenties"], ans: 0, p: "p_num", ok: "点名对上了人数。", no: "名单上的数字对不上，点了两遍。" }
          ]
        },
        {
          id: "e1b2", title: "新朋友",
          enter: "一个金发女孩抱着一卷地图走过来——交换生 Emma。",
          done: "Emma 记住了你的名字，把地图交给了 Mr. Lee。",
          checks: [
            { id: "q009", who: "emma", pre: "Nice to meet you. — ", post: "", opts: ["Nice to meet you, too.","You're welcome.","Thank you.","Sorry."], ans: 0, p: "p_pragmatic", ok: "Emma 笑了，伸出手。", no: "Emma 愣了一下，把手收了回去。" },
            { id: "q010", who: "emma", pre: "This is Leo. Give ", post: " the map.", opts: ["he","him","his","himself"], ans: 1, p: "p_pron_obj", ok: "Leo 接住了地图。", no: "地图掉在地上。" },
            { id: "q011", who: "teacher", pre: "", post: " is our English teacher, Mr. Lee.", opts: ["He","Him","His","She"], ans: 0, p: "p_pron_nom", ok: "Mr. Lee 抬手打了个招呼。", no: "大家顺着她的手看向 Emma。" },
            { id: "q012", who: "mia", pre: "", post: " are my friends.", opts: ["They","Them","Their","Theirs"], ans: 0, p: "p_pron_nom", ok: "三个人一起挥手。", no: "她指了指自己，没人明白。" },
            { id: "q013", who: "emma", pre: "I'm ", post: " exchange student.", opts: ["a","an","the","-"], ans: 1, p: "p_art", ok: "她把名牌别在胸前。", no: "Emma 停下来，又指了指自己的名牌。" },
            { id: "q014", who: "emma", pre: "Leo is ", post: " good friend.", opts: ["a","an","the","-"], ans: 0, p: "p_art", ok: "Leo 得意地笑了。", no: "Leo 挠了挠头，有点尴尬。" },
            { id: "q015", who: "you", pre: "Please give the map to ", post: ".", opts: ["she","her","hers","herself"], ans: 1, p: "p_pron_obj", ok: "Emma 接过地图，说了声谢谢。", no: "地图递到了 Mr. Lee 手上。" }
          ]
        },
        {
          id: "e1b3", title: "上车",
          enter: "司机按了两下喇叭。大巴停在门外那棵大树后面。",
          done: "你们在车门关上前一秒上了车。车往海边开。",
          checks: [
            { id: "q016", who: "you", pre: "", post: " is the bus?", opts: ["Where","What","Who","How"], ans: 0, p: "p_wh", ok: "Mia 指向大树后面。", no: "大家站在原地，谁也没动。" },
            { id: "q017", who: "mia", pre: "It's ", post: " the big tree.", opts: ["behind","between","under","in"], ans: 0, p: "p_prep_place", ok: "你们绕过大树，看见车尾灯。", no: "你们走向了停车场另一头。" },
            { id: "q018", who: "leo", pre: "Don't stand ", post: " the door.", opts: ["against","behind","between","under"], ans: 0, p: "p_prep_place", ok: "门顺利打开了。", no: "门被顶住，司机探出头来。" },
            { id: "q019", who: "teacher", pre: "", post: " a sign near the gate.", opts: ["There is","There are","It is","They are"], ans: 0, p: "p_therebe", ok: "牌子上写着 Camp 48。", no: "你们错过了一块牌子。" },
            { id: "q020", who: "you", pre: "Wait for ", post: " bus at the gate.", opts: ["a","an","the","-"], ans: 2, p: "p_art", ok: "车门正好打开。", no: "你们等了另一辆车，耽误了五分钟。" }
          ]
        }
      ],
      hook: "车子拐上沿海公路。后视镜里，另一辆车的行李架上露出一截红布。"
    },

    {
      id: "a2", theme: "day", clock: "10:00", title: "到达",
      place: "海边 · 沙滩",
      enter: "10:00，海边。风把云推得很快，海面亮得晃眼。",
      goal: "在天黑前搭好营地——虽然你们现在只有一顶帐篷。",
      medal: { gold: "追风搭营手", silver: "沙滩工兵", bronze: "帐篷立住了" },
      beats: [
        {
          id: "e2b1", title: "沙滩",
          enter: "Leo 已经跳进海里，Mia 躺在沙滩上晒太阳，Ben 抱着帐篷站在风里。",
          done: "帐篷立起来了。Ben 拍了拍手上的沙。",
          checks: [
            { id: "q021", who: "mia", pre: "Look! Leo ", post: " in the sea.", opts: ["is swimming","swims","swim","swimming"], ans: 0, p: "p_prog", ok: "Leo 在水里挥手。", no: "大家看向别处，Leo 自己游走了。" },
            { id: "q022", who: "ben", pre: "Mia ", post: " on the sand.", opts: ["is lying","is lieing","lies","lying"], ans: 0, p: "p_prog", ok: "Mia 撑起帽子，冲他笑。", no: "Mia 坐起来纠正他：“I'm lying.”" },
            { id: "q023", who: "ben", pre: "Ben can ", post: " the tent.", opts: ["put up","puts up","putting up","to put up"], ans: 0, p: "p_can", ok: "帐篷立起来一半。", no: "帐篷倒在他身上，只剩两只脚在外面。" },
            { id: "q024", who: "mia", pre: "He ", post: " swim very well.", opts: ["can","cans","can to","is can"], ans: 0, p: "p_can", ok: "Leo 在水里转了个圈。", no: "大家没听清，Leo 又游了一圈。" },
            { id: "q025", who: "teacher", pre: "We don't ", post: " a fire here.", opts: ["need","needs","needing","to need"], ans: 0, p: "p_aux_base", ok: "你们收起了打火机。", no: "管理员走过来，指了指牌子。" },
            { id: "q026", who: "ben", pre: "The boat is ", post: " the rocks.", opts: ["behind","between","under","on"], ans: 0, p: "p_prep_place", ok: "船稳稳靠了岸。", no: "船擦过礁石，溅了 Ben 一身水。" }
          ]
        },
        {
          id: "e2b2", title: "清点",
          enter: "Mia 打开物资箱，眉头皱起来。",
          done: "我们组少了一顶帐篷。那只红袋子会是我们的吗？",
          checks: [
            { id: "q027", who: "mia", pre: "How ", post: " tents do we have?", opts: ["many","much","long","old"], ans: 0, p: "p_wh", ok: "只有一顶。Mia 翻到清单背面，明明写着两顶。", no: "她数到一半忘了数到哪。" },
            { id: "q028", who: "mia", pre: "How ", post: " water is there?", opts: ["much","many","long","far"], ans: 0, p: "p_wh", ok: "水箱只装了半桶。", no: "她拿起量杯，量了三次。" },
            { id: "q029", who: "ben", pre: "There ", post: " some bread in the box.", opts: ["is","are","be","have"], ans: 0, p: "p_therebe", ok: "面包还在，没被压扁。", no: "面包被箱子压成了片。" },
            { id: "q030", who: "leo", pre: "There ", post: " four bags here.", opts: ["are","is","be","has"], ans: 0, p: "p_therebe", ok: "四个包排成一排。", no: "包少了一个，Leo 又开始翻。" },
            { id: "q031", who: "mia", pre: "We have ", post: " water but no cups.", opts: ["some","many","a","few"], ans: 0, p: "p_some", ok: "水够用，大家松了口气。", no: "水被倒进了瓶盖里，一人一口。" },
            { id: "q032", who: "emma", pre: "", post: " bottle is empty.", opts: ["His","He","Him","Himself"], ans: 0, p: "p_pron_poss", ok: "Leo 承认是他喝的。", no: "没人知道是谁的，瓶子传了一圈。" },
            { id: "q033", who: "mia", pre: "", post: " are their tents.", opts: ["Those","That","This","It"], ans: 0, p: "p_dem", ok: "隔壁班的帐篷排成一行，多了一只眼熟的红袋子。", no: "她指错了方向，大家看向空沙滩。" }
          ]
        },
        {
          id: "e2b3", title: "借帐篷",
          enter: "隔壁班多带了一顶帐篷。Ben 不太想开口。",
          done: "隔壁班借来一顶。Ben 还在惦记校门口那只红袋子。",
          checks: [
            { id: "q034", who: "you", pre: "", post: " you help me with the tent?", opts: ["Can","Do","Are","Is"], ans: 0, p: "p_can", ok: "Ben 走过来，抓住了另一头。", no: "Ben 装作没听见，继续看海。" },
            { id: "q035", who: "you", pre: "", post: " I use your phone?", opts: ["Can","Do","Am","Are"], ans: 0, p: "p_can", ok: "Emma 把手机递给你。你拨通号码，交给 Ben。", no: "Emma 没听懂。Ben 指了指手机，自己又借了一次。" },
            { id: "q036", who: "ben", pre: "Emma ", post: " speak Chinese.", opts: ["can","cans","can to","is can"], ans: 0, p: "p_can", ok: "Emma 说了一句“你好”。", no: "Emma 笑了，没听懂这句话。" },
            { id: "q037", who: "you", pre: "", post: " put up the tent together.", opts: ["Let's","Lets","Let us to","Let"], ans: 0, p: "p_fixed", ok: "四个人一起拉绳子。", no: "没人动，绳子还在地上。" },
            { id: "q038", who: "you", pre: "Let ", post: " carry the box.", opts: ["me","I","my","mine"], ans: 0, p: "p_let", ok: "你扛起了箱子，Ben 挑了挑眉。", no: "箱子留在原地，没人接手。" },
            { id: "q039", who: "teacher", pre: "It's time ", post: " lunch.", opts: ["for","to","of","at"], ans: 0, p: "p_fixed", ok: "大家坐到树荫下，分着吃面包。", no: "大家继续站着，谁也没动。" },
            { id: "q040", who: "emma", pre: "Can you help me? — ", post: "", opts: ["Sure.","You're welcome.","Nice to meet you.","Thank you."], ans: 0, p: "p_pragmatic", ok: "她把手电递给你。", no: "她自己去搬了，手电掉在沙里。" }
          ]
        }
      ],
      hook: "Mr. Lee 看了看表：“17:40 的末班车会把最后一批装备送来，别忘了接。”"
    },

    {
      id: "a3", theme: "dusk", clock: "16:30", title: "扎营",
      place: "林地 · 岔路",
      enter: "16:30，林地。太阳斜下去，影子被拉得很长。",
      goal: "抢在天黑前，选一块背风的营地，把帐篷扎好。",
      medal: { gold: "落日守营人", silver: "地钉好手", bronze: "帐篷没歪" },
      beats: [
        {
          id: "e3b1", title: "时刻表",
          enter: "Mr. Lee 把时刻表钉在树上，风把纸吹得啪啪响。",
          done: "你们记住了：17:40，山脚站台。",
          checks: [
            { id: "q041", who: "teacher", pre: "The bus leaves ", post: " 5:40.", opts: ["at","on","in","for"], ans: 0, p: "p_prep_time", ok: "所有人把时间记在手背上。", no: "有人以为是 5 点 14，还笑了一下。" },
            { id: "q042", who: "teacher", pre: "We arrive ", post: " Saturday.", opts: ["on","at","in","for"], ans: 0, p: "p_prep_time", ok: "行程对上了。", no: "有人以为周五就能到。" },
            { id: "q043", who: "teacher", pre: "The camp starts ", post: " July.", opts: ["in","at","on","for"], ans: 0, p: "p_prep_time", ok: "营地在七月，日期没错。", no: "有人准备六月就出发。" },
            { id: "q044", who: "you", pre: "", post: " does the bus leave?", opts: ["When","What","Where","Who"], ans: 0, p: "p_wh", ok: "Mr. Lee 指了指时刻表。", no: "他又把整张表念了一遍。" },
            { id: "q045", who: "mia", pre: "", post: " time is it now?", opts: ["What","Which","How","Who"], ans: 0, p: "p_wh", ok: "Mia 看了看表：“4:30。”", no: "没人回答，大家继续走。" }
          ]
        },
        {
          id: "e3b2", title: "分派",
          enter: "天黑前必须搭好营地。Mia 开始分派任务。",
          done: "每个人都知道自己该做什么。",
          checks: [
            { id: "q046", who: "teacher", pre: "Mia ", post: " the list.", opts: ["checks","check","checking","to check"], ans: 0, p: "p_3sg", ok: "清单上勾掉了第一项。", no: "清单被风吹走，Mia 追了十米。" },
            { id: "q047", who: "teacher", pre: "Leo ", post: " the water.", opts: ["carries","carry","carrying","to carry"], ans: 0, p: "p_3sg", ok: "Leo 抱起水箱，脸憋得通红。", no: "Leo 站在原地，水箱没人管。" },
            { id: "q048", who: "teacher", pre: "Ben ", post: " up the tent.", opts: ["puts","put","putting","to put"], ans: 0, p: "p_3sg", ok: "Ben 拉起了支架。", no: "帐篷还摊在地上，Ben 在看天。" },
            { id: "q049", who: "mia", pre: "Emma ", post: " English every day.", opts: ["speaks","speak","speaking","to speak"], ans: 0, p: "p_3sg", ok: "Emma 点头，脸有点红。", no: "Emma 没听懂这句话，眨了眨眼。" },
            { id: "q050", who: "teacher", pre: "They ", post: " together.", opts: ["work","works","working","to work"], ans: 0, p: "p_plural", ok: "四个人一起使劲，帐篷立住了。", no: "只有一个人在用劲，帐篷歪着。" },
            { id: "q051", who: "leo", pre: "We usually camp ", post: " weekends.", opts: ["at","to","in","for"], ans: 0, p: "p_atweekend", ok: "大家笑了，Ben 说“你才知道”。", no: "Ben 纠正他：“是 at weekends。”" },
            { id: "q052", who: "mia", pre: "Mia ", post: " make a list.", opts: ["can","cans","can to","is can"], ans: 0, p: "p_can", ok: "清单写好了，贴在树上。", no: "她忘了写“帐篷”这一项。" }
          ]
        },
        {
          id: "e3b3", title: "选营地",
          enter: "两条路通向两块营地。风从水面吹过来。",
          done: "你们选了背风的那块地。最后一根地钉敲进土里时，天黑了。",
          checks: [
            { id: "q053", who: "ben", pre: "It's nice, ", post: " it's near the water.", opts: ["but","so","or","and"], ans: 0, p: "p_conj", ok: "你们在地图上圈出两块高地。", no: "你们把帐篷扎在了水边。" },
            { id: "q054", who: "ben", pre: "The tent is small, ", post: " it's warm.", opts: ["but","so","or","because"], ans: 0, p: "p_conj", ok: "四个人挤在一起，反而更暖。", no: "有人开始发抖，睡袋不够。" },
            { id: "q055", who: "ben", pre: "It's windy, ", post: " we stay near the trees.", opts: ["so","but","or","because"], ans: 0, p: "p_conj", ok: "树挡住了风，帐篷稳住了。", no: "帐篷被吹得歪向一边。" },
            { id: "q056", who: "ben", pre: "We can stay here ", post: " go to the beach.", opts: ["or","but","so","and"], ans: 0, p: "p_conj", ok: "Ben 把地图转向你：“这回你来选。”", no: "没人明白这是两个选项，站在原地。" },
            { id: "q057", who: "mia", pre: "The ground is too ", post: ".", opts: ["wet","weak","slow","cheap"], ans: 0, p: "p_lex", ok: "你们换了一块干地。", no: "睡袋湿了一半。" },
            { id: "q058", who: "mia", pre: "Take the ", post: ", not the knife.", opts: ["rope","road","rose","rule"], ans: 0, p: "p_lex", ok: "绳子正好用上，地钉拉得很直。", no: "你拿着一根树枝回来，大家看着你。" },
            { id: "q059", who: "ben", pre: "Please ", post: " the tent before dark.", opts: ["put up","put on","put off","put away"], ans: 0, p: "p_lex", ok: "帐篷立住了，最后一根地钉敲下去。", no: "帐篷被收了起来，天已经黑了。" },
            { id: "q060", who: "teacher", pre: "The bus is ", post: " time.", opts: ["on","in","at","for"], ans: 0, p: "p_lex", ok: "车准点到了。司机从行李架上卸下最后一箱补给。", no: "你们一路跑，还是差点错过。" }
          ]
        }
      ],
      hook: "帐篷里的灯闪了一下，灭了。"
    },

    {
      id: "a4", theme: "night", clock: "20:00", title: "夜营",
      place: "营地 · 雨",
      enter: "20:00，营地。雨点落在帐篷上，噼啪作响。",
      goal: "在雨里清点人数、找回手电，等到天亮。",
      medal: { gold: "星夜点灯者", silver: "雨中守夜人", bronze: "灯亮了" },
      beats: [
        {
          id: "e4b1", title: "灯灭",
          enter: "手电不亮了。Mia 在黑暗里摸箱子。",
          done: "备用电池找到了，帐篷重新亮起来。",
          checks: [
            { id: "q061", who: "mia", pre: "There ", post: " any light in the tent.", opts: ["isn't","aren't","not is","hasn't"], ans: 0, p: "p_therebe", ok: "Mia 摸到了柜子边缘，示意你帮忙。", no: "她摸黑撞到了箱子，发出一声闷响。" },
            { id: "q062", who: "mia", pre: "Is there ", post: " in the box?", opts: ["anything","any","some","none"], ans: 0, p: "p_indef", ok: "备用电池就在最上面。", no: "盒子是空的，她把盒子倒过来抖了抖。" },
            { id: "q063", who: "leo", pre: "This torch is ", post: ", not mine.", opts: ["yours","your","you","yourself"], ans: 0, p: "p_pron_nounposs", ok: "Emma 接过手电，说了声谢谢。", no: "Leo 拿着自己的手电发愣。" },
            { id: "q064", who: "you", pre: "", post: " torch is this?", opts: ["Whose","Who","Which","What"], ans: 0, p: "p_wh", ok: "Leo 举手：“Mine. Sorry.”", no: "没人承认，手电在四个人手里传了一圈。" },
            { id: "q065", who: "leo", pre: "It's ", post: " torch.", opts: ["his","he","him","himself"], ans: 0, p: "p_pron_poss", ok: "手电回到 Ben 手里。", no: "手电又传了一圈，还是没人认。" },
            { id: "q066", who: "mia", pre: "It's ", post: " torch.", opts: ["Leo's","Leo","Leos","Leos'"], ans: 0, p: "p_gen_s", ok: "Leo 笑了，挠挠头。", no: "Leo 说不是他的，可上面写着他的名字。" },
            { id: "q067", who: "teacher", pre: "Thanks for the light. — ", post: "", opts: ["You're welcome.","Nice to meet you.","Sorry.","Good night."], ans: 0, p: "p_pragmatic", ok: "Mr. Lee 拍了拍你的肩。", no: "Mr. Lee 愣了一下，把手电又举高了一点。" }
          ]
        },
        {
          id: "e4b2", title: "点名",
          enter: "Mr. Lee 在雨声里点名。",
          done: "人数对上了——除了 Ben。他不在帐篷里。",
          checks: [
            { id: "q068", who: "teacher", pre: "Everyone ", post: " on the list.", opts: ["is","are","be","have"], ans: 0, p: "p_be", ok: "点名继续，帐篷里安静下来。", no: "名单被雨打湿，字迹糊了。" },
            { id: "q069", who: "teacher", pre: "Ben ", post: " usually the one near the fire.", opts: ["is","are","be","have"], ans: 0, p: "p_be", ok: "你们朝火堆望去。那儿只剩下一张空椅子。", no: "大家看向火边，那里只有一把空椅子。" },
            { id: "q070", who: "mia", pre: "The tents ", post: " wet.", opts: ["are","is","be","has"], ans: 0, p: "p_be", ok: "雨停了，帐篷还湿着。", no: "她摸了摸一角，发现全是干的。" },
            { id: "q071", who: "teacher", pre: "Leo ", post: " have his torch.", opts: ["doesn't","isn't","don't","hasn't"], ans: 0, p: "p_aux_be", ok: "Leo 承认自己丢了。", no: "Leo 说自己带了，还翻了翻口袋。" },
            { id: "q072", who: "teacher", pre: "", post: " is missing?", opts: ["Who","Whose","Which","Where"], ans: 0, p: "p_wh", ok: "“Ben 不在。”帐篷里安静了一秒。", no: "大家数了三遍，越数越乱。" },
            { id: "q073", who: "mia", pre: "He ", post: " early every day.", opts: ["gets up","get up","getting up","to get up"], ans: 0, p: "p_3sg", ok: "Mia 想起 Ben 说过要去找看日出的地方。", no: "雨声太大，老师没听清。" }
          ]
        },
        {
          id: "e4b3", title: "火边",
          enter: "Ben 回来了，浑身湿透，坐在火边发抖。",
          done: "Ben 喝下热水，说：“明早看日出，谁也别赖床。”",
          checks: [
            { id: "q074", who: "mia", pre: "I enjoy ", post: " by the fire.", opts: ["sitting","sit","to sit","sits"], ans: 0, p: "p_vdoing", ok: "大家围着火坐下。", no: "火边只剩一个人。" },
            { id: "q075", who: "mia", pre: "Mia spends two hours ", post: " the list.", opts: ["making","make","to make","makes"], ans: 0, p: "p_vdoing", ok: "清单写完了，一条条都很清楚。", no: "清单还是空白，她盯着纸发呆。" },
            { id: "q076", who: "ben", pre: "I want ", post: " the sunrise.", opts: ["to see","see","seeing","saw"], ans: 0, p: "p_inf", ok: "大家约好六点起。", no: "Leo 把日出听成了日落，闹钟差点定到傍晚。" },
            { id: "q077", who: "leo", pre: "Do you know how ", post: " a tent?", opts: ["to put up","put up","putting up","puts up"], ans: 0, p: "p_whinf", ok: "Mia 演示了一遍，Leo 点头。", no: "帐篷还是散着，Leo 蹲在旁边看。" },
            { id: "q078", who: "emma", pre: "That sleeping bag is ", post: ".", opts: ["mine","my","me","myself"], ans: 0, p: "p_pron_nounposs", ok: "Emma 拿回睡袋，抱在怀里。", no: "睡袋被当成垫子，铺在了帐篷门口。" },
            { id: "q079", who: "ben", pre: "", post: " bag is over there.", opts: ["Your","You","Yours","Yourself"], ans: 0, p: "p_pron_poss", ok: "你把包拉过来，垫在背后。", no: "Ben 看着你，等你自己去拿。" },
            { id: "q080", who: "mia", pre: "The fire ", post: " warm.", opts: ["feels","feel","feeling","to feel"], ans: 0, p: "p_3sg", ok: "大家靠得更近了一点。", no: "火苗缩了一下，没人说话。" }
          ]
        }
      ],
      hook: "雨在半夜停了。"
    },

    {
      id: "a5", theme: "after", clock: "06:20", title: "彩虹",
      place: "营地 · 清晨",
      enter: "06:20，营地。云散开，山那边出现一道彩虹。",
      goal: "收好营地，把四十八小时装回包里。",
      medal: { gold: "虹桥收营人", silver: "四十八小时", bronze: "一个也没少" },
      beats: [
        {
          id: "e5b1", title: "收拾",
          enter: "收拾营地的时候，大家一边干活一边聊昨天。",
          done: "东西都装回包里，一个也没少。",
          checks: [
            { id: "q081", who: "mia", pre: "Every morning Leo ", post: " the water.", opts: ["carries","carry","carrying","to carry"], ans: 0, p: "p_3sg", ok: "Leo 不好意思地笑。", no: "Leo 说他拿不动，让大家自己来。" },
            { id: "q082", who: "ben", pre: "Ben ", post: " up the tent before dark.", opts: ["puts","put","putting","to put"], ans: 0, p: "p_3sg", ok: "帐篷已经收好，叠得整整齐齐。", no: "帐篷还立着，Ben 装作没看见。" },
            { id: "q083", who: "you", pre: "", post: " did you find the torch?", opts: ["Where","What","Whose","How"], ans: 0, p: "p_wh", ok: "Mia 指了指 Leo 的包。", no: "大家又把营地找了一遍。" },
            { id: "q084", who: "you", pre: "", post: " bag was missing?", opts: ["Whose","Who","Which","What"], ans: 0, p: "p_wh", ok: "“Leo 的。”Ben 说得很快。", no: "没人说得清，大家开始翻包。" },
            { id: "q085", who: "mia", pre: "", post: " many tents did you count?", opts: ["How","What","Which","Who"], ans: 0, p: "p_wh", ok: "两顶，一顶不少。", no: "她数出来三顶，又数了一遍。" },
            { id: "q086", who: "leo", pre: "That's not ", post: " bag.", opts: ["my","me","mine","I"], ans: 0, p: "p_pron_poss", ok: "你看了看名牌，把包递回给 Ben。", no: "你把两个包都背上了，走得很慢。" },
            { id: "q087", who: "mia", pre: "", post: " tent is the biggest.", opts: ["Our","We","Us","Ours"], ans: 0, p: "p_pron_poss", ok: "大家看向你们那顶。", no: "她指了指隔壁班，那边的人笑了。" },
            { id: "q088", who: "ben", pre: "The night was cold, ", post: " we were happy.", opts: ["but","so","or","because"], ans: 0, p: "p_conj", ok: "大家笑了，Ben 也笑了。", no: "Ben 耸耸肩，没再说话。" },
            { id: "q089", who: "mia", pre: "It rained, ", post: " we stayed in the tent.", opts: ["so","but","or","because"], ans: 0, p: "p_conj", ok: "四个人缩在帐篷里聊到很晚。", no: "有人提议出去淋雨，真的去了。" },
            { id: "q090", who: "emma", pre: "Do you want tea ", post: " water?", opts: ["or","but","so","and"], ans: 0, p: "p_conj", ok: "Emma 递来一杯热水。", no: "Emma 两样都拿了，你一手一杯。" },
            { id: "q091", who: "teacher", pre: "We met ", post: " 7 o'clock.", opts: ["at","on","in","for"], ans: 0, p: "p_prep_time", ok: "Mr. Lee 点头，合上名单。", no: "有人记成 7 点半，车多等了十分钟。" },
            { id: "q092", who: "teacher", pre: "The camp was ", post: " Saturday.", opts: ["on","at","in","for"], ans: 0, p: "p_prep_time", ok: "日期对上了，名单收好。", no: "有人以为是周日，差点请假。" },
            { id: "q093", who: "leo", pre: "There ", post: " only one tent left.", opts: ["is","are","be","have"], ans: 0, p: "p_therebe", ok: "最后一顶帐篷收进包里。", no: "帐篷数错了一顶，回去又找。" },
            { id: "q094", who: "leo", pre: "I've ", post: " a new torch.", opts: ["got","get","getting","gots"], ans: 0, p: "p_havegot", ok: "新备用的手电在包里，他拍了拍。", no: "他翻了半天包，什么也没找到。" }
          ]
        },
        {
          id: "e5b2", title: "道别",
          enter: "大巴在山脚等着。Emma 站在车门边。",
          done: "车门关上，你们隔着玻璃挥手。",
          checks: [
            { id: "q095", who: "emma", pre: "Thank you for everything. — ", post: "", opts: ["You're welcome.","Nice to meet you.","Sorry.","Good morning."], ans: 0, p: "p_pragmatic", ok: "Emma 笑了，用力挥手。", no: "Emma 有点困惑，又重复了一遍谢谢。" },
            { id: "q096", who: "emma", pre: "Would you like to come next time? — ", post: "", opts: ["Yes, I'd love to.","Yes, I do.","No, thanks you.","You're welcome."], ans: 0, p: "p_pragmatic", ok: "Emma 和你击掌。", no: "Emma 等着你的回答，车门一直开着。" },
            { id: "q097", who: "you", pre: "I'd like ", post: " you again.", opts: ["to see","see","seeing","saw"], ans: 0, p: "p_inf", ok: "她说：“See you.”", no: "她没听清，又问了一遍。" },
            { id: "q098", who: "mia", pre: "This photo is for ", post: " class.", opts: ["our","we","us","ours"], ans: 0, p: "p_pron_poss", ok: "照片后来贴在了班级墙上。", no: "照片被放进了箱子，再也没拿出来。" },
            { id: "q099", who: "ben", pre: "It was short, ", post: " we'll come back.", opts: ["but","so","or","because"], ans: 0, p: "p_conj", ok: "大家点头，Ben 先上了车。", no: "Ben 先上了车，没接这句话。" },
            { id: "q100", who: "emma", pre: "Emma ", post: " back next summer.", opts: ["comes","come","coming","to come"], ans: 0, p: "p_3sg", ok: "她挥手，说了句“Next summer.”", no: "她只是笑，没有回答。" }
          ]
        },
        {
          id: "e5b3", title: "彩虹",
          enter: "车开出去很远，彩虹还挂在山那边。",
          done: "Mr. Lee 说：“这次，你们用英语过完了四十八小时。”",
          checks: []
        }
      ],
      hook: "下一次，Ben 说他会带两顶帐篷。"
    }
  ],

  praise: {
    combo3: ["接得漂亮。","稳。","这句说得像本地人。"],
    combo5: ["停不下来了。","你比 Ben 还能说。"],
    combo8: ["这已经是你的句子了。"]
  }
};

if (typeof window !== "undefined") window.CAMP48 = CAMP48;
if (typeof module !== "undefined" && module.exports) module.exports = CAMP48;
