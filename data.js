// 六曜よみの問題を作る（ブラウザと node の両方で使う）。
// 中身は、国立国会図書館「日本の暦」の「吉凶を表す言葉①六曜」に書いてあることだけ（2026-12-04・12-07 に読んだ。要点は共有フォルダ games/rokuyo-research.md）。
// 決め方は、ページの「1月、7月（旧暦）の1日（朔日）に先勝を当て、以後順に配当」と表の基準日による：旧暦 M月D日 は ((M-1)+(D-1)) % 6 番目。
// 閏月は出さない。新暦の日付から旧暦を出す計算はしない（旧暦の月日を問題に書く）。吉凶に根拠があるとは言わない（意味は「一般的な解釈」とだけ言う）。
// 1問は、旧暦の月日・読み方・並び・一般的な解釈から六曜（6つ）を選ぶ（月日の問題は正解したら2段目「1日の六曜から、いくつ先？」）か、六曜の決まりの問いに答える。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS を作り直して PR に理由を書く。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    ndl: ["国立国会図書館「日本の暦」吉凶を表す言葉①六曜", "https://www.ndl.go.jp/koyomi/chapter3/s3.html"],
  };

  // 1段目の答えになる六曜（並びの順）
  const TERMS = ["先勝", "友引", "先負", "仏滅", "大安", "赤口"];
  // 読み方（ページの最初の読み）と、ほかの読み
  const YOMI = ["せんしょう", "ともびき", "せんぷ", "ぶつめつ", "たいあん", "しゃっく"];
  const ALT = { 0: ["せんかち", "さきかち"], 1: ["ゆういん"], 2: ["せんぶ", "せんまけ", "さきまけ"], 4: ["だいあん"], 5: ["じゃっく", "しゃっこう", "じゃっこう", "せきぐち"] };
  // 一般的な解釈（ページの表の「意味」。どれが正しいという基準はない、とページにある）
  const IMI = ["急ぐことは吉", "祝い事は良いが、葬式などの凶事を忌む", "何事も控えめに、平静を保つ日", "万事凶。葬式や法事は構わない", "万事大吉。特に婚礼に良い", "凶日。特に祝事は大凶。火の元・刃物に注意"];
  const TOKI = { 0: "午前は吉、午後は凶", 1: "朝夕は吉、正午は凶", 2: "午前は凶、午後は吉", 5: "正午は吉、朝夕は凶" };
  // まぎらわしい相手（むずかしいは必ず選び肢に入れる）。月日の問題は1つ数えちがえた「次の六曜」
  const PAIR = { 0: 2, 1: 5, 2: 0, 3: 4, 4: 3, 5: 1 };
  const NEXT = (a) => (a + 1) % 6;

  // 2段目「1日の六曜から、いくつ先？」の6つ。名前と sub に1段目の答えの言葉を書かない
  const GROUPS = {
    s0: { name: "1日と同じ", sub: "例：7日・13日" },
    s1: { name: "1つ先", sub: "例：2日・8日" },
    s2: { name: "2つ先", sub: "例：3日・9日" },
    s3: { name: "3つ先", sub: "例：4日・10日" },
    s4: { name: "4つ先", sub: "例：5日・11日" },
    s5: { name: "5つ先", sub: "例：6日・12日" },
  };
  const GRP_WHY = {};
  for (const g of Object.keys(GROUPS)) GRP_WHY[g] = "日の数から1を引き、6つでひと回りする六曜を順に進めます。";
  const GSRC = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, ["ndl"]]));
  const GK = Object.keys(GROUPS);

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  // part:wrongByRank:begin（shared-workflows の template/parts/data/wrongByRank.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function wrongByRank(R, ans, pool, n) { const u = [...new Set(pool)].filter((v) => v !== ans), lo = u.filter((v) => v < ans), hi = u.filter((v) => v > ans); if (lo.length + hi.length < n) return pickN(R, u, n); const a = Math.max(0, n - hi.length), b = Math.min(n, lo.length), r = a + Math.floor(R() * (b - a + 1)); return [...pickN(R, lo, r), ...pickN(R, hi, n - r)]; }
  // part:wrongByRank:end
  // part:freshTag:begin（shared-workflows の template/parts/data/freshTag.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function freshTag(tag, from) { const m = /\|(\d{4}-\d\d-\d\d):/.exec(String(tag || "")); return !m || m[1] >= from; }
  // part:freshTag:end
  // 数の選び肢は、2026-12-24 以降の日と練習だけ「正解より小さい選び肢の数」をどれも同じ割合にする（正解がいつも大きさの真ん中、をなくす。過去の日の問題は変えない）
  let FRESH = false;
  const numOf = (o) => { const ms = String(o).replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(?:\.\d+)?万?/g); return ms && ms.length === 1 ? parseFloat(ms[0]) * (ms[0].endsWith("万") ? 1e4 : 1) : NaN; };
  function wrongOf(R, ans, ws, n) {
    const u = [...new Set(ws)].filter((x) => x !== ans), byNum = new Map(u.map((x) => [numOf(x), x]));
    if (!FRESH || typeof ans !== "string" || !Number.isFinite(numOf(ans)) || byNum.has(NaN) || byNum.size !== u.length || byNum.size < n || byNum.has(numOf(ans))) return pickN(R, ws, n);
    return wrongByRank(R, numOf(ans), [...byNum.keys()], n).map((v) => byNum.get(v));
  }
  const MEDIA = { hi: "旧暦の月日", yomi: "読み方", narabi: "並び", imi: "一般的な解釈", fact: "六曜の決まり" };

  // 言葉の選び肢：やさしいは3つ、ふつう・むずかしいは4つ。むずかしいはまぎらわしい相手 p を必ず入れる
  function distract(R, a, lv, p, ex = -1) {
    const all = TERMS.map((_, i) => i).filter((i) => i !== a && i !== ex);
    if (lv === 0) return pickN(R, all, 2);
    if (lv === 2) return [p, ...pickN(R, all.filter((i) => i !== p), 2)];
    return pickN(R, all, 3);
  }
  const first = (m) => (m - 1) % 6; // 旧暦 m月1日の六曜の番号
  const offName = (o) => (o === 0 ? "1日と同じ" : `${o}つ先`);
  // 月日の問題。d0〜d1：日の範囲。two：2段目を出すか（1日の問題は出さない）
  function hiQ(d0, d1, two, sit) {
    return (R, lv) => {
      const m = ri(R, 1, 12), d = ri(R, d0, d1), a = (first(m) + d - 1) % 6, o = (d - 1) % 6, si = ri(R, 0, sit.length - 1), ds = distract(R, a, lv, NEXT(a));
      const why = d === 1 ? `旧暦の${m}月1日は${TERMS[a]}です。1月・7月の1日が先勝で、月が1つ進むと1日の六曜も1つ進みます。`
        : `旧暦の${m}月1日は${TERMS[first(m)]}。${d}日は1日の${d - 1}日後で、6つでひと回りするので${offName(o)}の${TERMS[a]}です。`;
      return { type: "act", media: MEDIA.hi, q: sit[si](m, d), opts: shuffle(R, [a, ...ds]).map((i) => TERMS[i]), ans: TERMS[a], m, d, why, grp: two ? GK[o] : null, gwhy: two ? `${d}日は1日の${d - 1}日後。6つでひと回りするので、1日の${TERMS[first(m)]}から${offName(o)}です。` : "", rev: false, v: `${m}.${d}:${si}:${ds.join(".")}` };
    };
  }
  // 六曜の名前を選ぶ問題。pick(R)：{ a：答えの番号, q：問い, p：まぎらわしい相手 }
  function nameQ(col, pick) {
    return (R, lv) => {
      const x = pick(R), ds = distract(R, x.a, lv, x.p, x.ex);
      return { type: "act", media: MEDIA[col], q: x.q, opts: shuffle(R, [x.a, ...ds]).map((i) => TERMS[i]), ans: TERMS[x.a], rev: false, v: `${x.v}:${ds.join(".")}` };
    };
  }
  // 決まりの問題。ans：答え、ws：まちがいの選び肢の候補（やさしいは2つ、ほかは3つ使う）、sit：問いの言い方
  // more：数の選び肢で、正解が大きさの真ん中ばかりにならないよう足した候補（2026-12-24 以降の日と練習だけ使う。過去の日の問題は変えない）
  function fact(sit, ans, ws, more = []) {
    return (R, lv) => {
      const all = FRESH ? ws.concat(more) : ws, si = ri(R, 0, sit.length - 1), ds = wrongOf(R, ans, all, lv === 0 ? 2 : 3);
      return { type: "fact", media: MEDIA.fact, q: sit[si], opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${ds.map((d) => all.indexOf(d)).join(".")}` };
    };
  }
  // A：六曜の名前を答える問題（答えは問題ごとに決まる）。F：決まりの問題
  const A = (id, lv, col, name, look, key, why, make) => ({ id, lv, a: 0, ans: null, grp: null, col, name, look, key, why, src: ["ndl"], make });
  const F = (id, lv, name, look, key, why, make) => ({ id, lv, a: -1, ans: null, grp: null, col: "fact", name, look, key, why, src: ["ndl"], make });
  const NL = "国立国会図書館「日本の暦」では、";
  const HOW = "1月・7月の1日が先勝。月が1つ進むと、1日の六曜も1つ進みます。";
  const KEY = "1日の六曜から、日の数から1を引いた数だけ順に進めます（6つでひと回り）。";

  const KINDS = [
    // ---- やさしい ----
    A("t1", 0, "hi", "旧暦の月の1日", HOW, "1日（朔日）の六曜は月で決まります。1月・7月は先勝、2月・8月は友引です。",
      NL + "1月・7月（旧暦）の1日に先勝を当て、以後順に配当するとしています。",
      hiQ(1, 1, false, [(m) => `旧暦の${m}月1日（朔日）の六曜は？`, (m) => `旧暦${m}月の1日は、どの六曜？`, (m) => `旧暦の${m}月の朔日（1日）にあたる六曜は？`])),
    A("yomi", 0, "yomi", "六曜の読み方", "漢字の読みをそのまま思い出します。", "せんしょう・ともびき・せんぷ・ぶつめつ・たいあん・しゃっく、の順です。",
      "「日本の暦」は、先勝（せんしょう）・友引（ともびき）・先負（せんぷ）・仏滅（ぶつめつ）・大安（たいあん）・赤口（しゃっく）などの読みを挙げています。",
      nameQ("yomi", (R) => { const a = ri(R, 0, 5), s = ri(R, 0, 2); return { a, p: PAIR[a], q: [`「${YOMI[a]}」と読む六曜は？`, `「${YOMI[a]}」は、どの六曜？`, `読み方が「${YOMI[a]}」なのは？`][s], v: `${a}.${s}` }; })),
    A("jun", 0, "narabi", "六曜の並び（次）", "先勝・友引・先負・仏滅・大安・赤口の順です。", "同じ月の中では、この順にくり返します。赤口の次は先勝にもどります。",
      NL + "現在の六曜の順を、先勝・友引・先負・仏滅・大安・赤口としています。1日から順に配当します。",
      nameQ("narabi", (R) => { const x = ri(R, 0, 5), s = ri(R, 0, 2), a = NEXT(x); return { a, ex: x, p: PAIR[a] === x ? NEXT(a) : PAIR[a], q: [`同じ月の中で、${TERMS[x]}の次の日の六曜は？`, `六曜の並びで、${TERMS[x]}の次は？`, `${TERMS[x]}の翌日（同じ月の中）は？`][s], v: `${x}.${s}` }; })),
    // ---- ふつう ----
    A("t2", 1, "hi", "旧暦の月日（6日まで）", HOW, KEY,
      NL + "1日に決まった六曜を当て、以後順に配当するとしています。",
      hiQ(2, 6, true, [(m, d) => `旧暦の${m}月${d}日の六曜は？`, (m, d) => `旧暦${m}月${d}日は、どの六曜？`, (m, d) => `旧暦の${m}月${d}日にあたる六曜は？`])),
    A("mae", 1, "narabi", "六曜の並び（前）", "先勝・友引・先負・仏滅・大安・赤口の順です。", "1つ前にもどります。先勝の前は赤口です（同じ月の中）。",
      NL + "現在の六曜の順を、先勝・友引・先負・仏滅・大安・赤口としています。",
      nameQ("narabi", (R) => { const x = ri(R, 0, 5), s = ri(R, 0, 2), a = (x + 5) % 6; return { a, ex: x, p: PAIR[a] === x ? (a + 5) % 6 : PAIR[a], q: [`同じ月の中で、${TERMS[x]}の前の日の六曜は？`, `六曜の並びで、${TERMS[x]}の1つ前は？`, `${TERMS[x]}の前日（同じ月の中）は？`][s], v: `${x}.${s}` }; })),
    A("imi", 1, "imi", "一般的な解釈", "ページの表の「意味」から選びます。", "解釈は様々で、どれが正しいという基準はありません。",
      NL + "表に一般的な解釈を示し、意味の解釈は様々で、どれが正しいという基準はないとしています。",
      nameQ("imi", (R) => { const a = ri(R, 0, 5), s = ri(R, 0, 1); return { a, p: PAIR[a], q: [`一般的な解釈で「${IMI[a]}」とされるのは？`, `「${IMI[a]}」。一般的な解釈では、どの六曜？`][s], v: `${a}.${s}` }; })),
    F("kijun", 1, "1日が決まる月", "1つの六曜が、1年に2つの月の1日になります。", "6つの六曜を12の月に当てるので、6か月はなれた2つの月です。",
      NL + "先勝は1月・7月、友引は2月・8月、先負は3月・9月の1日（基準日）としています。",
      (R, lv) => { const a = ri(R, 0, 5), si = ri(R, 0, 2), MP = (i) => `${i + 1}月と${i + 7}月`, ws = TERMS.map((_, i) => i).filter((i) => i !== a), ds = pickN(R, ws, lv === 0 ? 2 : 3);
        return { type: "fact", media: MEDIA.fact, q: [`旧暦で、1日（朔日）が${TERMS[a]}になる月は？`, `${TERMS[a]}が1日にくる旧暦の月は？`, `表の基準日で、${TERMS[a]}の1日はどの月？`][si], opts: shuffle(R, [a, ...ds]).map(MP), ans: MP(a), rev: false, v: `${a}.${si}:${ds.join(".")}` }; }),
    // ---- むずかしい ----
    A("t3", 2, "hi", "旧暦の月日（7日から）", HOW, KEY,
      NL + "1日に決まった六曜を当て、以後順に配当するとしています。",
      hiQ(7, 30, true, [(m, d) => `旧暦の${m}月${d}日の六曜は？`, (m, d) => `旧暦${m}月${d}日は、どの六曜？`, (m, d) => `旧暦の${m}月${d}日にあたる六曜は？`])),
    F("onaji", 2, "1日と同じ六曜の日", "6つでひと回りします。", "1日の6日後の7日に、1日と同じ六曜にもどります。",
      NL + "1日に決まった六曜を当て、以後順に配当するとしています。六曜は6つなので、7日に同じ六曜にもどります。",
      (R, lv) => { const m = ri(R, 1, 12), si = ri(R, 0, 2), ws0 = ["6日", "8日", "5日", "12日", "9日"], ws = FRESH ? ws0.concat(["3日", "4日"]) : ws0, ds = wrongOf(R, "7日", ws, lv === 0 ? 2 : 3);
        return { type: "fact", media: MEDIA.fact, q: [`旧暦の${m}月1日は${TERMS[first(m)]}。同じ月で、次に${TERMS[first(m)]}になるのは何日？`, `旧暦${m}月で、1日と同じ六曜がはじめてまた来るのは何日？`, `旧暦の${m}月で、2日以降で最初に1日と同じ六曜になる日は？`][si], opts: shuffle(R, ["7日", ...ds]), ans: "7日", rev: false, v: `${m}.${si}:${ds.map((d) => ws.indexOf(d)).join(".")}` }; }),
    F("denrai", 2, "日本に伝わったころ", "ずっと昔、中国から伝わりました。", "六曜は14世紀ごろに中国から日本に伝えられました。",
      NL + "六曜は14世紀ごろに中国から日本に伝えられたとしています。",
      fact(["六曜が中国から日本に伝えられたのは、いつごろ？", "六曜が日本に伝わったのは？", "中国から六曜が伝わった時期は？"], "14世紀ごろ", ["8世紀ごろ", "18世紀ごろ", "明治のはじめ", "昭和のはじめ"])),
    F("hiromaru", 2, "広く行われるようになったころ", "伝わってからずっと後です。", "広く行われるようになったのは、幕末以降のことです。",
      NL + "六曜が広く行われるようになったのは幕末以降のこととしています。",
      fact(["六曜が広く行われるようになったのは、いつ以降？", "日本で六曜が広まったのは？", "六曜がよく使われるようになった時期は？"], "幕末以降", ["奈良時代", "平安時代", "鎌倉時代", "戦国時代"])),
    A("yomi2", 2, "yomi", "六曜のほかの読み方", "読み方は1つだけではありません。", "先勝はせんかち、先負はせんまけ、赤口はじゃっく・せきぐちとも読みます。",
      "「日本の暦」は、先勝（せんかち）・友引（ゆういん）・先負（せんまけ）・大安（だいあん）・赤口（じゃっく・せきぐち）などの読みも挙げています。",
      nameQ("yomi", (R) => { const ks = Object.keys(ALT).map(Number), a = ks[ri(R, 0, ks.length - 1)], j = ri(R, 0, ALT[a].length - 1), s = ri(R, 0, 1); return { a, p: PAIR[a], q: [`「${ALT[a][j]}」とも読む六曜は？`, `読み方の1つに「${ALT[a][j]}」があるのは？`][s], v: `${a}.${j}.${s}` }; })),
    A("toki", 2, "imi", "一般的な解釈（時刻）", "午前・午後、朝夕・正午で分かれます。", "先勝は午前が吉、先負は午後が吉、友引は朝夕が吉、赤口は正午が吉、という解釈です。",
      "「日本の暦」は一般的な解釈として、先勝は午前が吉、先負は午後が吉、友引は朝夕が吉、赤口は正午が吉などを示しています。基準はないとしています。",
      nameQ("imi", (R) => { const ks = Object.keys(TOKI).map(Number), a = ks[ri(R, 0, ks.length - 1)], s = ri(R, 0, 1); return { a, p: PAIR[a], q: [`一般的な解釈で「${TOKI[a]}」とされるのは？`, `「${TOKI[a]}」。一般的な解釈では、どの六曜？`][s], v: `${a}.${s}` }; })),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "t2|2026-12-07:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    FRESH = freshTag(tag, "2026-12-24");
    const p = k.make(rng(seedOf(tag)), k.lv), grp = p.grp || null;
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, ...p, grp, gwhy: grp ? p.gwhy || GRP_WHY[grp] : "", src: [...new Set([...k.src, ...(grp ? GSRC[grp] : [])])].map((s) => SRC[s]) };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から上級の種類は前の日と重ならないよう回して選ぶ（上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2).filter((x) => !hardWin(date).includes(x)) : kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const RKY = { KINDS, BY, GROUPS, GRP_WHY, GSRC, LV, SRC, TERMS, ORGS: TERMS, PAIR, MEDIA, YOMI, ALT, IMI, TOKI, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = RKY; else root.RKY = RKY;
})(typeof self !== "undefined" ? self : this);
