// Загрузка игры с сайта. Сначала качается только главное (код, город, Макс, упрощённые машины, мелкие картинки).
// Когда играть уже можно, догружаются по очереди: люди, подробные машины, вещи в комнатах (parts), чёткие картинки, голоса.
// Всё скачанное лежит в памяти телефона (Cache API): в следующий раз качаются только изменившиеся файлы.
(async () => {
  const G = window.GAME_FILES; // {list, start:[{name,path,size,raw}], late:[...], parts:[...], code:[{path,size,raw}]}
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- склад в телефоне
  let box = null;
  try { box = await caches.open('vbo-files'); } catch (e) {}
  const full = path => new URL(path, location.href).href;
  const stored = async path => { try { const r = box && await box.match(full(path)); return r ? await r.arrayBuffer() : null; } catch (e) { return null; } };
  const store = async (path, buf) => { try { if (box) await box.put(full(path), new Response(buf)); } catch (e) {} };
  // в адресе ?v= стоит начало SHA-256 файла: на склад не попадёт обрезанный или старый файл
  const right = async (path, buf) => {
    const v = path.split('?v=')[1];
    if (!window.crypto || !crypto.subtle) return true;
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
    return [...h.slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('') === v;
  };
  async function download(path, tries, step) {
    for (let n = 1; ; n++) {
      try {
        if (step) step(0);
        const r = await fetch(path, n > 1 ? { cache: 'reload' } : undefined);
        if (!r.ok) throw new Error(path + ': ' + r.status);
        let buf;
        if (step && r.body) {
          const rd = r.body.getReader(), parts = [];
          let got = 0;
          for (;;) {
            const { done, value } = await rd.read();
            if (done) break;
            parts.push(value); got += value.length; step(got);
          }
          buf = await new Blob(parts).arrayBuffer();
        } else buf = await r.arrayBuffer();
        if (!await right(path, buf)) throw new Error(path + ': файл повреждён');
        await store(path, buf);
        return buf;
      } catch (e) {
        if (n >= tries) throw e;
        await wait(Math.min(8000, 1000 * n));
      }
    }
  }
  const take = async (path, tries, step) => await stored(path) || download(path, tries, step);

  // ---------- распаковка (пара к pack.py)
  function lzma(src, outSize) {
    let d = src[0]; const lc = d % 9; d = d / 9 | 0; const lp = d % 5, pb = d / 5 | 0;
    const out = new Uint8Array(outSize), P = n => new Uint16Array(n).fill(1024);
    let ip = 14, range = -1 >>> 0, code = 0, op = 0;
    for (let i = 0; i < 4; i++) code = (code << 8 | src[ip++]) >>> 0;
    const bit = (p, i) => {
      const v = p[i], b = (range >>> 11) * v;
      let r;
      if (code < b) { range = b; p[i] = v + (2048 - v >> 5); r = 0; }
      else { range -= b; code -= b; p[i] = v - (v >> 5); r = 1; }
      if (range < 16777216) { range = range << 8 >>> 0; code = (code << 8 | src[ip++]) >>> 0; }
      return r;
    };
    const direct = n => {
      let r = 0;
      while (n--) {
        range >>>= 1;
        if (code >= range) { code -= range; r = r << 1 | 1; } else r <<= 1;
        if (range < 16777216) { range = range << 8 >>> 0; code = (code << 8 | src[ip++]) >>> 0; }
      }
      return r;
    };
    const tree = (p, o, n) => { let m = 1; for (let i = 0; i < n; i++) m = m << 1 | bit(p, o + m); return m - (1 << n); };
    const back = (p, o, n) => { let m = 1, r = 0; for (let i = 0; i < n; i++) { const b = bit(p, o + m); m = m << 1 | b; r |= b << i; } return r; };
    const mkLen = () => ({ c: P(2), lo: P(16 << 3), mi: P(16 << 3), hi: P(256) });
    const len = (L, ps) => !bit(L.c, 0) ? tree(L.lo, ps << 3, 3) : !bit(L.c, 1) ? 8 + tree(L.mi, ps << 3, 3) : 16 + tree(L.hi, 0, 8);
    const lit = P(768 << lc + lp), isM = P(192), isR = P(12), g0 = P(12), g1 = P(12), g2 = P(12), r0l = P(192), slot = P(256), spec = P(128), al = P(16), ML = mkLen(), RL = mkLen();
    let st = 0, r0 = 0, r1 = 0, r2 = 0, r3 = 0;
    const pm = (1 << pb) - 1, lm = (1 << lp) - 1;
    while (op < outSize) {
      const ps = op & pm;
      if (!bit(isM, (st << 4) + ps)) {
        const o = 768 * (((op & lm) << lc) + ((op ? out[op - 1] : 0) >> 8 - lc));
        let m = 1;
        if (st >= 7) {
          let mb = out[op - r0 - 1];
          do { const b = mb >> 7 & 1; mb <<= 1; const q = bit(lit, o + (1 + b << 8) + m); m = m << 1 | q; if (b !== q) break; } while (m < 256);
        }
        while (m < 256) m = m << 1 | bit(lit, o + m);
        out[op++] = m;
        st = st < 4 ? 0 : st < 10 ? st - 3 : st - 6;
        continue;
      }
      let l;
      if (bit(isR, st)) {
        if (!bit(g0, st)) {
          if (!bit(r0l, (st << 4) + ps)) { st = st < 7 ? 9 : 11; out[op] = out[op - r0 - 1]; op++; continue; }
        } else {
          let t;
          if (!bit(g1, st)) t = r1;
          else { if (!bit(g2, st)) t = r2; else { t = r3; r3 = r2; } r2 = r1; }
          r1 = r0; r0 = t;
        }
        l = len(RL, ps); st = st < 7 ? 8 : 11;
      } else {
        r3 = r2; r2 = r1; r1 = r0;
        l = len(ML, ps); st = st < 7 ? 7 : 10;
        const s = tree(slot, Math.min(l, 3) << 6, 6);
        if (s < 4) r0 = s;
        else {
          const n = (s >> 1) - 1;
          r0 = (2 | s & 1) << n;
          if (s < 14) r0 += back(spec, r0 - s, n);
          else r0 = r0 + direct(n - 4) * 16 + back(al, 0, 4);
        }
      }
      if (r0 >= op) throw new Error('данные повреждены');
      for (l += 2; l-- && op < outSize; op++) out[op] = out[op - r0 - 1];
    }
    return out;
  }
  function restore(b, size, step, way) {
    const n = b.length / size, a = size === 2 ? new Uint16Array(n) : new Uint8Array(n);
    let src = b;
    if (size === 2) { src = new Uint16Array(n); for (let i = 0; i < n; i++) src[i] = b[i] | b[n + i] << 8; }
    if (!way) a.set(src);
    else if (way === 1) {
      const rows = n / step;
      for (let c = 0, k = 0; c < step; c++) for (let i = 0, v = 0; i < rows; i++) { const z = src[k++]; v += z & 1 ? -(z + 1 >> 1) : z >> 1; a[i * step + c] = v; }
    } else {
      for (let i = 0, top = 0; i < n; i++) { const z = src[i], x = top - (z & 1 ? -(z + 1 >> 1) : z >> 1) & 65535; a[i] = x; if (x >= top) top = x + 1; }
    }
    return new Uint8Array(a.buffer);
  }
  const text64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  // .bin -> готовый JSON (байтами, чтобы передать из рабочего потока без копирования)
  function unpack(buf, rawSize, asIs) {
    const u = lzma(new Uint8Array(buf), rawSize);
    if (asIs) return u.buffer; // код
    const n = new DataView(u.buffer).getUint32(0, true);
    const { d, b } = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), S = [];
    for (let i = 0, p = 4 + n; i < b.length; i += 5) { S[b[i]] = text64(restore(u.subarray(p, p + b[i + 4]), b[i + 1], b[i + 2], b[i + 3])); p += b[i + 4]; }
    const walk = o => {
      if (typeof o === 'string') return o[0] === '\u0001' ? S[+o.slice(1)] : o;
      if (o && typeof o === 'object') for (const k in o) o[k] = walk(o[k]);
      return o;
    };
    return new TextEncoder().encode(JSON.stringify(walk(d))).buffer;
  }
  // Распаковка идёт в двух рабочих потоках, пока качается остальное; если их нет — прямо здесь
  let hands = [], turn = 0;
  const asks = new Map();
  try {
    const u = URL.createObjectURL(new Blob([lzma, restore, 'const text64=' + text64, unpack,
      'onmessage=e=>{const [id,b,n,s]=e.data;try{const r=unpack(b,n,s);postMessage([id,r],[r]);}catch(x){postMessage([id,null]);}}'].join('\n'), { type: 'text/javascript' }));
    for (let i = 0; i < 2; i++) {
      const w = new Worker(u);
      w.onmessage = e => { const f = asks.get(e.data[0]); asks.delete(e.data[0]); f(e.data[1]); };
      w.onerror = () => { hands = []; for (const f of asks.values()) f(null); asks.clear(); };
      hands.push(w);
    }
  } catch (e) { hands = []; }
  const unpackAway = (buf, rawSize, asIs) => new Promise(ok => {
    if (!hands.length) return ok(null);
    const id = ++turn;
    asks.set(id, ok);
    hands[id % hands.length].postMessage([id, buf, rawSize, asIs]);
  }).then(r => r || unpack(buf, rawSize, asIs));
  // Распакованное хранится в телефоне вместо .bin: в следующий раз распаковывать не нужно
  const open = path => path + '&json';
  const parse = b => JSON.parse(new TextDecoder().decode(b));
  async function data(f, tries, step) {
    const ready = await stored(open(f.path));
    if (ready) try { return f.code ? ready : parse(ready); } catch (e) {}
    const text = await unpackAway(await take(f.path, tries, step), f.raw, f.code), d = f.code ? text : parse(text);
    if (box) store(open(f.path), text).then(() => box.delete(full(f.path))).catch(() => {});
    return d;
  }
  const paint = o => { // ссылки на картинки -> сами картинки
    if (typeof o === 'string') return o[0] === '\u0002' ? LITE[o.slice(1)] : o;
    if (o && typeof o === 'object') for (const k in o) { const v = o[k]; if (typeof v === 'object' || typeof v === 'string' && v[0] === '\u0002') o[k] = paint(v); }
    return o;
  };

  // ---------- картинки: игра получает мелкую, а когда приходит чёткая, та же картинка перезагружается сама
  let LITE = {};
  const sharp = new Map(); // мелкая картинка -> {file, url, im}
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: true, get: src.get,
    set(v) {
      const h = typeof v === 'string' && sharp.get(v);
      if (h) { if (h.url) v = h.url; else h.im.push(this); }
      src.set.call(this, v);
    },
  });
  function ready(h, buf) {
    h.url = URL.createObjectURL(new Blob([buf], { type: 'image/' + h.path.split('?')[0].split('.').pop() }));
    for (const im of h.im) src.set.call(im, h.url);
    h.im = [];
  }

  // ---------- старт
  const code = G.code.map(f => ({ ...f, code: 1 })), all = [...code, ...G.start];
  const total = all.reduce((s, f) => s + f.size, 0), got = all.map(() => 0);
  const mb = n => (n / 1e6).toFixed(1).replace('.', ',');
  const show = () => {
    const n = Math.min(total, got.reduce((a, b) => a + b, 0));
    $('ldBar').style.width = (n / total * 100).toFixed(0) + '%';
    $('ldTxt').textContent = 'Загружаем игру: ' + mb(n) + ' из ' + mb(total) + ' МБ';
  };
  show();
  const sets = [];
  let next = 0;
  const listP = take(G.list, 6).then(parse);
  listP.catch(() => {});
  const worker = async () => {
    while (next < all.length) {
      const i = next++, f = all[i];
      let here;
      const step = n => { got[i] = Math.min(f.size, n); show(); if (n && got[i] >= f.size) here(); };
      const p = new Promise(r => { here = r; });
      const job = sets[i] = data(f, 6, step);
      job.catch(() => {});
      await Promise.race([p, job]); // файл скачан: распакуется сам, качаем следующий
      got[i] = f.size; show();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const list = await listP; // {tx:{файл:адрес}, vo:{ключ:метка}, order:[ключи]}
  $('ldTxt').textContent = 'Распаковываем…';
  const done0 = await Promise.all(sets.splice(code.length));
  LITE = done0[0]; // первым в списке стоит LITE
  for (const k in LITE) sharp.set(LITE[k], { path: list.tx[k], url: null, im: [] });
  for (let i = 1; i < done0.length; i++) window[G.start[i].name] = paint(done0[i]);
  // что уже лежит в телефоне, показываем чётким сразу
  await Promise.all([...sharp.values()].map(async h => { const b = await stored(h.path); if (b) ready(h, b); }));

  // ---------- то, что игра просит по ходу дела
  const late = {};
  for (const f of G.late) {
    let p = null;
    late[f.name] = () => p || (p = data(f, 4).then(d => window[f.name] = paint(d)).catch(e => { p = null; throw e; }));
  }
  window.GAME_LATE = name => late[name]();

  const voPath = k => 'vo/' + k + '.mp3?v=' + list.vo[k];
  // Просьбы игры важнее фоновой догрузки, а самая свежая пачка просьб (сцена, которая идёт сейчас) важнее старых
  let groups = [], fresh = null, active = 0;
  const pump = () => {
    while (active < 4 && groups.length) {
      const g = groups[groups.length - 1], q = g.shift();
      if (!g.length) { groups.pop(); if (g === fresh) fresh = null; }
      active++;
      download(voPath(q.k), 3).then(q.ok, q.no).then(() => { active--; pump(); });
    }
  };
  window.GAME_VO = async k => {
    if (!(k in list.vo)) throw 0;
    const b = await stored(voPath(k));
    if (b) return b;
    return new Promise((ok, no) => {
      if (!fresh) { groups.push(fresh = []); setTimeout(() => { fresh = null; pump(); }, 0); }
      fresh.push({ k, ok, no });
    });
  };

  // ---------- запуск игры
  const run = (buf, name) => new Promise((ok, fail) => {
    const s = document.createElement('script'), u = URL.createObjectURL(new Blob([buf], { type: 'text/javascript' }));
    s.src = u; s.onload = () => { URL.revokeObjectURL(u); ok(); }; s.onerror = () => fail(new Error(name));
    document.body.append(s);
  });
  // вывески рисуются этими шрифтами один раз, поэтому ждём их до старта
  await Promise.race([wait(15000), Promise.all(['400 20px Rubik', '600 20px Rubik', '800 20px Rubik', '20px "Russo One"'].map(f => document.fonts.load(f, 'ПиццаPizza'))).catch(() => {})]);
  for (let i = 0; i < code.length; i++) { await run(await sets[i], code[i].path); sets[i] = null; }

  // ---------- фоновая догрузка
  while (!window.LDOK) await wait(200);
  let missed = 0;
  const jobs = [], parts = [...G.parts];
  // игра просит модель, которая уже рядом: ставим её в начало очереди
  window.GAME_WANT = name => { const i = parts.findIndex(f => f.name === name); if (i > 0) parts.unshift(...parts.splice(i, 1)); };
  const part = async () => {
    const f = parts.shift();
    if (!f) return;
    try { const d = await data(f, 4); PART.put(f.name, d); }
    catch (e) { if (f.bad = (f.bad || 0) + 1, f.bad > 40) { missed++; console.error(e); return; } parts.push(f); await wait(3000); return part(); }
    await wait(30); // по одной за раз, чтобы игра не дёргалась
  };
  for (const f of G.parts) jobs.push(part);
  // только скачать: распакует их игра, когда понадобятся, чтобы зря не занимать память
  if (box) for (const f of G.late) jobs.push(async () => { if (!window[f.name] && !await box.match(full(open(f.path)))) await take(f.path, 4); });
  for (const h of sharp.values()) if (!h.url) jobs.push(async () => { if (!h.url) ready(h, await take(h.path, 4)); });
  const texJobs = jobs.length;

  if (box) {
    let have = new Set();
    try { have = new Set((await box.keys()).map(r => r.url)); } catch (e) {}
    for (const k of list.order) if (!have.has(full(voPath(k)))) jobs.push(async () => { if (!await stored(voPath(k))) await download(voPath(k), 4); });
  }
  const note = document.createElement('div');
  note.id = 'lateTxt';
  note.style.cssText = 'position:fixed;left:0;right:0;bottom:max(6px,env(safe-area-inset-bottom));text-align:center;font:13px Rubik,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none';
  if (jobs.length) $('menu').append(note);
  let at = 0, done = 0;
  const tell = () => { note.textContent = 'Играть уже можно. Догружаем ' + (done < G.parts.length ? 'людей и машины' : done < texJobs ? 'чёткие картинки' : 'голоса') + ': ' + Math.floor(done / jobs.length * 100) + '%'; };
  const quiet = async () => {
    while (at < jobs.length) {
      const job = jobs[at++];
      while (active || groups.length) await wait(300);
      try { await job(); } catch (e) { missed++; }
      done++; tell();
    }
  };
  if (jobs.length) tell();
  await Promise.all([quiet(), quiet(), quiet()]);
  note.remove();
  // старые версии файлов больше не нужны
  if (box && !missed) try {
    const need = new Set([G.list, ...[...code, ...G.start, ...G.parts].map(f => open(f.path)), ...G.late.flatMap(f => [f.path, open(f.path)]), ...Object.values(list.tx), ...list.order.map(voPath)].map(full));
    for (const r of await box.keys()) if (!need.has(r.url)) await box.delete(r);
  } catch (e) {}
  window.GAME_ALL = missed ? 2 : 1;
})().catch(e => window.ldErr(e));
