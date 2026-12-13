# it-vs-one 確認結果(manavillage-checker、2026-12-13)

対象: `web/content/english/articles/it-vs-one.md`(author: kaz、type: general)
読んだもの: manavillage-checker.md、common.md、english/planning/workflow.md、記事本文のみ(依頼に従い、topic-map・提案・personal-brain は見ていない)

## 機械チェック

```
# check-article: it-vs-one
  ・description: 137字
  ・本文内の内部リンク: 0本（）
  ・本文: 約3871字（目安5000字。水増しより短さを優先）

不合格（1件）
  ✗ 本文内の内部リンクが2本未満
```

- 「どうもKAZです！」は機械チェックに引っかかっていない(大文字の KAZ を拾えていないとみられる)。下の「書き方」で指摘する。

## 事実・出典(重要度: 高)

- 「STEP 3：Apply ── 判定法はたった1つ。」「the で言える → it」 — 記事の中で自分で紹介した the one(「The one with strawberries」)が、この判定法では「the で言える → it」になってしまい、判定法と矛盾する。「it ＝ the + 名詞」「one ＝ a + 名詞」は、the one・this one・a blue one などの例外を含まない近似で、「判定法はたった1つ」「これだけ」と言い切ると誤りになる場面がある。British Council も the one / the big one を one の基本用法として挙げている。https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/one-ones
- 「（ちなみにカフェで「アイスコーヒー1杯」の意味で a cold one と言う人も…」 — 確認できない主張。辞書で a cold one は「冷えたビール」のくだけた言い方(Dictionary.com: informal, a glass, can, or bottle of cold beer)。コーヒーの意味で使う、という裏づけは見つからない。注意書きとして入れるなら、ビールの意味のほうが読者には役に立ち、いまの記述は誤解を招く。https://www.dictionary.com/browse/cold-one
- 「I don't like hot coffee. I prefer a cold one.」を ❌ にしている点 — 「不可算名詞に one を使わない」という規則自体は確認できた(Cambridge 系の English Grammar Today の写し: "We don't use one to refer back to uncountable nouns")。ただし coffee は「1杯」の意味で a coffee と数えるのがふつう(記事の括弧書きもそれを認めている)ので、coffee は「不可算名詞の例」として選ぶと、❌ が言い切れなくなる。例を選ぶなら、数えにくい名詞(water・information など、記事が並べている語)のほうが規則と合う。https://learnercraft.github.io/docugrammar/english-grammar/egt/nouns-pronouns-and-determiners/pronouns/One
- 「Q6. I love green tea, but I don't like cold ( ).」 — tea も coffee と同じく a tea(1杯)と数えられる語で、「tea は不可算なので」と言い切るのは単純化しすぎ。また、STEP 3 は「it か one かを選ぶ」問題として始めたのに、Q6 の答えだけ空欄に名詞(tea)を入れる形になり、問題の形式とずれている。
- 「Yes, I have it.」への面接官の反応(「どこかで拾った免許の話？」) — Do you have a driver's license? に Yes, I have one. が自然なこと自体は、one ＝ a + 名詞の規則で説明がつく。ただし、Yes, I have it. と言うと「どこかで拾った免許」のように聞こえる、という聞こえ方の主張は、辞書・文法書で確認できない。また、この質問への最も一般的な返事は Yes, I do. で、記事はそれに触れていない。
- 「Sure, here's one.」→「偽造免許の束を持ってる人みたいになります」 — here's one が「何枚かあるうちの1枚」に聞こえるのは one の意味から説明できるが、「偽造免許の束」のように聞こえる、という強さは確認できない。例え話として書くなら問題ないが、いまは聞こえ方の事実のように読める。
- 「次に「Do you have a ___?」と聞かれたら、迷わず Yes, I have one.」 — 一般化しすぎ。Do you have a minute? / Do you have a cold? などには当てはまらず、ふつうの短い返事は Yes, I do.。「迷わず」と全部に当てはめると誤用を生む。
- 「英語歴10年の大人でも平気で間違えるやつです」「相手は笑って流してくれるので、本人は一生気づかない」 — 学習者の誤用の多さ・頻度についての主張で、確認できる出典がない。小ネタの範囲(他愛のない共感)を超えて、事実のように読める。
- 「たったこれだけで、あなたの英語は「通じる英語」から「自然な英語」に一段上がります」「「自然な英語」の正体は…小さな正確さの積み重ねなんです」 — 意見・効果の主張が、事実のように書かれている(workflow.md 4章「個人の意見が一般的な事実のように書かれていないか」)。
- 「itは、世界に1つしかない“あの個体”を指さします」 — 「同一物を指す」なら正しいが、「世界に1つしかない」は言いすぎ(Q4「自分の財布＝世界に1つ」も同じ)。it は「話に出た、その同じもの」を指すだけで、唯一性は条件ではない。
- 表の「one … 同種の別物」 — Q3(Is there a convenience store…? ── there's one)では、前に特定の店が出ていないので「別物」ではない。「別物」は Q2・Q5 のような場合だけに当てはまり、定義としてずれる。

## 読みやすさ・薄さ

- 「今日この記事を読み終わるころには…「ペン貸して？」の返事を微妙に間違え続けることになります」 — 導入で約束した「ペン貸して？」の返事が、本文に一度も出てこない。読者はその答えを待ったまま終わる。
- 「逆に、これを知らないまま英会話を続けると…誰かのペンを“盗んだことに”なり続けます」 — ペンの場面も「盗んだことになる」理屈も本文にないので、なぜ盗んだことになるのか読者にはわからない。導入と締めだけが、本文にない話(おそらく削られた例)を前提にしている。
- 「STEP 2：決定的な違いは…」「結論から言います。」 — common.md 2-1d「結論を先に書く型は使わない」(話の順序は 引っかかり → 少し考えさせる → 答え → 落とし穴 → 持ち帰り)に当たる。表で答えを先に出し、そのあと例を再掲する流れ。
- 「### it は「指名手配」」「### one は「オーディション」」の例文 — STEP 1 と同じ2文(I lost my umbrella. I can't find it. / I need to buy one.)をもう一度ボックスで出していて、重なり。新しい例が1つもない。
- 「指名手配」「オーディション」の例え — 指名手配は「特定の1人」と対応するが、オーディションは「条件に合う人なら誰でも」より「選考」のイメージが強く、②の the one では「最終合格者が決まった」と、one が特定にも使えることの説明に流用されていて、例えが仕組みと1対1に対応していない(common.md 2-4「説明する仕組みと対応させる」)。
- 「### 世の中には2種類の人間しかいない」 — 見出しは「2種類」なのに本文は3種類(it の人・one の人・両方の人)を挙げていて食い違う。中身も「自然な英語は小さな正確さの積み重ね」という意見だけで、削っても困らない段落。
- 「日本語の感覚を使う」(workflow.md 新しい流れ)の観点 — 訳文「青いのがいい」「イチゴが乗ってるやつ」のように、日本語の「の」「やつ」が one に近い働きをしているのに、それを使った体感の説明がない。辞書的な「the + 名詞 / a + 名詞」の規則から入っていて、「身近な一言で理由を言い切る → 対比 → 変な文で体感 → 日本語から英語へ」の型(workflow.md)になっていない。
- 見出し「STEP 1」「STEP 2」「STEP 3：Apply」「おまけ」「地雷注意」 — 中身の種類のラベル(common.md 2-1d「見出しは、ラベルにしない」)。とくに「STEP 3：Apply」は英語のラベルで、見出しだけでは話が追えない。「STEP 1/2/3」の型は手順書のようで、AI の文章に見えやすい。
- 「答えはすぐ下に書いてあります。」と Q1〜Q6 — 問題の直下に答えがあるので、読者が考える前に答えが目に入る(「自分で文を作って初めて身につく」という締めの主張と食い違う)。
- 会話の例(👮 Can I see your driver's license? ほか)と Q1〜Q6 — 日本語訳がない。対象読者は初級〜中級なので、Q4・Q5 などはわからない読者が出る。また例文が `> ` 引用+絵文字・❌⭕ の形で、workflow.md「Kaz の書き方の約束」の例文の書き方(英文と訳の2行、間違い例は `NG: `)になっていない。「I want blue one. はNGです」も本文の中に埋まっていて、例文ボックスになっていない。
- 「……はい、これが典型的な 雰囲気英語勢 の発想です」「ここで読むのをやめた人は…」「ここまで読んで「なるほど、わかった」と思ったあなた。残念ながら、まだ身についていません」「1週間後に差がつくのはどっちか。言うまでもないですよね？」 — 読者を見下す・脅す言い方が導入と締めに集中していて、読む気を削ぐ(common.md 2-4「特定の属性を揶揄しない」、2-1d「読む気を削ぐ書き方」)。「1週間後に差がつく」も確認できない効果の主張。
- 「もうこれだけ覚えて帰ってもいいくらいです」「これだけ。では実際にやってみましょう」「3分だけください」「今日のテーマは it と one の違い です」 — 自分の文章を実況するメタ発言(common.md 2-1d「AI の文章に見える書き方」)。
- 「（ちなみにカフェで…）」「（ここで引っかかった人、さっきの地雷注意をもう一回どうぞ）」 — 本文の途中の注釈の括弧書き(common.md 2-1d)。
- 太字の多さ — ほぼ全段落に太字があり、どこが大事か逆にわかりにくい(common.md 2-1d「太字の乱用」)。表の中の 🔍🎤、会話の 👮🙋🧑‍💼 などの絵文字も多い。
- 「まとめ：今日から「なんとなく it」は卒業」のあと — まとめの後に締めが7段落続き、長い(common.md 2-1d「締めは書き手の言葉で、短く」)。最後の「コメント欄に書いてみてください」は commentPrompt と内容が重なる。
- 内部リンク 0本 — 機械チェックで不合格。related には articles-a-the と can-vs-could があるが、本文中のリンクがない。a と the の記事は「the + 名詞 / a + 名詞」の言い換えと直接つながるので、本文から張れる所がある。

## 個人ブログに見える言い方

- 「どうもKAZです！今日のテーマは…」 — workflow.md 0章「個人ブログに見える言い方(「Kazです」…)は、囲みの外では避ける」にそのまま当たる。署名(author: kaz)で著者は示されるので、本文の冒頭の名乗りは不要。機械チェックは大文字の「KAZ」を拾っていないため通っているが、ルール上は同じ扱い。導入も、場面か問いから始める(common.md 2-1d)という基準から外れて、あいさつと説明から入っている。

## 確認できたこと

- one は前に出た「a + 可算名詞」の代わり、複数は ones、the one / which one、形容詞のあとの one(the big one): British Council LearnEnglish https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/one-ones
- 形容詞などが前に付く one には限定詞(a/an, the, this, your)が必要(→「I want blue one. はNG」は正しい)、one は不可算名詞を受けない、ones は数詞の直後に単独で使わない: English Grammar Today(Cambridge)の写し https://learnercraft.github.io/docugrammar/english-grammar/egt/nouns-pronouns-and-determiners/pronouns/One
- 「it ＝ 特定(the + 名詞の代わり)、one ＝ 不特定(a + 名詞の代わり)」という説明は、日本語の学習サイトでも一般的: https://nativecamp.net/blog/20230224-it
- 例文 I lost my umbrella. I can't find it. / I need to buy one.、These shoes are old. I'll buy new ones.、Which cake do you want? ── The one with strawberries.、Q1〜Q5 の答え(It / one / one / it / ones)は、上の規則と合っていて、英文として自然。訳も自然。
- Do you have your driver's license with you? ── Yes, I have it right here. は自然で、it の説明として正しい。
- Cambridge Dictionary の文法ページ(dictionary.cambridge.org/grammar/british-grammar/one-and-ones)は 403 で開けなかった。
- a cold one の意味(冷えたビール、くだけた言い方): https://www.dictionary.com/browse/cold-one

## 上位記事にない情報

- 上位の NativeCamp の記事(https://nativecamp.net/blog/20230224-it)は、ペンの貸し借り・牛乳(不可算→some)・the one・ones を扱うが、練習問題はない。この記事の新しい点は、免許証の2つの場面(資格として持っているか=one/手元の1枚=it)の対比と、6問の練習。
- 逆に、上位記事にある「ペンを貸して」の場面は、この記事では導入と締めで触れるだけで本文にないので、いまは上位記事より薄い所になっている。
