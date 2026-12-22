# AGENTS.md

六曜よみ：旧暦の月日・読み方・並び・一般的な解釈から、六曜6つ（先勝・友引・先負・仏滅・大安・赤口）を当てる1日5問の学習ゲーム。旧暦の2日から後の日を当てたときは、正解のあとに「1日の六曜から、いくつ先？」（6つ）も選ぶ。六曜の決まりの問題も出る。`index.html` と `data.js`（問題の種類）を GitHub Pages で公開する。

## 準備（最初に一度）

```bash
bash scripts/setup.sh   # Node.js（版は .nvmrc）を確かめ、検査の依存とブラウザを入れる。何度実行してもよい
```

Claude Code のクラウドセッションでは `.claude/settings.json` のフックが自動で実行する。

## push する前の確認

```bash
node qa/run.mjs   # 問題（13種類×3000問：選び肢・答えは1つ・答えと2段目が出典の決め方どおり・出典）・今日の5問と上級（3年分）・とことん・通しで遊ぶ・続きから・2段目・復習・幅320px・PWA・引き継ぎ・見やすさ（CI の QA と同じ）
```

## このリポジトリの決まり

- 中身は国立国会図書館「日本の暦」の「吉凶を表す言葉①六曜」（URL は `data.js` の `SRC`）に書いてあることだけ（2026-12-04・12-07 に読んだ。要点は共有フォルダ games/rokuyo-research.md）。決め方はページの「1月、7月（旧暦）の1日（朔日）に先勝を当て、以後順に配当」と表の基準日による（旧暦 M月D日 は ((M-1)+(D-1)) % 6 番目）。種類を足すときも資料を読み、`qa/run.mjs` の表（`KIJUN`・`YOMI`・`ALTYOMI`・`IMI`・`TOKI`・`FACT`）にも足す。QA は data.js とは別に、基準日から1日ずつ数えて答えを確かめる。
- 扱うのは六曜の順・旧暦の月の1日の六曜・そこからの数え方・読み方・ページの表の一般的な解釈・伝わったころと広まったころだけ。閏月・新暦の日付から旧暦を出す計算は出さない（QA が見る）。和暦よみ（wareki-yomi）・干支よみ・雑節よみ（zassetsu-yomi）と重ねない。
- 言い方：遊び方と「このゲームについて」と README に、吉凶の意味は一般的な解釈でどれが正しいという基準は無いこと、新暦の日付は資料で確かめることを置く。吉凶に根拠があるとも、迷信だとも決めつけない（QA が見る）。
- 問題は2つの形。名前の問題（旧暦の月日・読み方・並び・一般的な解釈）は六曜6つから選ぶ。旧暦の2日から後の月日の問題だけ、正解したら2段目で「1日の六曜から、いくつ先？」（1日と同じ／1つ先〜5つ先）を選ぶ。やさしいは選び肢3つ、ふつう・むずかしいは4つ（むずかしいはまぎらわしい相手を必ず入れる。月日の問題は1つ数えちがえた次の六曜、ほかは `PAIR`）。並びの問題では問いの六曜を選び肢に入れない。決まりの問題は答え1つとまちがい2〜3つで、2段目は無い。2回目のヒントはまちがいを消して2つにしぼり、要点（`key`）も見せる。
- 今日の5問（やさしい2・ふつう2・むずかしい1、種類は重ねない）・上級（むずかしい3、今日のむずかしいと別）は日本時間の日付の種で決まり、だれでも同じ。`Math.random()` は練習・とことんの種だけ。乱数は `sort` の比較の中で引かない。`KINDS`・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる。公開後は変えず、変えるときは QA の `PINS`（3日分の5問と上級）を作り直して理由を PR に書く。`data.js` を変える PR は自動ではマージされない（`hold_paths`）。
- 上級の種類は 2026-12-24 から `hardPick`（`data.js` の部品。shared-workflows `template/parts/data/hardPick.js` の写しで、ここでは直さない）で回して選び、前の日の上級と重ならない（足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほか）。2026-12-24 より前の日は作ったときのまま。QA が見る（shared-workflows `incidents/2026-12-22-hard-kinds-repeat.md`）。
- ★はまちがい＋ヒントの数（0で★3・1で★2・2以上で★1）。上級はヒントなし。時間制限なし。
- 好きなだけ遊べる：チケット・ライフ・回数制限・🔒で開くモードを入れない（shared-workflows `routines/game-dev.md` F1〜F7。QA が見る）。とことん（`runs.e`）はまちがえても続き、「ここで降りる」で終わる。
- 1問を深くする：`depth.js` と `qa/depth-check.mjs` は shared-workflows `template/` の写しで、ここでは直さない。自信あり・2段目「1日の六曜から、いくつ先？」・復習（1→3→7日後）。記録 `rky-v1`・文字 `rky-fs`・復習 `rky-depth`。
- 共有は遊ぶ人が押したときに開くリンクだけ。シェアの文に問題・答えを出さない。感想は Issue フォーム（`.github/ISSUE_TEMPLATE/feedback.yml`）を開くだけ。応援は Ko-fi へのただのリンクだけ。
- 外へ通信しない（CSP の `connect-src 'self'` を広げない）。見やすさ（`<!-- a11y:begin -->`〜`end`・`qa/a11y.mjs`）と引き継ぎ（`transfer.js`・`qa/transfer-check.mjs`）は shared-workflows `template/` の写しで、ここでは直さない。
- 画面の土台は流星群よみ（ryusei-yomi）から写した（ひな形の部品は `node scripts/new-game.mjs` で入れた）。写し元の言葉が残っていないかを QA が見る。保存の読み直しは共通部品 GameStore（`<!-- store:begin -->`〜`end`。shared-workflows `template/store/store.js` の写しで、ここでは直さない）。
- PWA：画面のファイルを足したら `sw.js` の `SHELL` にも足し、中身を大きく変えたら `CACHE` の版を上げる。アイコンは `node tools/make-icons.cjs`、`og.png` は `node tools/make-og.cjs`。
- 公開リポジトリなので、個人情報・鍵を入れない。

## 公開

- GitHub Pages は `main` のルート（`/`）を公開する。PR の QA と Secret scan が ✅ になると `automerge.yml` が自動でマージする。止めたいときは下書きにするか、ラベル「自動マージしない」を付ける。
- `sw.js`・`manifest.webmanifest`・`data.js` を変える PR は自動ではマージされない（`hold_paths`）。CodeRabbit のレビューを読み、手でマージする直前に今の head へのレビューを読み直す。CodeRabbit は PR に `@coderabbitai review` とコメントして頼む。

## 共通のきまり

- PR の作り方・マージの仕方は satou-aaaaa/shared-workflows の `routines/pr.md`、全体のきまりは `routines/common.md` に従う。
- CI の部品は shared-workflows の共通部品を呼ぶ。リポジトリ側の .github/workflows には呼び出しと設定値だけを書く。
- Claude 以外の AI・人が作業するときは、shared-workflows の `routines/tool-map.md` と `routines/without-claude.md` を読む。
