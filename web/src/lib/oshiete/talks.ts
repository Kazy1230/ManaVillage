// おしえて英語の中身(質問・解説・判定の要点)。
// もとは C:\まなビレッジ\ウェブ部\おしえて英語課\企画チーム\app\oshiete.html(おしえて英語課\企画チーム\docs\基本英文法_設計.md と同じ)から、そのまま移したもの。
// key:解決の要点(AIの判定に使う)。kw:AIが使えないときの簡易判定。f:追い質問。mistake:わざと間違い
// thanks:お礼。nudge:ヒントを見てほしいとき。retry:言い直してほしいとき(順に回す)
// 問題の数や順番を変えるときは、保存ずみの進み具合(番号でひも付く)の読み替えを state.ts に足す

export type Who = "haru" | "riko" | "takumi" | "satoru" | "mio";
export type Phase = { num: number; name: string; map: string; mapTitle: string };
export type Mistake = { t: string; fix: string; kw: string[] };
export type Talk = { ph: number; who: Who; topic: string; video: string; q: string[]; key: string[]; kw: string[]; f: [string, string]; hint: string; mistake?: Mistake };

export const PEOPLE: Record<Who, { name: string; profile: string; color: string; honorific: string; thanks: string; nudge: string; retry: string[] }> = {
  "haru": {
    "name": "ハル",
    "profile": "中学2年",
    "color": "#FFD3B0",
    "honorific": "くん",
    "thanks": "わかった！ぼく天才になったかも！",
    "nudge": "先生、ぼくの頭が追いつかない！ヒント見てから、もう一回お願い！",
    "retry": [
      "えっ、どこがちがうの！？もう一回、ぼくにも分かるように教えて！"
    ]
  },
  "riko": {
    "name": "リコ",
    "profile": "高校1年",
    "color": "#CFE3FF",
    "honorific": "さん",
    "thanks": "え、先生神じゃん。ありがと〜！",
    "nudge": "まって、まだピンとこない。ヒント見てから、もう一回教えて？",
    "retry": [
      "え、待って。どこがダメだった？もうちょい詳しく！"
    ]
  },
  "takumi": {
    "name": "タクミ",
    "profile": "高校2年",
    "color": "#D3EEDA",
    "honorific": "くん",
    "thanks": "理解しました。理解の早い僕も、さすがです。",
    "nudge": "この僕に伝わらないとは。ヒントを見てから、もう一度お願いします。",
    "retry": [
      "この僕が間違えた…？どこがどう違うのか、詳しくお願いします。"
    ]
  },
  "satoru": {
    "name": "サトル",
    "profile": "高校3年",
    "color": "#E7D9F7",
    "honorific": "くん",
    "thanks": "筋が通りました。ありがとうございます。",
    "nudge": "まだ納得できません。ヒントを確認して、もう一度説明してもらえますか？",
    "retry": [
      "それだけでは分かりません。どこが、なぜ違うんですか？"
    ]
  },
  "mio": {
    "name": "ミオ",
    "profile": "大学生",
    "color": "#FFD6E4",
    "honorific": "さん",
    "thanks": "すっきりした！先生、教えるの上手だね。",
    "nudge": "うーん、まだ分かんない。ヒント見て、もう一回ゆっくり教えて？",
    "retry": [
      "え、ちがった？じゃあ居残りだね。先生も一緒に残ってくれるなら、うれしいけど？",
      "えー、間違えちゃった。隣に座って、どこがダメか教えて？",
      "ちがった？先生がていねいに教えてくれるなら、もう一回くらい間違えてもいいかも。"
    ]
  }
};

export const PHASES: Phase[] = [
  {
    "num": 1,
    "name": "フェーズ1 文の形",
    "map": "S＝「〜が・〜は」（主語）　V＝動詞\nO＝主語とは別のもの（「〜を」「〜に」になることが多い）\nC＝主語や O とイコールになる言葉（様子・名前・職業など）\n場所・時・様子を足す言葉（to school, fast など）は、文の形には数えない（付け足し）\n\n1. S V：He runs.（彼は走る）\n2. S V O：I like music.（私は音楽が好き）\n3. S V C：He is happy.（彼＝幸せ）\n4. S V O O：He gave me a book.（彼は私に本をくれた）\n5. S V O C：The news made me happy.（私＝幸せ）",
    "mapTitle": "5文型の地図"
  },
  {
    "num": 2,
    "name": "フェーズ2 自動詞と他動詞",
    "map": "・他動詞＝後ろに名詞を直接置ける\n　discuss the plan／marry her／enter the room／reach Tokyo\n・自動詞＝後ろに名詞を直接置けない。前置詞でつなぐ\n　listen to music／wait for you／arrive at the station／talk to her\n・両方に使える動詞もある：open, close, start\n　The door opened.／I opened the door.\n・日本語の「〜に」「〜と」「〜について」につられない。前置詞が要るかどうかは、英語の動詞で決まる",
    "mapTitle": "自動詞と他動詞の地図"
  },
  {
    "num": 3,
    "name": "フェーズ3 群動詞",
    "map": "・動詞＋小さな言葉（up, off, for, into など）で、別の1語になる＝群動詞。部品の意味から組み立てない\n　look for（探す）／run into（偶然会う）／give up（あきらめる）／put off（延期する）\n・1語では後ろに名詞を置けない動詞も、合体すると置けるようになる\n　× look my key → look for my key\n・群動詞にも、後ろに名詞を置けるものと置けないものがある\n　置ける：look for my key／run into my friend／put off the meeting\n　置けない：grow up（育つ）／get up（起きる）／show up（現れる）→ grew up in Tokyo\n・listen to music は「listen＋付け足しの to music」と見ても、「listen to＋music」と見てもよい（好み）\n・it・them などの位置\n　up・off・on（副詞）は間にはさむ：pick it up／put it off\n　for・at・to・into（前置詞）は名詞のすぐ前：look for it／listen to it\n・種類がとても多いので、使いたいときに辞書で調べて、例文ごと、そのつど自分のものにする",
    "mapTitle": "群動詞の地図"
  },
  {
    "num": 4,
    "name": "フェーズ4 助動詞",
    "map": "・助動詞＝動詞の前に置く言葉\n　do（does）／can（できる）／will（〜するつもり・〜してくれる？）／shall（Shall we…?＝〜しようか？）／should（〜したほうがいい）／may（〜してもいい・〜かもしれない）／must（〜しなければならない・〜に違いない）\n・作り方は、みんな同じ\n　疑問文は、助動詞を前に出す：Can you swim?／Do you swim?\n　否定文は、助動詞に not を付ける：I can't swim.／I don't swim.\n　後ろの動詞は元の形：He can swim.／Does he swim?\n　助動詞は、動詞の前に1つだけ：× I don't can swim. → I can't swim.\n・do は、ふつうの文では隠れている：I (do) like music.\n　否定文・疑問文で顔を出す：I don't like music.／Do you like music?\n・主語が he・she・it のときは does。likes の s は、隠れている does の印\n　does が顔を出すと、s は does へ移り、動詞は元の形\n　He likes music. → Does he like music?／He doesn't like music.\n・強めたいときも、do が姿を見せる：I do like music.（本当に好き）",
    "mapTitle": "助動詞の地図"
  },
  {
    "num": 5,
    "name": "フェーズ5 時の表し方",
    "map": "・現在形＝いつもすること・いつもそうであること：I play tennis.（ふだんテニスをする）\n　・主語が he・she・it（自分と相手以外の1人・1つ）なら、動詞に s：He plays tennis.\n・過去形＝もう終わったこと。動詞の形を変える：play → played／go → went／meet → met\n　・「〜した？」「〜しなかった」は did を使い、動詞は元の形：Did you go?／I didn't go.\n・未来\n　・will＝その場で決めたこと：（電話が鳴って）I'll get it.\n　・be going to＝前から決めていた予定：I'm going to visit Kyoto.\n　・時刻表のように決まっている予定は、現在形でも言える：The train leaves at 7.\n・進行形＝be＋〜ing。今まさにしている途中：I'm playing tennis now.\n　・「結婚している」のように、もう終わってその状態が続いているときは ing にしない：He is married.\n　・know・like・have（持っている）など、状態を表す動詞は進行形にしない：I know him.\n・日本語の「〜している」につられない：毎日の習慣は現在形（I study English every day.）、今まさにしている途中なら進行形",
    "mapTitle": "時の表し方の地図"
  }
];

