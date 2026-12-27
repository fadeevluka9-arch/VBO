// Загрузка игры по ссылке: качает data/*.json с настоящим прогрессом, потом запускает игру.
(async () => {
  const bar = document.getElementById('ldBar'), txt = document.getElementById('ldTxt');
  const files = window.GAME_FILES;
  const total = files.reduce((s, f) => s + f.size, 0), mb = n => Math.round(n / 1e6);
  const got = files.map(() => 0);
  const show = () => {
    const n = Math.min(total, got.reduce((a, b) => a + b, 0));
    bar.style.width = (n / total * 100).toFixed(0) + '%';
    txt.textContent = 'Загружаем игру: ' + mb(n) + ' из ' + mb(total) + ' МБ';
  };
  async function load(i) {
    const f = files[i];
    for (let attempt = 1; ; attempt++) {
      try {
        got[i] = 0;
        const r = await fetch(f.path);
        if (!r.ok) throw new Error(f.path + ': ' + r.status);
        const reader = r.body.getReader(), parts = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value); got[i] += value.length; show();
        }
        const data = JSON.parse(await new Blob(parts).text());
        window[f.name] = Object.assign(window[f.name] || {}, data);
        return;
      } catch (e) {
        if (attempt === 3) throw e;
        await new Promise(r => setTimeout(r, 1000 * attempt));
      }
    }
  }
  const script = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error(src));
    document.body.append(s);
  });
  show();
  let next = 0;
  const worker = async () => { while (next < files.length) await load(next++); };
  await Promise.all([worker(), worker(), worker()]);
  await script('three.js?v=eb854986');
  await script('game.js?v=99cea419');
})().catch(e => window.ldErr(e));
