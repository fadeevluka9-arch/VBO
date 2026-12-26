// Сохранения для версии по ссылке.
// GAME_STORE заменяет localStorage в игре: не падает, если браузер запретил хранилище,
// и копирует прогресс в личное облачное место игрока (его видит только он сам).
(() => {
  const SAVE_KEY = 'goryachaya-dostavka-save-v1';
  const memory = {};
  const readLocal = key => {
    try { const v = localStorage.getItem(key); if (v !== null) return v; } catch (e) {}
    return key in memory ? memory[key] : null;
  };
  const writeLocal = (key, value) => {
    memory[key] = String(value);
    try { localStorage.setItem(key, String(value)); } catch (e) {}
  };
  const timeOf = text => { try { return +JSON.parse(text).t || 0; } catch (e) { return 0; } };

  let doc = null;        // облачный документ игрока; null, пока облако не ответило
  let waiting = null;    // сохранение, которое ещё не отправлено
  let sending = false;

  async function send() {
    if (sending || !doc || waiting === null) return;
    sending = true;
    while (waiting !== null) {
      const text = waiting;
      waiting = null;
      try { await doc.set({ save: text, t: timeOf(text) }); }
      catch (e) { console.warn('cloud save failed', e); break; }
      await new Promise(r => setTimeout(r, 3000));
    }
    sending = false;
  }

  window.GAME_STORE = {
    getItem: readLocal,
    setItem(key, value) {
      writeLocal(key, value);
      if (key === SAVE_KEY) { waiting = String(value); send(); }
    },
  };

  async function connect() {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && user && await user.id();
    if (!id) return;
    const mine = db.collection('data/users/' + id);
    const target = mine.doc('save');
    let snap = await target.get();
    // Ответ из кэша не доказывает, что в облаке пусто или что там нет более новой игры.
    for (let i = 0; i < 5 && snap.metadata && snap.metadata.fromCache; i++) {
      await new Promise(r => setTimeout(r, 1500));
      snap = await target.get();
    }
    if (snap.metadata && snap.metadata.fromCache) return;
    const cloud = snap.exists ? snap.data() : null;
    const local = readLocal(SAVE_KEY);
    if (cloud && typeof cloud.save === 'string' && timeOf(cloud.save) > timeOf(local)) {
      writeLocal(SAVE_KEY, cloud.save);
      const cont = document.getElementById('bCont');
      if (cont && window.LDOK) cont.classList.remove('hide');
    } else if (local && (!cloud || cloud.save !== local)) {
      // Новая игра могла начаться раньше ответа облака: прежний прогресс остаётся в копии.
      if (cloud) await mine.doc('save-previous').set(cloud);
      waiting = local;
    }
    doc = target;
    send();
  }
  connect().catch(e => console.warn('cloud saves are off', e));
})();