export const TALKS: Talk[] = [
  {
    "ph": 1,
    "who": "haru",
    "topic": "I music like.",
    "video": "SVO",
    "q": [
      "先生！「私は音楽が好き」って I music like. って書いたら×だった！日本語の順番どおりなのに！天才かと思ったのに！"
    ],
    "key": [
      "英語は「主語→動詞→何を」の順",
      "動詞は2番目（日本語のように最後ではない）"
    ],
    "kw": [
      "主語→動詞",
      "動詞が2番目",
      "動詞は2番目",
      "動詞を2番目",
      "二番目",
      "動詞の後",
      "動詞のあと",
      "i like music",
      "動詞が先",
      "動詞を先",
      "前に来る",
      "前にくる",
      "like が先",
      "likeが先",
      "like を先",
      "likeを先",
      "like を前",
      "likeを前"
    ],
    "f": [
      "じゃあ「私はテニスをする」は、どの順番！？テニスが先！？",
      "「音楽が好き」なのに、music が後ろでいいの！？"
    ],
    "hint": "英語は「だれが → どうする → 何を」の順番です。日本語は動詞が最後ですが、英語は動詞が2番目に来ます。\nI like music.（S V O）\n\n日本語では「音楽が好き」と言いますが、英語では like のすぐ後ろが「何を（O）」の場所です。"
  },
  {
    "ph": 1,
    "who": "riko",
    "topic": "She stayed calm.",
    "video": "SVC",
    "q": [
      "先生まって。She stayed calm. って「彼女は落ち着いて泊まった」ってこと？stay って「泊まる」じゃん？"
    ],
    "key": [
      "この stay は「〜のままでいる」という意味（彼女は落ち着いたままだった）"
    ],
    "kw": [
      "とどま",
      "のまま",
      "ままだった",
      "ままでいる",
      "イコール",
      "状態が続",
      "落ち着いている",
      "冷静"
    ],
    "f": [
      "じゃあ I stayed at a hotel. の stay は何？これは泊まってるよね？",
      "じゃあ The door remained open. は？ドアも落ち着いてんの？"
    ],
    "hint": "「泊まった」と読みたくなりますよね。stay は「そのまま、とどまる」と考えてみましょう。\n\nShe stayed at a hotel.（彼女はホテルに泊まった）← ホテルに、とどまった\nShe stayed calm.（彼女は落ち着いたままだった）← 落ち着いた状態に、とどまった\n\n場所にとどまれば「泊まる」になります。状態にとどまれば「〜のまま」です。stay の考え方は1つです。\n\nremain も同じです。\nThe door remained open.（ドアは開いたままだった）← 開いた状態に、とどまった"
  },
  {
    "ph": 1,
    "who": "takumi",
    "topic": "I go to school.",
    "video": "SV",
    "q": [
      "先生、この僕としたことが。I go to school. の to は何でしょう？I go school. のほうが、すっきりして美しいのに。"
    ],
    "key": [
      "go は後ろに名詞を直接置けない",
      "だから to でつなぐ（to school は「学校へ」という付け足し）"
    ],
    "kw": [
      "直接",
      "つなぐ",
      "つなげ",
      "つない",
      "前置詞",
      "自動詞",
      "付け足し",
      "置けない",
      "学校へ"
    ],
    "f": [
      "では listen music もいけないのですか？響きは美しいのに。",
      "では I like school. に to が要らないのはなぜです？"
    ],
    "hint": "go は、後ろに「〜を」の名詞を直接置けない動詞です。\n「どこへ」を足したいときは to でつなぎます。to school は「学校へ」という付け足しなので、文の形には数えません。\nI go (to school).＝S V\n\nlive（住む）や listen（聞く）も同じで、live in Tokyo、listen to music と言います。動詞によって、後ろに名詞を直接置けるかどうかが決まっています。",
    "mistake": {
      "t": "なるほど。では「僕は東京に住んでいる」は I live Tokyo. ですね。さすが僕。",
      "fix": "I live in Tokyo.（live も後ろに名詞を直接置けないので in でつなぐ）",
      "kw": [
        "live in",
        "in tokyo",
        "in が要る",
        "inが要る",
        "in がいる",
        "inがいる",
        "in が必要",
        "inが必要",
        "in を付け",
        "inを付け",
        "in をつけ",
        "inをつけ",
        "in でつな",
        "inでつな",
        "前置詞"
      ]
    }
  },
  {
    "ph": 1,
    "who": "haru",
    "topic": "He bought me a present.",
    "video": "SVOO",
    "q": [
      "先生、大事件！He bought me a present. って、彼がぼくを買ったの！？ぼく、いくら！？"
    ],
    "key": [
      "名詞が2つ並ぶと「人に・物を」",
      "「彼が私にプレゼントを買ってくれた」という意味"
    ],
    "kw": [
      "人に",
      "私に",
      "2つ",
      "二つ",
      "物を",
      "くれた"
    ],
    "f": [
      "じゃあ She gave me a pen. は！？ぼく、また何かされた！？",
      "どっちが「〜に」で、どっちが「〜を」なの！？どうやって見分けるの！？"
    ],
    "hint": "give・buy・send・show・teach などは、後ろに名詞を2つ並べられます。順番は「人に → 物を」の順です。\nHe bought me a present.＝彼は私にプレゼントを買ってくれた（S V O O）",
    "mistake": {
      "t": "わかった！じゃあ「先生は私たちに英語を教える」は The teacher teaches English us. だ！天才かもしれん！",
      "fix": "The teacher teaches us English.（人→物の順）",
      "kw": [
        "teaches us english",
        "us english"
      ]
    }
  },
  {
    "ph": 1,
    "who": "mio",
    "topic": "The news made me happy.",
    "video": "SVOC",
    "q": [
      "ねえ先生、The news made me happy. って、ニュースが私を作ったの？教えてくれたら、私のハッピーなニュースも話すね。"
    ],
    "key": [
      "「ニュースが私を幸せにした」という意味（私が幸せな状態を作った）"
    ],
    "kw": [
      "幸せな状態",
      "幸せに",
      "イコール",
      "＝",
      "="
    ],
    "f": [
      "「作った」じゃないなら、make はいつ「作る」なの？",
      "me と happy は、どういう関係なの？気になる。"
    ],
    "hint": "make は「作る」のままで大丈夫です。作ったのは「私」ではなく「私が幸せな状態」だと考えてみましょう。\n\nShe made a cake.（彼女はケーキを作った）\nThe news made me happy.（ニュースが私を幸せにした）← 私が幸せな状態を、作った\nThe news made me sad.（ニュースが私を悲しくさせた）← 私が悲しい状態を、作った\n\n英語でも「私が → 幸せ」の順に、me happy と並べます。",
    "mistake": {
      "t": "わかった！じゃあ「その歌は私を悲しくさせた」は The song made sad me. だね。今度いっしょに聞く？",
      "fix": "The song made me sad.（「私が → 悲しい」の順に、me sad）",
      "kw": [
        "made me sad",
        "me sad"
      ]
    }
  },
  {
    "ph": 1,
    "who": "satoru",
    "topic": "She is in the room.",
    "video": "SVC",
    "q": [
      "先生、be動詞は「＝」だと習いました。では She is in the room. は、彼女＝部屋ですか？おかしくないですか？"
    ],
    "key": [
      "in the room が続くので、この is は「いる」という意味（彼女は部屋にいる）"
    ],
    "kw": [
      "にいる",
      "にある",
      "場所",
      "付け足し",
      "存在"
    ],
    "f": [
      "では My bag is on the desk. は、どういう意味になりますか？",
      "では She is a teacher. のときは、イコールなんですか？"
    ],
    "hint": "is は「いる・ある」だと考えてみましょう。\n\nShe is in the room.（彼女は部屋にいる）\nShe is happy.（彼女は幸せだ）← 幸せな状態でいる\nShe is a teacher.（彼女は先生だ）← 先生という立場でいる\n\n「どこにいるか」も「どんな状態でいるか」も、同じ is で言えます。だから「彼女＝部屋」と考えなくて大丈夫です。\n\n「いる」にあたる言葉なので、is や am は省けません。\nI am in Tokyo.（私は東京にいる）",
    "mistake": {
      "t": "イコールでないなら be動詞は不要ですね。「私は東京にいます」は I in Tokyo. で合っていますか？",
      "fix": "I am in Tokyo.（be動詞は省けない。be動詞そのものが「いる・ある」の意味を持っている）",
      "kw": [
        "i am in tokyo",
        "i'm in tokyo",
        "省けない",
        "省略できない",
        "am が要る",
        "amが要る",
        "am が必要",
        "amが必要",
        "be動詞が要る",
        "be動詞は要る",
        "be動詞が必要",
        "be動詞は必要",
        "be動詞がいる",
        "be動詞はいる"
      ]
    }
  },
  {
    "ph": 1,
    "who": "takumi",
    "topic": "I gave a book him.",
    "video": "SVOO",
    "q": [
      "先生、「彼に本をあげた」を I gave a book him. と書いたら×でした。この僕の英文がですよ？"
    ],
    "key": [
      "並べる順番は「人→物」",
      "物を先にするなら、人の前に to を付ける"
    ],
    "kw": [
      "人→物",
      "人→もの",
      "人が先",
      "人を先",
      "人が前",
      "人を前",
      "人に・物を",
      "人に物を",
      "gave him a book",
      "to him",
      "him を先",
      "himを先",
      "him が先",
      "himが先"
    ],
    "f": [
      "では I gave him a book. なら、合格ですか？",
      "どうしても物を先に言いたい場合は？僕は本を主役にしたいのです。"
    ],
    "hint": "give の後ろに2つ並べるときは、「人に → 物を」の順です。\nI gave him a book.\n\n物を先に言いたいときは、人の前に to を付けます。\nI gave a book to him.（このとき to him は付け足し）",
    "mistake": {
      "t": "理解しました。「友達に手紙を送った」は I sent a letter my friend. ですね。完璧すぎて怖いです。",
      "fix": "I sent my friend a letter. または I sent a letter to my friend.",
      "kw": [
        "sent my friend a letter",
        "to my friend"
      ]
    }
  },
  {
    "ph": 1,
    "who": "riko",
    "topic": "He runs fast.",
    "video": "SV",
    "q": [
      "まって先生。He runs fast. の fast って「〜を」なの？彼ピが速いを走ったって日本語やばくない？"
    ],
    "key": [
      "fast は「〜を」ではなく、動きの様子を足す言葉",
      "文の形は「彼は走る」（S V）"
    ],
    "kw": [
      "様子",
      "速く",
      "付け足し",
      "副詞",
      "どのように"
    ],
    "f": [
      "じゃあ She sings well. の well も同じ感じ？",
      "てか「〜を」かどうかって、どうやって見分けるの？"
    ],
    "hint": "動詞の後ろに来る言葉が、全部「〜を（O）」とは限りません。\nfast は「速く」という、動きの様子を足す言葉（付け足し）です。He runs fast. は、S V（彼は走る）に「速く」を足しただけです。\n\n見分け方は、「〜を」と訳せるかどうか。「速くを走る」は変なので、O ではありません。"
  },
  {
    "ph": 1,
    "who": "mio",
    "topic": "We call him Ken.",
    "video": "SVOC",
    "q": [
      "ねえ先生、We call him Ken. って「ケンを呼ぶ」ってこと？誘う話かと思った。今度の勉強会、先生のことも呼んでいい？"
    ],
    "key": [
      "「私たちは彼をケンと呼ぶ」という意味"
    ],
    "kw": [
      "ケンって呼",
      "と呼ぶ",
      "イコール",
      "彼＝ケン",
      "彼=ケン",
      "him＝ken",
      "him=ken",
      "呼び名"
    ],
    "f": [
      "じゃあ They named the dog Pochi. は？犬も呼んでるの？",
      "him と Ken、順番を逆にしたらダメ？"
    ],
    "hint": "call は「呼ぶ」のままで大丈夫です。後ろに「だれを」と「何と」の2つを並べます。\n\nWe call him Ken.（私たちは彼をケンと呼ぶ）← 彼を、ケンと、呼ぶ\nHis friends call him Tom.（友達は彼をトムと呼ぶ）← 彼を、トムと、呼ぶ\n\n順番は「だれを → 何と」です。\n\nname（名づける）も同じ並べ方です。\nThey named the baby Emma.（赤ちゃんをエマと名づけた）",
    "mistake": {
      "t": "わかった！じゃあ「みんなは私をミオと呼ぶ」は Everyone calls Mio me. だね。先生も呼んでみて？",
      "fix": "Everyone calls me Mio.（「だれを → 何と」の順に、me Mio）",
      "kw": [
        "calls me mio",
        "me mio"
      ]
    }
  },
  {
    "ph": 1,
    "who": "satoru",
    "topic": "made me a cake / made me happy",
    "video": "SVOC",
    "q": [
      "先生、She made me a cake. と She made me happy. は、同じ made me なのに意味が違います。何を根拠に見分けるんですか？"
    ],
    "key": [
      "made me a cake は「私にケーキを作ってくれた」という意味で、made me happy は「私を幸せにした」"
    ],
    "kw": [
      "幸せな状態",
      "イコール",
      "≠",
      "私＝幸せ",
      "私=幸せ",
      "me＝happy",
      "me=happy",
      "幸せにした",
      "ケーキを作ってくれた",
      "私にケーキ"
    ],
    "f": [
      "では He made me angry. は、どちらの形ですか？",
      "では She made me a dress. は、どちらですか？根拠も知りたいです。"
    ],
    "hint": "どちらの make も「作る」です。ちがうのは、何を作ったかです。\n\nShe made me a cake.（彼女は私にケーキを作ってくれた）← 作ったのは、ケーキ\nShe made me happy.（彼女は私を幸せにした）← 作ったのは、私が幸せな状態\n\n迷ったら、me と後ろの言葉を「私は〜だ」とつないでみましょう。\n「私はケーキだ」は変ですよね。だから、私のためにケーキを作った。\n「私は幸せだ」は通じます。だから、私が幸せな状態を作った。",
    "mistake": {
      "t": "では She made me a teacher. も同じで「私に先生を作ってくれた」ですね。理屈は通っていますよね？",
      "fix": "「私は先生だ」とつながるので「私を先生にした」（作ったのは、私が先生である状態）",
      "kw": [
        "先生にした",
        "私を先生",
        "私＝先生",
        "私=先生",
        "me＝a teacher",
        "me=a teacher",
        "svoc",
        "s v o c"
      ]
    }
  },
  {
    "ph": 2,
    "who": "haru",
    "topic": "Wait me.",
    "video": "JITA",
    "q": [
      "先生！「ちょっと待って」を Wait me. って言ったら、変な顔された！ぼくの顔が変だったのかな！？"
    ],
    "key": [
      "wait は後ろに名詞を直接置けない",
      "for でつなぐ（Wait for me.）"
    ],
    "kw": [
      "for",
      "wait for",
      "直接",
      "自動詞",
      "前置詞",
      "置けない"
    ],
    "f": [
      "じゃあ「バスを待ってる」は何て言うの！？今まさに待ってるんだけど！",
      "「〜を待つ」なのに、なんで「〜を」が使えないの！？"
    ],
    "hint": "wait は、後ろに名詞を直接置けない動詞（自動詞）です。「〜を待つ」と言うときは、for でつなぎます。\nWait for me.（私を待って）\n\n日本語では「私を待つ」ですが、英語の wait は「〜を」を直接とれません。"
  },
  {
    "ph": 2,
    "who": "riko",
    "topic": "He married with her.",
    "video": "JITA",
    "q": [
      "まって先生。「彼は彼女と結婚した」を He married with her. って書いたら×なんだけど。「彼女と」なのに with ダメとか、ひとりで結婚する感じ？"
    ],
    "key": [
      "marry は後ろに名詞を直接置ける",
      "だから with は要らない（日本語の「と」につられない）"
    ],
    "kw": [
      "直接",
      "要らない",
      "いらない",
      "married her",
      "他動詞",
      "不要",
      "必要ない"
    ],
    "f": [
      "じゃあ「私と結婚して」はどう言うの？プロポーズ用に知っときたい。",
      "てか、なんで日本語と英語で違うの？"
    ],
    "hint": "marry は、後ろに名詞を直接置ける動詞（他動詞）です。\nHe married her.（彼は彼女と結婚した）\n\n日本語の「〜と」につられて with を付けたくなりますが、要りません。\n反対に、talk（話す）は直接置けない動詞なので、talk to her / talk with her と言います。",
    "mistake": {
      "t": "わかった！じゃあ「彼女と話した」も I talked her. でしょ！with いらないってことね！",
      "fix": "I talked to her. / I talked with her.（talk は直接置けない動詞）",
      "kw": [
        "talked to",
        "talked with",
        "talk to",
        "talk with",
        "前置詞が要る",
        "前置詞がいる",
        "前置詞が必要",
        "to が要る",
        "toが要る",
        "to が必要",
        "toが必要",
        "自動詞"
      ]
    }
  },
  {
    "ph": 2,
    "who": "satoru",
    "topic": "arrived / reached",
    "video": "JITA",
    "q": [
      "先生、I arrived Tokyo. は×で、I reached Tokyo. は○でした。同じ「着いた」です。この違いに、理由はあるんですか？"
    ],
    "key": [
      "reach は直接置ける、arrive は置けない",
      "arrive は in や at でつなぐ"
    ],
    "kw": [
      "直接",
      "arrive in",
      "arrive at",
      "arrived in",
      "arrived at",
      "他動詞",
      "自動詞",
      "前置詞"
    ],
    "f": [
      "では「駅に着いた」は、どう言うのですか？",
      "意味が同じなら、どちらを使ってもいいのですか？"
    ],
    "hint": "意味が同じでも、動詞によって型が違います。\n・reach は直接置ける動詞（他動詞）：reach Tokyo\n・arrive は直接置けない動詞（自動詞）なので、前置詞でつなぐ\n　arrive in Tokyo（広い場所）／arrive at the station（地点）",
    "mistake": {
      "t": "では「駅に着いた」は I reached at the station. で、問題ありませんね？",
      "fix": "I reached the station.（reach は直接置ける。arrive なら arrive at the station）",
      "kw": [
        "reached the station",
        "reach the station",
        "at は要らない",
        "atは要らない",
        "at はいらない",
        "atはいらない",
        "at は不要",
        "atは不要",
        "不要",
        "他動詞",
        "直接"
      ]
    }
  },
  {
    "ph": 2,
    "who": "haru",
    "topic": "The door opened.",
    "video": "JITA",
    "q": [
      "先生、事件！The door opened. って、ドアが開けたの！？ドアに手ないよ！？こわい！"
    ],
    "key": [
      "後ろに名詞がないと「開く」で、あると「開ける」",
      "The door opened. は「ドアが開いた」"
    ],
    "kw": [
      "開いた",
      "開く",
      "両方",
      "名詞がない",
      "名詞が無い",
      "自動詞",
      "あいた",
      "ひらいた"
    ],
    "f": [
      "じゃあ The meeting started. は！？会議が何を始めたの！？",
      "「開く」と「開ける」は、どうやって見分けるの！？"
    ],
    "hint": "open は、両方の使い方ができる動詞です。\n・後ろに名詞を置かないと「開く」（自動詞）\n　The door opened.（ドアが開いた）\n・後ろに名詞を置くと「〜を開ける」（他動詞）\n　I opened the door.（私はドアを開けた）\n\nclose（閉まる／閉める）、start（始まる／始める）も同じです。"
  },
  {
    "ph": 2,
    "who": "takumi",
    "topic": "entered into the room",
    "video": "JITA",
    "q": [
      "先生、「部屋に入った」を I entered into the room. と書いたら×でした。into まで付けた、この丁寧さがですよ？"
    ],
    "key": [
      "enter は後ろに名詞を直接置ける",
      "だから into は要らない"
    ],
    "kw": [
      "直接",
      "要らない",
      "いらない",
      "entered the room",
      "他動詞",
      "不要",
      "必要ない"
    ],
    "f": [
      "では「学校に入った」は、どう言うのですか？華麗に入りたいのです。",
      "「に」が付くのに、なぜ前置詞が要らないのです？"
    ],
    "hint": "enter は、後ろに名詞を直接置ける動詞（他動詞）です。\nI entered the room.\n\n「〜に入る」の「に」につられて into を付けたくなりますが、要りません。\napproach（〜に近づく）も同じで、approach the station と言います（× approach to）。",
    "mistake": {
      "t": "理解しました。「台風が日本に近づいている」は The typhoon is approaching to Japan. ですね。気象予報士になれそうです。",
      "fix": "The typhoon is approaching Japan.（approach も直接置ける）",
      "kw": [
        "approaching japan",
        "approach japan",
        "to は要らない",
        "toは要らない",
        "to はいらない",
        "toはいらない",
        "to は不要",
        "toは不要",
        "不要",
        "他動詞",
        "直接"
      ]
    }
  },
  {
    "ph": 2,
    "who": "satoru",
    "topic": "rise と raise",
    "video": "JITA",
    "q": [
      "先生、rise と raise は、どちらも「上がる」と覚えました。同じ意味の単語が2つ、本当に必要ですか？"
    ],
    "key": [
      "rise は「上がる」で、後ろに名詞を置かない",
      "raise は「〜を上げる」で、後ろに名詞を置く"
    ],
    "kw": [
      "上げる",
      "あげる",
      "自動詞",
      "他動詞",
      "名詞を置く",
      "名詞を置かない",
      "目的語"
    ],
    "f": [
      "では「質問がある人は手を上げて」の「上げて」は、どちらですか？",
      "rise の過去形は何ですか？確認させてください。"
    ],
    "hint": "形が似ていますが、型が違うペアです。\n・rise＝「上がる」（自動詞、後ろに名詞を置かない）\n　The sun rises.（太陽が昇る）\n・raise＝「〜を上げる」（他動詞、後ろに名詞を置く）\n　Raise your hand.（手を上げて）\n\n過去形は rise → rose、raise → raised。",
    "mistake": {
      "t": "では「物価が上がった」は Prices raised. ですね。",
      "fix": "Prices rose.（「上がる」は rise。過去形は rose）",
      "kw": [
        "rose",
        "自動詞",
        "名詞を置かない",
        "raise は上げる",
        "raiseは上げる",
        "raise は〜を上げる",
        "raiseは〜を上げる"
      ]
    }
  },
  {
    "ph": 2,
    "who": "mio",
    "topic": "I go to home.",
    "video": "JITA",
    "q": [
      "ねえ先生、一緒に帰ろうって英語で言いたくて、まず I go to home. って書いたら×だったの。go は to が要るんじゃないの？"
    ],
    "key": [
      "home は「家へ」という意味で、「へ」がもう入っている",
      "だから to は要らない（go home）"
    ],
    "kw": [
      "家へ",
      "「へ」",
      "へが入",
      "へも入",
      "へという意味",
      "への意味",
      "副詞",
      "go home"
    ],
    "f": [
      "じゃあ「そこへ行く」はどう言うの？先生と行きたい場所があるの。",
      "school と home は、何が違うの？"
    ],
    "hint": "go が to でつなぐ動詞なのは、その通りです（go to school）。\nでも home は、ここでは「家へ」という意味の付け足しの言葉で、「へ」の意味がもう入っています。だから to は要りません。\nI go home.\n\nthere（そこへ）、abroad（外国へ）も同じです：go there／go abroad。",
    "mistake": {
      "t": "わかった！じゃあ「学校へ行く」も I go school. でいいんだね。明日は一緒に行く？",
      "fix": "I go to school.（school は名詞なので to が要る）",
      "kw": [
        "go to school",
        "to が要る",
        "toが要る",
        "to がいる",
        "toがいる",
        "to が必要",
        "toが必要",
        "school は名詞",
        "schoolは名詞"
      ]
    }
  },
  {
    "ph": 2,
    "who": "riko",
    "topic": "discussed about",
    "video": "JITA",
    "q": [
      "先生まって。「その問題について話し合った」を We discussed about the problem. って書いたら×なんだけど。「について」どこ行ったの？"
    ],
    "key": [
      "discuss は「〜について話し合う」で、直接置ける",
      "だから about は要らない"
    ],
    "kw": [
      "直接",
      "要らない",
      "いらない",
      "discussed the problem",
      "他動詞",
      "不要",
      "必要ない",
      "入って"
    ],
    "f": [
      "じゃあ「将来について話し合おう」はどう言うの？まじめか。",
      "talk about は○なのに、discuss about はダメなの？なんで？"
    ],
    "hint": "discuss は、「〜について話し合う」という意味まで1語に入っている動詞（他動詞）です。だから about は要りません。\nWe discussed the problem.\n\n反対に、listen（聞く）は直接置けない動詞なので、listen to the story と言います。",
    "mistake": {
      "t": "わかった！じゃあ「その話を聞いた」は I listened the story. っしょ！前置詞いらないやつね！",
      "fix": "I listened to the story.（listen は直接置けない）",
      "kw": [
        "listened to",
        "listen to",
        "to が要る",
        "toが要る",
        "to が必要",
        "toが必要",
        "自動詞",
        "前置詞が要る",
        "前置詞が必要"
      ]
    }
  },
  {
    "ph": 2,
    "who": "mio",
    "topic": "explain me",
    "video": "JITA",
    "q": [
      "ねえ先生、Please explain me this word. って書いたら×だった。teach me English は○なのに。放課後、ゆっくり教えてくれる？"
    ],
    "key": [
      "explain は「人に・物を」の2つを並べられない",
      "人は to でつなぐ（explain this word to me）"
    ],
    "kw": [
      "2つ",
      "二つ",
      "to me",
      "並べられない",
      "並べない",
      "svoo",
      "s v o o",
      "とれない",
      "取れない"
    ],
    "f": [
      "じゃあ「その理由を私に説明して」はどう言うの？",
      "tell は2つ並べていいの？先生に聞いてもらいたい話もあるんだけど。"
    ],
    "hint": "teach・give・tell は、後ろに「人に・物を」の2つを並べられる動詞です（フェーズ1の S V O O）。\nでも explain は2つ並べられません。「人に」は to でつなぎます。\nPlease explain this word to me.\n\nsay も同じで、say it to me と言います（× say me）。",
    "mistake": {
      "t": "わかった！じゃあ「その理由を私に言って」は Say me the reason. だね。先生が私を誘わない理由も言って？",
      "fix": "Tell me the reason. または Say the reason to me.（say は2つ並べられない、tell は並べられる）",
      "kw": [
        "tell me",
        "to me"
      ]
    }
  },
  {
    "ph": 2,
    "who": "takumi",
    "topic": "結局どう見分けるの？",
    "video": "JITA",
    "q": [
      "先生、wait は for が要り、marry は with が要らない。この僕の頭脳をもってしても、覚えきれません。結局どう見分けるんですか？"
    ],
    "key": [
      "「後ろに名詞を直接置けるか」で見分ける（日本語の助詞では判断できない）",
      "動詞を、後ろの言葉とセットで覚える"
    ],
    "kw": [
      "直接",
      "セット",
      "辞書",
      "自動詞",
      "他動詞",
      "後ろの言葉と"
    ],
    "f": [
      "日本語の「〜を」が付いていれば、直接置ける動詞なのですか？",
      "では、新しい動詞は、どうやって覚えればいいのです？僕の記憶力を生かしたい。"
    ],
    "hint": "見分けるポイントは1つ、「後ろに名詞を直接置けるか」です。\n日本語の「〜を」「〜に」「〜と」「〜について」では判断できません（marry は「〜と」なのに直接、wait は「〜を」なのに for）。\n\n覚え方は、動詞1語ではなく、後ろの言葉とセットで覚えること。\nwait for／listen to／arrive at／discuss 〜／marry 〜\n\n迷ったら、辞書の「自」「他」のマークで確かめられます。"
  },
  {
    "ph": 3,
    "who": "riko",
    "topic": "I'm looking for my key.",
    "video": "GUN",
    "q": [
      "まって先生。友達が I'm looking for my key. って言いながらカバンあさってたんだけど。look は「見る」でしょ？鍵のほう見てるだけとか、一生見つからなくない？"
    ],
    "key": [
      "look for は「〜を探す」という意味",
      "部品の意味をつなげず、別の1語として覚える"
    ],
    "kw": [
      "探",
      "1語",
      "一語",
      "別の単語",
      "別の言葉",
      "まとまり",
      "1つの動詞",
      "ひとつの動詞",
      "群動詞"
    ],
    "f": [
      "じゃあ look at と look for は何が違うの？どっちも見てんじゃん。",
      "for の意味から考えちゃダメなの？"
    ],
    "hint": "look for は、「〜を探す」という意味の、別の1語です。look と for の意味をつなげて考えても、「探す」にはたどり着きません。\n\n日本語でも「見る」と「つける」で「見つける」になりますが、「つける」の意味から「見つける」は考えませんよね。それと同じです。\nこのように、動詞＋小さな言葉で別の1語になるまとまりを、群動詞と言います。\n\nまた、look は1語では後ろに名詞を直接置けない動詞なので、I'm looking my key. とは言えません。でも for と合体した look for は、後ろに my key を置けるようになります。"
  },
  {
    "ph": 3,
    "who": "haru",
    "topic": "I ran into my friend.",
    "video": "GUN",
    "q": [
      "先生、事件！「駅で I ran into my friend.」って英文があった！友達に走って突っ込んだの！？友達だいじょうぶ！？"
    ],
    "key": [
      "run into は「偶然会う」という意味",
      "部品の意味から組み立てない"
    ],
    "kw": [
      "偶然",
      "たまたま",
      "ばったり"
    ],
    "f": [
      "じゃあ「スーパーで先生に偶然会った」はどう言うの！？気まずいやつ！",
      "なんで「走る」が「会う」になるの！？"
    ],
    "hint": "run into は、「〜に偶然会う」という意味の、別の1語です。\nrun と into の意味から組み立てると、「走って突っ込む」になってしまいますね。群動詞は、部品に分けずに、まとまりのまま覚えます。\nI ran into my friend at the station.＝駅で友達に偶然会った",
    "mistake": {
      "t": "わかった！じゃあ「昨日、偶然ケンに会った」は、突っ込んでないから I met into Ken yesterday. だ！",
      "fix": "I ran into Ken yesterday.（run into で1語。met にはしない）",
      "kw": [
        "ran into",
        "run into"
      ]
    }
  },
  {
    "ph": 3,
    "who": "takumi",
    "topic": "Pick up it.",
    "video": "GUN",
    "q": [
      "先生、落ちたペンを指して、華麗に Pick up it. と書いたら×でした。Pick up the pen. は○なのに、なぜです？"
    ],
    "key": [
      "it は pick と up の間にはさむ（Pick it up.）",
      "名詞なら、どちらの順番でもよい"
    ],
    "kw": [
      "間に",
      "あいだに",
      "はさ",
      "挟",
      "pick it up"
    ],
    "f": [
      "では Pick the pen up. は、合っていますか？この言い方も気品があります。",
      "them のときは、どうなりますか？"
    ],
    "hint": "pick up（拾う）のような、up・off・on で終わる群動詞は、名詞なら2通りの順番で言えます。\npick up the pen／pick the pen up\n\nでも it・them・me のような短い言葉は、必ず間にはさみます。\nPick it up.（× Pick up it.）\n\nturn off（消す）も同じで、Turn it off.（それを消して）と言います。",
    "mistake": {
      "t": "理解しました。「それを消して」は Turn off it. ですね。僕の輝きは消せませんが。",
      "fix": "Turn it off.（it は turn と off の間にはさむ）",
      "kw": [
        "turn it off"
      ]
    }
  },
  {
    "ph": 3,
    "who": "haru",
    "topic": "I gave up.",
    "video": "GUN",
    "q": [
      "先生！テストが難しくて、友達が I gave up. って言ってた！give は「あげる」で up は「上」だから、何を上にあげたの！？テスト！？"
    ],
    "key": [
      "give up は「あきらめる」という意味",
      "部品の意味から組み立てない"
    ],
    "kw": [
      "あきらめ",
      "諦め"
    ],
    "f": [
      "じゃあ「夢をあきらめないで」はどう言うの！？急に熱いやつ！",
      "up が「上」じゃないなら、何なの！？"
    ],
    "hint": "give up は、「あきらめる」という意味の、別の1語です。give と up をつなげて「上にあげる」と考えても、意味は出てきません。\nI gave up.＝もうあきらめた\n\n後ろに名詞を置くと「〜をあきらめる」です。\nI gave up the plan.（その計画をあきらめた）"
  },
  {
    "ph": 3,
    "who": "mio",
    "topic": "I grew up Tokyo.",
    "video": "GUN",
    "q": [
      "ねえ先生、「私は東京で育った」を I grew up Tokyo. って書いたら×だった。群動詞って後ろに名詞を置けるんじゃないの？ドヤ顔で自己紹介しちゃったんだけど。"
    ],
    "key": [
      "grow up は後ろに名詞を置けない",
      "場所は in でつなぐ（grew up in Tokyo）"
    ],
    "kw": [
      "in tokyo",
      "置けない",
      "おけない",
      "in でつな",
      "inでつな"
    ],
    "f": [
      "じゃあ「大阪で育った」はどう言うの？先生の好きな町も知りたいな。",
      "群動詞なら全部、名詞を置けるんじゃないの？"
    ],
    "hint": "群動詞にも、後ろに名詞を置けるものと置けないものがあります。\nlook for は置けますが（look for my key）、grow up（育つ）は置けません。だから、場所は in でつなぎます。\nI grew up in Tokyo.\n\nget up（起きる）、show up（現れる）も置けない仲間です。\nI get up at six.／He showed up at the party.\n\n自動詞と他動詞と同じで、群動詞ごとに決まっています。",
    "mistake": {
      "t": "わかった！じゃあ「彼はパーティーに現れなかった」は He didn't show up the party. だね。先生は来てくれるよね？",
      "fix": "He didn't show up at the party.（show up も後ろに名詞を置けないので at でつなぐ）",
      "kw": [
        "up at",
        "at the party"
      ]
    }
  },
  {
    "ph": 3,
    "who": "satoru",
    "topic": "Look it for.",
    "video": "GUN",
    "q": [
      "先生、pick it up は it を間にはさむと習いました。なら Look it for. で正しいはずです。なぜ×なんですか？"
    ],
    "key": [
      "for は後ろに名詞が必要な言葉（前置詞）なので、名詞のすぐ前に置く（Look for it.）",
      "間にはさめるのは、最後に1人で立てる up・off・on などのときだけ"
    ],
    "kw": [
      "look for it",
      "すぐ前",
      "前置詞",
      "離れ"
    ],
    "f": [
      "では「それを見て」は、どう言うのですか？",
      "どの言葉なら、間にはさめるのですか？見分ける根拠を知りたいです。"
    ],
    "hint": "小さな言葉には2種類あります。\n\nfor・at・to・into は前置詞といい、字のとおり「名詞の前に置く言葉」です。後ろに名詞がいて、はじめて意味が決まるので、名詞と離れません。\nLook for it.（それを探して）／Listen to it.（それを聞いて）／I ran into him.（彼に偶然会った）\nLook for. で止めると「何を？」となりますね。\n\nいっぽう up・off・on は、文の最後に1人で立てる言葉で、副詞と呼びます。\nPick it up.／Stand up.／I gave up.\n1人で立てるので、it を間にはさめます。\n\n見分け方は、最後に1人で立てるか、後ろに名詞が必要か、です。",
    "mistake": {
      "t": "では「それを聞いて」は Listen it to. になりますね。",
      "fix": "Listen to it.（to は前置詞なので、名詞のすぐ前に置く）",
      "kw": [
        "listen to it"
      ]
    }
  },
  {
    "ph": 3,
    "who": "satoru",
    "topic": "listen to music の to",
    "video": "GUN",
    "q": [
      "先生、listen to music の to music は「付け足し」と習いました。でも listen to で1つの動詞だという人もいます。どちらが正しいんですか？"
    ],
    "key": [
      "どちらの見方でもよい",
      "どちらでも、listen には to が要る"
    ],
    "kw": [
      "どちらでも",
      "どっちでも",
      "両方",
      "好きなほう",
      "好きな方",
      "好み",
      "どちらの見方"
    ],
    "f": [
      "では、私はどちらで覚えればいいですか？",
      "listen music がダメなのは、どちらの考え方でも変わりませんか？"
    ],
    "hint": "どちらの見方でも大丈夫です。\n①listen は後ろに名詞を置けない動詞で、to music は付け足し\n②listen to で、後ろに名詞を置ける1つの群動詞で、music が「何を」にあたる\n\ngo to school も同じで、go＋付け足しと見ても、go to を1つの動詞と見てもかまいません。好きなほうで考えましょう。\n\n大事なのは、listen music とは言わず、to が要ることです。"
  },
  {
    "ph": 3,
    "who": "riko",
    "topic": "put on と wear",
    "video": "GUN",
    "q": [
      "まって先生。put on も wear も「着る」だよね？「彼はいつもメガネをかけている」って、どっち使うのが正解？"
    ],
    "key": [
      "put on は「身につける動作」で、wear は「身につけている状態」",
      "いつもかけているなら wear（He always wears glasses.）"
    ],
    "kw": [
      "状態",
      "wears",
      "いつもかけている",
      "身につけている"
    ],
    "f": [
      "じゃあ「急いでコートを着た」はどっち？遅刻しそうなとき。",
      "てか2つって、結局何が違うの？"
    ],
    "hint": "put on は「身につける動作」で、wear は「身につけている状態」です。\nI put on my coat.＝（今）コートを着た（着る動き）\nHe always wears glasses.＝彼はいつもメガネをかけている（かけている状態）\n\n「いつも」のように、状態を言うときは wear です。",
    "mistake": {
      "t": "わかった！じゃあ「彼女はいつも赤い靴をはいている」は She always puts on red shoes. じゃん！",
      "fix": "She always wears red shoes.（はいている状態なので wear）",
      "kw": [
        "wears",
        "wear"
      ]
    }
  },
  {
    "ph": 3,
    "who": "takumi",
    "topic": "We put off the meeting.",
    "video": "GUN",
    "q": [
      "先生、部活の連絡に We put off the meeting. とありました。put は「置く」off は「離れて」ミーティングを置き去りにして、帰ったのですか？"
    ],
    "key": [
      "put off は「延期する」という意味",
      "部品の意味から組み立てない"
    ],
    "kw": [
      "延期",
      "先延ばし",
      "のばし"
    ],
    "f": [
      "では「旅行を延期した」は、どう言うのですか？僕の海外撮影の話ではありません。",
      "「それを延期しよう」は、どう言うのです？"
    ],
    "hint": "put off は、「〜を延期する」という意味の、別の1語です。\nWe put off the meeting.＝会議を延期した\n\noff で終わる群動詞なので、it のときは間にはさみます。\nLet's put it off.（それを延期しよう）",
    "mistake": {
      "t": "なるほど。「それを来週に延期しよう」は Let's put off it until next week. ですね。さすが僕、予定管理も完璧です。",
      "fix": "Let's put it off until next week.（it は put と off の間にはさむ）",
      "kw": [
        "put it off"
      ]
    }
  },
  {
    "ph": 3,
    "who": "mio",
    "topic": "全部覚えないとダメ？",
    "video": "GUN",
    "q": [
      "ねえ先生、look for に run into に give up。こういうの、全部先に覚えないとダメ？ひとりだと続かないから、一緒に覚えてくれる？"
    ],
    "key": [
      "全部を先に覚えなくてよい。使いたいときに調べて、そのつど自分のものにする",
      "別の1語として、例文ごと覚える"
    ],
    "kw": [
      "調べ",
      "例文",
      "使いたい",
      "そのつど",
      "都度"
    ],
    "f": [
      "じゃあ、知らない群動詞に出会ったらどうすればいい？先生に聞いてもいい？",
      "例文で覚えると、何がいいの？"
    ],
    "hint": "群動詞は、とても種類が多いので、全部を先に覚えようとしなくて大丈夫です。\n使いたいとき、出会ったときに辞書で調べて、そのつど自分のものにしていきましょう。\n\n覚えるときは、部品の意味から組み立てず、別の1語として、例文ごと覚えます。\n例文で覚えると、後ろに名詞を置けるか（grow up in Tokyo）や、it の位置（pick it up）も一緒に覚えられます。"
  },
  {
    "ph": 4,
    "who": "haru",
    "topic": "I don't can swim.",
    "video": "JODO",
    "q": [
      "先生！「私は泳げない」を I don't can swim. って書いたら×だった！否定は don't って習ったのに！ぼく、英語でも溺れてる！"
    ],
    "key": [
      "can と do は同じ仲間（助動詞）なので、2つ並べない",
      "can に not を付ける（I can't swim.）"
    ],
    "kw": [
      "can't swim",
      "cannot swim",
      "can not swim",
      "同じ仲間",
      "並べない",
      "並べられない",
      "1つだけ",
      "一つだけ",
      "ひとつだけ",
      "助動詞は1つ",
      "助動詞が2つ",
      "can に not",
      "canにnot",
      "can に直接"
    ],
    "f": [
      "じゃあ「私は英語を話せない」はどう言うの！？ぼくのことだ！",
      "なんで don't を使っちゃダメなの！？"
    ],
    "hint": "can と do は、どちらも助動詞という同じ仲間です。助動詞は、動詞の前に置く言葉で、置けるのは1つだけです。\ncan がもう入っているので、do を並べることはできません。否定文は、can に直接 not を付けます。\nI can't swim.（I cannot swim.）\n\nI don't swim.（ふだん泳がない）も、I can't swim.（泳げない）も、助動詞に not を付けるという、同じ作り方です。",
    "mistake": {
      "t": "わかった！じゃあ「彼は泳げない」は He doesn't can swim. だ！",
      "fix": "He can't swim.（can があれば doesn't は要らない。can に not を付ける）",
      "kw": [
        "can't swim",
        "cannot swim",
        "can not swim",
        "doesn't は要らない",
        "doesn'tは要らない",
        "doesn't はいらない",
        "doesn'tはいらない",
        "doesn't は不要",
        "doesn'tは不要",
        "can に not",
        "canにnot",
        "並べない",
        "並べられない",
        "同じ仲間"
      ]
    }
  },
  {
    "ph": 4,
    "who": "takumi",
    "topic": "Can you swim?",
    "video": "JODO",
    "q": [
      "先生、「泳ぎますか？」は Do you swim? なのに、「泳げますか？」は Can you swim? です。can には Do が付かないのですか？泳ぎも得意な僕に、教えてください。"
    ],
    "key": [
      "疑問文は、助動詞を前に出す（Can you swim?）",
      "can と do は同じ作り方の仲間なので、can の文に do は要らない"
    ],
    "kw": [
      "前に出す",
      "前に出し",
      "前に出る",
      "前に出て",
      "先頭に",
      "同じ仲間",
      "同じ作り方",
      "1つだけ",
      "一つだけ",
      "ひとつだけ",
      "並べない",
      "並べられない",
      "do は要らない",
      "doは要らない",
      "do はいらない",
      "doはいらない",
      "do は不要",
      "doは不要"
    ],
    "f": [
      "では「ピアノを弾けますか？」は、どう言うのですか？もちろん僕は弾けますけど✨",
      "Do you can swim? ではいけないのですか？"
    ],
    "hint": "疑問文は、助動詞を前に出すだけで作れます。can も do も同じ助動詞の仲間なので、作り方は同じです。\nYou can swim. → Can you swim?\n\nDo you swim? も、do を前に出した形です。\ncan がもう前に出ているので、do を足す必要はありません。助動詞は1つの文に1つだけなので、Do you can swim? とは言いません。"
  },
  {
    "ph": 4,
    "who": "riko",
    "topic": "I like music. の否定",
    "video": "JODO",
    "q": [
      "まって先生。I like music. を否定にしたら I don't like music. だったんだけど。元の文に do なんていなかったじゃん。don't どこから湧いたの？"
    ],
    "key": [
      "I like music. には do が隠れている",
      "否定文では、隠れていた do が顔を出して not が付く（I don't like music.）"
    ],
    "kw": [
      "隠れて",
      "隠れた",
      "かくれて",
      "かくれた",
      "顔を出",
      "表に出",
      "見えない",
      "省略され",
      "i do like",
      "(do)",
      "（do）"
    ],
    "f": [
      "じゃあ「私はコーヒーを飲まない」はどう言うの？うち甘党だし。",
      "do って、もともとどこにいたの？"
    ],
    "hint": "実は I like music. にも、do が隠れています。\nI (do) like music.\n\nふつうの文では、do は表に出てきません。でも、否定文や疑問文では、隠れていた do が顔を出します。\nI don't like music.／Do you like music?\n\nI can't swim. と同じで、助動詞に not が付いているだけです。",
    "mistake": {
      "t": "わかった！じゃあ「私は犬が好きじゃない」は I not like dogs. っしょ！",
      "fix": "I don't like dogs.（隠れていた do を出して、not を付ける）",
      "kw": [
        "don't like dogs",
        "do not like",
        "don't が要る",
        "don'tが要る",
        "don't が必要",
        "don'tが必要",
        "do が要る",
        "doが要る",
        "do が必要",
        "doが必要",
        "do を出",
        "doを出",
        "隠れていた",
        "顔を出"
      ]
    }
  },
  {
    "ph": 4,
    "who": "haru",
    "topic": "He can swims.",
    "video": "JODO",
    "q": [
      "先生！「彼は泳げる」を He can swims. って書いたら×！he のときは s を付けるって聞いたから、ちゃんと付けたのに！えらいのに！"
    ],
    "key": [
      "助動詞のあとの動詞は、元の形（He can swim.）",
      "主語が he でも、s は付けない"
    ],
    "kw": [
      "元の形",
      "もとの形",
      "原形",
      "s は付けない",
      "sは付けない",
      "s はつけない",
      "sはつけない",
      "s を付けない",
      "sを付けない",
      "s は要らない",
      "sは要らない",
      "s はいらない",
      "sはいらない",
      "s は不要",
      "sは不要",
      "swim のまま",
      "swimのまま"
    ],
    "f": [
      "じゃあ「彼女は上手に歌える」はどう言うの！？s は！？付けたい！",
      "Does he swim? の swim に s がないのも、同じやつ！？"
    ],
    "hint": "助動詞のあとの動詞は、いつも元の形です。\nHe can swim.\n主語が he でも she でも、can のあとの動詞に s は付きません。\n\nDoes he swim? の swim に s がないのも、同じ理由です。does という助動詞のあとなので、元の形になります。",
    "mistake": {
      "t": "わかった！じゃあ「彼は明日来るよ」は He will comes tomorrow. だ！",
      "fix": "He will come tomorrow.（will も助動詞なので、後ろの動詞は元の形）",
      "kw": [
        "will come tomorrow",
        "come tomorrow",
        "元の形",
        "もとの形",
        "原形",
        "s は付けない",
        "sは付けない",
        "s はつけない",
        "sはつけない",
        "s は要らない",
        "sは要らない",
        "s はいらない",
        "sはいらない",
        "s は不要",
        "sは不要"
      ]
    }
  },
  {
    "ph": 4,
    "who": "satoru",
    "topic": "Does he like music?",
    "video": "JODO",
    "q": [
      "先生、He likes music. を疑問文にすると Does he like music? で、likes の s が消えます。消えた s は、どこへ行ったんですか？"
    ],
    "key": [
      "likes の s は、隠れている does の印",
      "does が顔を出すと、s は does へ移り、動詞は元の形に戻る（Does he like music?）"
    ],
    "kw": [
      "does の印",
      "doesの印",
      "does へ移",
      "doesへ移",
      "does に移",
      "doesに移",
      "does のほう",
      "doesのほう",
      "does の方",
      "doesの方",
      "does に付",
      "doesに付",
      "隠れて",
      "隠れた",
      "かくれて",
      "顔を出",
      "元の形",
      "もとの形",
      "原形"
    ],
    "f": [
      "では「彼女はテニスをしますか？」は、どう言うのですか？",
      "Does he likes music? にならないのは、なぜですか？"
    ],
    "hint": "主語が he・she・it のとき、隠れている do は does になります。\nHe (does) like music.\n\nふつうの文では does が隠れているので、その印として、動詞に s が付きます。\nHe likes music.\n\n疑問文や否定文で does が顔を出すと、s は does のほうへ移るので、動詞は元の形に戻ります。\nDoes he like music?／He doesn't like music.",
    "mistake": {
      "t": "では「彼女は犬が好きじゃない」は She doesn't likes dogs. ですね。s は残るはずです。",
      "fix": "She doesn't like dogs.（s は doesn't に移っているので、動詞は元の形）",
      "kw": [
        "doesn't like dogs",
        "does not like",
        "doesn't に移",
        "doesn'tに移",
        "does に移",
        "doesに移",
        "元の形",
        "もとの形",
        "原形",
        "s は要らない",
        "sは要らない",
        "s はいらない",
        "sはいらない",
        "s は不要",
        "sは不要",
        "s は付けない",
        "sは付けない",
        "s を取",
        "sを取"
      ]
    }
  },
  {
    "ph": 4,
    "who": "riko",
    "topic": "Do you like music? の Do",
    "video": "JODO",
    "q": [
      "まって先生。do って「する」って意味でしょ？じゃあ Do you like music? は「音楽が好きをする？」ってこと？日本語こわれてない？"
    ],
    "key": [
      "疑問文の Do は「する」ではなく、隠れていた助動詞の do が前に出ただけ",
      "Can you swim? と同じ作り方"
    ],
    "kw": [
      "隠れて",
      "隠れた",
      "かくれて",
      "かくれた",
      "前に出",
      "意味はない",
      "意味がない",
      "意味を足さない",
      "意味はありません",
      "意味がありません",
      "「する」ではな",
      "「する」じゃな",
      "助動詞の do",
      "助動詞のdo",
      "can you swim",
      "同じ作り方"
    ],
    "f": [
      "じゃあ Do you play tennis? の Do も同じ？",
      "なんで can のときは Do を付けないの？"
    ],
    "hint": "この Do は「する」という意味ではありません。I like music. に隠れていた助動詞の do が、疑問文にするために前に出ただけです。だから、Do 自体は意味を足しません。\n\nCan you swim? の can が前に出るのと、同じ作り方です。\n\n「する」の do は、I do my homework.（宿題をする）のように、動詞の場所にいるときです。",
    "mistake": {
      "t": "わかった！じゃあ「あなたは泳げますか？」は疑問文だから Do you can swim? ね！",
      "fix": "Can you swim?（can も do と同じ助動詞なので、2つ並べない。can を前に出す）",
      "kw": [
        "can you swim",
        "並べない",
        "並べられない",
        "1つだけ",
        "一つだけ",
        "ひとつだけ",
        "can を前",
        "canを前",
        "can が前",
        "canが前",
        "do は要らない",
        "doは要らない",
        "do はいらない",
        "doはいらない",
        "do は不要",
        "doは不要",
        "同じ仲間"
      ]
    }
  },
  {
    "ph": 4,
    "who": "mio",
    "topic": "You should study more.",
    "video": "JODO",
    "q": [
      "ねえ先生、別の先生に You should study more. って言われた。「もっと勉強しろ！」って命令？こわいから、先生が一緒に勉強して？"
    ],
    "key": [
      "should は「〜したほうがいい」というすすめ",
      "命令ではない（命令は Study more. のように動詞から始める）"
    ],
    "kw": [
      "ほうがいい",
      "方がいい",
      "ほうが良い",
      "方が良い",
      "すすめ",
      "勧め",
      "薦め",
      "アドバイス",
      "命令ではな",
      "命令じゃな",
      "動詞から始"
    ],
    "f": [
      "じゃあ「早く寝たほうがいいよ」はどう言うの？先生に言ってあげたいの。",
      "命令とは、どう違うの？"
    ],
    "hint": "should は「〜したほうがいい」くらいの、すすめる言葉です。命令ではありません。\nYou should study more.＝もっと勉強したほうがいいよ\n\n命令なら、Study more.（もっと勉強しなさい）のように、動詞から始めます。\n\nshould も助動詞なので、後ろの動詞は元の形です。"
  },
  {
    "ph": 4,
    "who": "mio",
    "topic": "Will you…? と Shall we…?",
    "video": "JODO",
    "q": [
      "ねえ先生、Will you help me? と Shall we dance? って、どっちも「〜しませんか？」だよね？文化祭で誘うとき、どっちを使えばいい？"
    ],
    "key": [
      "Will you 〜? は「〜してくれる？」（お願い）",
      "Shall we 〜? は「〜しようか？」（さそう）"
    ],
    "kw": [
      "してくれる",
      "お願い",
      "頼みごと",
      "依頼",
      "しようか",
      "しましょう",
      "さそう",
      "さそい",
      "誘う言い方",
      "誘いの",
      "一緒に",
      "いっしょに"
    ],
    "f": [
      "じゃあ「窓を開けてくれる？」はどう言うの？",
      "作り方は、Can you swim? と同じ？"
    ],
    "hint": "Will you 〜? は「〜してくれる？」と、相手にお願いする言い方です。\nWill you help me?＝手伝ってくれる？\n\nShall we 〜? は「（一緒に）〜しようか？」と、さそう言い方です。\nShall we dance?＝踊りましょうか？\n\n主語を見ると分かります。you はあなたがすること、we は私たちですることです。\nどちらも、助動詞（will・shall）を前に出すだけの、同じ作り方です。"
  },
  {
    "ph": 4,
    "who": "takumi",
    "topic": "It may rain.",
    "video": "JODO",
    "q": [
      "先生、天気予報で It may rain. と聞きました。may は「〜してもいい」ですよね？つまり、雨に降る許可が出たのですか？この僕の許可もなく？"
    ],
    "key": [
      "may には「〜かもしれない」の意味がある",
      "It may rain. は「雨が降るかもしれない」という意味"
    ],
    "kw": [
      "かもしれな",
      "可能性",
      "もう1つの意味",
      "もう一つの意味",
      "別の意味",
      "推量"
    ],
    "f": [
      "では「彼は家にいるかもしれない」は、どう言うのですか？",
      "may がどちらの意味か、どう見分けるのです？"
    ],
    "hint": "may には、2つの意味があります。\n・〜してもいい：You may sit here.（ここに座ってもいいですよ）\n・〜かもしれない：It may rain.（雨が降るかもしれない）\n雨に「降ってもいい」と許可は出せないので、It may rain. は「かもしれない」のほうです。\n「かもしれない」は、話す人が「そこまで確かではない」と思っているときの言い方です。"
  },
  {
    "ph": 4,
    "who": "haru",
    "topic": "He must be tired.",
    "video": "JODO",
    "q": [
      "先生、大変！友達がぼくを見て He must be tired. って言ってた！must は「〜しなければならない」でしょ！？ぼく、疲れなきゃいけないの！？"
    ],
    "key": [
      "must には「〜に違いない」の意味がある",
      "He must be tired. は「彼は疲れているに違いない」という意味"
    ],
    "kw": [
      "違いな",
      "ちがいな",
      "に決まって",
      "きっと",
      "もう1つの意味",
      "もう一つの意味",
      "別の意味",
      "推量",
      "確信"
    ],
    "f": [
      "じゃあ「あなたは寝なきゃダメ」はどう言うの！？",
      "must が「〜に違いない」か「しなきゃ」か、どう見分けるの！？"
    ],
    "hint": "must には、2つの意味があります。\n・〜しなければならない：You must go now.（もう行かないといけません）\n・〜に違いない：He must be tired.（彼は疲れているに違いない）\nHe must be tired. は、様子を見て「きっとそうだ」と思ったときの言い方です。「疲れなさい」という命令ではありません。\n「しなければならない」で意味が合わないときは、「に違いない」で考えましょう。"
  },
  {
    "ph": 4,
    "who": "satoru",
    "topic": "結局、助動詞って何？",
    "video": "JODO",
    "q": [
      "先生、can は「できる」should は「〜したほうがいい」で、意味はバラバラです。なのに、なぜ全部「助動詞」という同じ名前なんですか？do も仲間ですか？"
    ],
    "key": [
      "助動詞は動詞の前に置く言葉で、do も同じ仲間",
      "作り方はみんな同じ（前に出す・not を付ける・後ろは元の形）"
    ],
    "kw": [
      "動詞の前",
      "同じ仲間",
      "仲間です",
      "入ります",
      "前に出す",
      "not を付け",
      "notを付け",
      "not をつけ",
      "notをつけ",
      "元の形",
      "もとの形",
      "原形",
      "作り方は同じ",
      "作り方が同じ",
      "同じ作り方",
      "作り方はみんな"
    ],
    "f": [
      "では I do like music. の do は、何ですか？",
      "can と do は、どこが同じなのですか？"
    ],
    "hint": "助動詞は、動詞の前に置く言葉です。can（できる）や should（したほうがいい）のように気持ちを足したり、疑問文・否定文を作ったりします。\n\ndo も同じ仲間で、作り方はみんな同じです。\n・疑問文は前に出す：Can you swim?／Do you swim?\n・否定文は not を付ける：I can't swim.／I don't swim.\n・後ろの動詞は元の形\n\nちがうのは、do がふつうの文では隠れていることだけです。\n隠れていた do は、強めたいときにも姿を見せます。\nI do like music.＝本当に音楽が好きなんです"
  },
  {
    "ph": 5,
    "who": "haru",
    "topic": "I play tennis.",
    "video": "GENZAI",
    "q": [
      "先生！「今、テニスをしてるよ！」を I play tennis now. って書いたら×だった！今してるのに、なんで現在形じゃないの！？現在って名前なのに、詐欺じゃない！？"
    ],
    "key": [
      "今している途中は I'm playing tennis now.",
      "現在形は「今この瞬間」ではなく、いつもすることを表す"
    ],
    "kw": [
      "i'm playing",
      "i am playing",
      "現在進行形",
      "be動詞",
      "いつも",
      "ふだん",
      "普段",
      "習慣"
    ],
    "f": [
      "じゃあ I play tennis. は、いつテニスしてるの！？今じゃないの！？",
      "「現在」形なのに、今のことじゃないの！？名前と中身が違くない！？"
    ],
    "hint": "「今テニスをしている」は、I play tennis now. ではなく I'm playing tennis now. です。\nI play tennis. は、「（ふだん）テニスをする」という意味です。\n今まさにしているのではなく、いつもすることを言っています。\n現在形は、「今この瞬間」ではなく、「ふだん・いつも」のことを表す形です。\n今まさにしている途中なら、I'm playing tennis now.（今テニスをしている）と言います。"
  },
  {
    "ph": 5,
    "who": "riko",
    "topic": "I study English yesterday.",
    "video": "KAKO",
    "q": [
      "まって先生。「昨日英語を勉強した」を I study English yesterday. って書いたら×なんだけど。yesterday って書いてあるじゃん。昨日って分かるでしょ、普通！"
    ],
    "key": [
      "終わったことは、動詞の形を変える（studied）",
      "yesterday があっても、形は変える"
    ],
    "kw": [
      "studied",
      "形を変え",
      "形が変わ",
      "過去形",
      "ed",
      "過去の形"
    ],
    "f": [
      "じゃあ「昨日テニスをした」はどう言うの？",
      "てか yesterday があるのに、なんで動詞まで変えるの？意味わかんないんだけど"
    ],
    "hint": "英語は、もう終わったことを言うとき、動詞の形を変えます。\nI studied English yesterday.\n日本語でも「勉強する」を「勉強した」と変えますよね。\nそれと同じで、yesterday があっても、動詞の形は変えます。\n多くの動詞は -ed を付けます（play → played）。\nでも、形がまったく変わる動詞もあります：go → went、meet → met、eat → ate。",
    "mistake": {
      "t": "わかった！じゃあ「昨日学校に行った」は、-ed を付けて I goed to school yesterday. っしょ！",
      "fix": "I went to school yesterday.（go は形がまったく変わる）",
      "kw": [
        "went",
        "形がまったく",
        "形が変わ",
        "不規則"
      ]
    }
  },
  {
    "ph": 5,
    "who": "satoru",
    "topic": "I'm knowing him.",
    "video": "SHINKO",
    "q": [
      "先生、「彼のことを知っている」を I'm knowing him. と書いたら×でした。「〜している」は ing だと習ったのに、なぜ know だけ違うんですか？"
    ],
    "key": [
      "know は状態を表す動詞なので、進行形にしない（I know him.）",
      "日本語の「〜している」でも、ing にするとは限らない"
    ],
    "kw": [
      "i know him",
      "状態",
      "進行形にしない",
      "ing にしない",
      "ingにしない",
      "進行形にできない"
    ],
    "f": [
      "じゃあ「私は犬が好き」は I'm liking dogs. なの？like も「〜してる」の仲間じゃない？",
      "なんで know は ing にできないの？理由、聞きたい。"
    ],
    "hint": "know（知っている）は、状態を表す動詞です。\n「知る」という動きが途中で続いているのではなく、「知っている」という状態そのものを表します。\nだから、進行形にせず、I know him. と言います。\nlike（好きだ）、have（持っている）、want（ほしい）も同じ仲間です。\n日本語の「〜している」につられて ing にしないようにしましょう。",
    "mistake": {
      "t": "では「私はこの本を持っています」は I'm having this book. ですね。「〜している」ですから。",
      "fix": "I have this book.（have（持っている）も状態を表す動詞なので、進行形にしない）",
      "kw": [
        "i have",
        "状態",
        "進行形にしない",
        "ing にしない",
        "ingにしない"
      ]
    }
  },
  {
    "ph": 5,
    "who": "haru",
    "topic": "He play tennis.",
    "video": "GENZAI",
    "q": [
      "先生！「彼はテニスをする」を He play tennis. って書いたら×だった！I play tennis. は○だったのに！ぼくのときだけ優しい！？"
    ],
    "key": [
      "主語が he・she・it なら、動詞に s を付ける（He plays tennis.）",
      "I・you・複数のときは付けない"
    ],
    "kw": [
      "he plays",
      "s を付け",
      "sを付け",
      "s をつけ",
      "sをつけ",
      "三人称",
      "s が付",
      "sが付",
      "sがつ"
    ],
    "f": [
      "じゃあ「ケンは毎日走る」は何て言うの！？s は付くの！？付けたい！",
      "they のときも s が要るの！？ぼく、全員に付けたくなってきた！"
    ],
    "hint": "現在形では、主語が he・she・it（自分と相手以外の1人・1つ）のとき、動詞に s を付けます。\nHe plays tennis.\nMy mother、Ken、the dog のような「1人・1つ」も同じです。\nI と you、複数（they, we）のときは付けません。",
    "mistake": {
      "t": "わかった！じゃあ「私の母は毎朝コーヒーを飲む」は My mother drink coffee every morning. だ！",
      "fix": "My mother drinks coffee every morning.（my mother も「1人」なので s）",
      "kw": [
        "drinks",
        "s を付け",
        "sを付け",
        "s をつけ",
        "sをつけ",
        "1人",
        "一人",
        "三人称"
      ]
    }
  },
  {
    "ph": 5,
    "who": "mio",
    "topic": "will と be going to",
    "video": "MIRAI",
    "q": [
      "ねえ先生、来週京都に行く予定で、I will visit Kyoto. って書いたら、「前から決めてたなら I'm going to のほうが自然」って直されたの。will だと何がダメなの？分かったら、京都の旅行プランを一緒に考えてほしいな"
    ],
    "key": [
      "前から決めていた予定は be going to",
      "will は「その場で決めた」こと"
    ],
    "kw": [
      "going to",
      "前から",
      "決めてい",
      "決まっていた",
      "タイミング",
      "決めた時",
      "その場で",
      "予定"
    ],
    "f": [
      "じゃあ、友だちに「のどかわいた」って言われて「飲み物買ってくるよ」って言うときは？今、決めたの。",
      "前から予定してたこと以外は、will のほうがいいの？どっちでも通じるでしょ？"
    ],
    "hint": "どちらも未来のことですが、決めたタイミングが違います。\nwill＝その場で決めたこと：（電話が鳴って）I'll get it.（私が出ます）。\nbe going to＝前から決めていた予定：I'm going to visit Kyoto next week.（来週京都に行くつもり。\nもう決めている）。\nどちらでも通じることはありますが、「いつ決めたか」で選びます。",
    "mistake": {
      "t": "わかった！じゃあ、電話が鳴ったときの「私が出ます！」は I'm going to answer it! ね！",
      "fix": "I'll get it! / I'll answer it!（その場で決めたことは will）",
      "kw": [
        "i'll",
        "i will",
        "will",
        "その場"
      ]
    }
  },
  {
    "ph": 5,
    "who": "takumi",
    "topic": "Did you went?",
    "video": "KAKO",
    "q": [
      "先生。「昨日、学校に行った？」を Did you went to school yesterday? と書いたら×でした。過去の話ですから went でしょう？この僕が間違えるなんて、納得いきません。"
    ],
    "key": [
      "did を使ったら、動詞は元の形（Did you go?）",
      "過去を表すのは did だけで、went にはしない"
    ],
    "kw": [
      "did you go",
      "元の形",
      "もとの形",
      "原形",
      "did が過去",
      "didが過去"
    ],
    "f": [
      "じゃあ「昨日テレビを見なかった」は何て言うの？この僕が、もう間違えないように。",
      "過去の話なのに、なんで go に戻すの？"
    ],
    "hint": "「〜した？」と聞くときは、did が「過去」を引き受けます。\nだから、後ろの動詞は元の形に戻します。\nDid you go to school yesterday?\n「〜しなかった」も同じです：I didn't go.\n過去を表すのは、did か went のどちらか1回だけです。",
    "mistake": {
      "t": "わかった！じゃあ「彼女は来た？」は Did she came? ですね！",
      "fix": "Did she come?（did のあとは元の形）",
      "kw": [
        "did she come",
        "元の形",
        "もとの形",
        "原形",
        "come"
      ]
    }
  },
  {
    "ph": 5,
    "who": "riko",
    "topic": "I am play tennis now.",
    "video": "SHINKO",
    "q": [
      "まって先生。「今テニスをしている」を I am play tennis now. って書いたら×。am 付けたのに！am 付ければ「してる」になるんじゃないの？無理なんだけど"
    ],
    "key": [
      "「今している途中」は be動詞＋〜ing（I am playing）",
      "am と play をそのまま並べない"
    ],
    "kw": [
      "i'm playing",
      "i am playing",
      "be動詞",
      "ing",
      "セット",
      "playing"
    ],
    "f": [
      "じゃあ「彼は今、寝てる」はどう言うの？",
      "てか am だけじゃダメなの？ing だけでも無理？"
    ],
    "hint": "「今まさにしている途中」は、be動詞＋〜ing の2つをセットで使います。\nI am playing tennis now.\nam だけ、ing だけでは足りません。\nam と play をそのまま並べることはできないので、play を playing にします。",
    "mistake": {
      "t": "わかった！じゃあ「私は今、昼ごはんを食べている」は I am eat lunch now. っしょ！",
      "fix": "I am eating lunch now.（eat も ing にする）",
      "kw": [
        "eating",
        "ing",
        "be動詞",
        "セット"
      ]
    }
  },
  {
    "ph": 5,
    "who": "mio",
    "topic": "The train leaves at 7.",
    "video": "MIRAI",
    "q": [
      "ねえ先生、「電車は7時に出発します」を The train will leave at 7. って書いたら、「時刻表なら現在形でいいよ」って直されたの。will でも未来なのに、なんで？分かったら、7時の電車で一緒に出かけない？"
    ],
    "key": [
      "時刻表のように決まっている予定は、現在形で言える",
      "will がなくても未来のことを表せる"
    ],
    "kw": [
      "時刻表",
      "決まって",
      "決まった予定",
      "現在形で",
      "変わらない"
    ],
    "f": [
      "じゃあ「授業は9時に始まる」はどう言うの？一緒に出席しよ？",
      "時刻表の予定は、will を付けたらダメなの？"
    ],
    "hint": "時刻表のように、もう決まっていて変わらない予定は、現在形で言えます。\nThe train leaves at 7.（電車は7時に出発します）。\n「いつもそう決まっている」ことなので、現在形の「いつも」の感じと同じです。\n学校の時間割や、お店の開く時間も同じです：The store opens at 10.\n時刻表の予定に will を付けても通じますが、現在形のほうが自然です。"
  },
  {
    "ph": 5,
    "who": "satoru",
    "topic": "He is marrying.",
    "video": "SHINKO",
    "q": [
      "先生、「彼は結婚している」を He is marrying. と書いたら×でした。「〜している」は ing のはずです。それとも、「結婚している」は「している」ではないのですか？"
    ],
    "key": [
      "「結婚している」は終わったあとの状態なので He is married.",
      "ing は途中を表すので、終わったあとの状態の「〜している」は ing にしない"
    ],
    "kw": [
      "married",
      "状態",
      "終わったあと",
      "終わった後",
      "ing は途中",
      "ingは途中",
      "途中"
    ],
    "f": [
      "じゃあ「窓が開いてる」は何て言うの？「開いてる」も同じ「状態」？",
      "He is marrying. って書くと、どういう意味になるの？"
    ],
    "hint": "日本語の「〜している」には、今まさに途中という意味のほかに、もう終わって、その状態が続いているという意味もあります。\n「結婚している」は、結婚式の途中ではなく、結婚したあとの状態です。\n英語の ing は「途中」を表すので、ここでは使いません。\nHe is married.（結婚している状態）と言います。\nHe is marrying her. だと「彼女と結婚しようとしているところ」になります。",
    "mistake": {
      "t": "では「その虫は死んでいる」は The bug is dying. ですね。「〜している」ですから。",
      "fix": "The bug is dead.（dying は死にかけている途中を表す。死んだあとの状態は dead）",
      "kw": [
        "dead",
        "状態",
        "死にかけ",
        "途中"
      ]
    }
  },
  {
    "ph": 5,
    "who": "takumi",
    "topic": "毎日勉強している",
    "video": "GENZAI",
    "q": [
      "先生。「私は毎日英語を勉強している」は I'm studying English every day. ですよね？「している」ですから、ing でしょう。毎日勉強している僕に、間違いはないはずです。"
    ],
    "key": [
      "毎日の習慣は現在形（I study English every day.）",
      "日本語の「〜している」ではなく、「今まさにか、いつもか」で選ぶ"
    ],
    "kw": [
      "i study english every day",
      "習慣",
      "いつも",
      "現在形",
      "今まさに",
      "毎日"
    ],
    "f": [
      "じゃあ「今まさに英語を勉強してる」は何て言うの？今の僕、最高に輝いてる瞬間だから。",
      "日本語の「してる」で決めちゃダメなの？僕の感覚だと、ing なんだけど。"
    ],
    "hint": "毎日の習慣は、「〜している」と言っても現在形です。\nI study English every day.\n日本語の「〜している」には、「今まさにしている途中」と「いつもしている」の2つの意味があります。\n英語では、今まさにしている途中なら進行形（I'm studying English now.）、いつもしていることなら現在形です。\n日本語の「〜している」ではなく、今まさにか、いつもかで選びましょう。"
  }
] as Talk[];
