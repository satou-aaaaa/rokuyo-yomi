// アプリのアイコン（icon-192.png・icon-512.png）を作る。生成りの地に、赤い帯の日めくり暦と「六」の字（六曜）。
// 使い方: node tools/make-icons.cjs（qa/ の playwright を使う）
const path = require("path");
const { chromium } = require(path.join(__dirname, "..", "qa", "node_modules", "playwright"));
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const s of [192, 512]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#f3efe4"/><rect x="18" y="16" width="64" height="70" rx="6" fill="#fffdf7" stroke="#123554" stroke-width="4"/><rect x="18" y="16" width="64" height="16" rx="6" fill="#b23a24"/><g fill="#123554" font-family="Noto Sans CJK JP,IPAPGothic,sans-serif" font-weight="900" text-anchor="middle"><text x="50" y="68" font-size="30">六</text></g></svg></body>`);
    await p.screenshot({ path: path.join(__dirname, "..", `icon-${s}.png`), clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
})();
