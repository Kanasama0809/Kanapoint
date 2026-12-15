// かなポイント 共通処理（保存・同期・通知・小物）
// データは jsonblob.com（登録不要の無料JSON保存）に置き、数秒ごとに読みなおして2台をそろえる
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = t => { const d = new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`; };
const sgn = n => (n > 0 ? '+' : '') + n;
const pc = n => n > 0 ? 'plus' : 'minus';
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const KP = { M: [], R: [], L: [], ready: 3, loaded: false, onChange: () => {} };
KP.bal = () => KP.L.filter(x => x.status === 'ok').reduce((a, x) => a + (+x.pts || 0), 0);
KP.held = () => KP.L.filter(x => x.status === 'pending' && x.pts < 0).reduce((a, x) => a - x.pts, 0);

let tt;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); }
let pendFn = null;
function ask(q, fn) { $('#sQ').textContent = q; pendFn = fn; $('#sheet').hidden = false; $('#sYes').focus(); }
$('#sNo').onclick = () => { $('#sheet').hidden = true; pendFn = null; };
$('#sYes').onclick = () => { $('#sheet').hidden = true; const f = pendFn; pendFn = null; f && f(); };
function status(t) { const e = $('#status'); if (!e) return; e.hidden = !t; e.textContent = t || ''; }

// ---- 保存場所のID ----
const API = 'https://jsonblob.com/api/jsonBlob';
let BID = '';
try {
  BID = (typeof BLOB_ID !== 'undefined' && BLOB_ID) || new URLSearchParams(location.search).get('b') || localStorage.getItem('kp-blob') || '';
  if (BID) localStorage.setItem('kp-blob', BID);
} catch (e) {}
KP.blobId = () => BID;

const empty = () => ({ missions: {}, rewards: {}, log: {} });
function apply(d) {
  d = d && typeof d === 'object' ? d : empty();
  KP.M = Object.values(d.missions || {});
  KP.R = Object.values(d.rewards || {});
  KP.L = Object.values(d.log || {});
  KP.loaded = true;
  KP.onChange();
}
async function load() {
  const r = await fetch(`${API}/${BID}`, { cache: 'no-store', headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(r.status);
  return await r.json();
}
async function put(d) {
  const r = await fetch(`${API}/${BID}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
  if (!r.ok) throw new Error(r.status);
}

// 最新を読んでから書きかえて保存（2人が同時に押してもなるべく消えないように）
let busy = Promise.resolve();
function change(fn) {
  const job = busy.then(async () => { const d = await load(); for (const k of ['missions', 'rewards', 'log']) d[k] = d[k] || {}; fn(d); await put(d); apply(d); });
  busy = job.catch(() => {});
  return job;
}
function setPath(d, path, v) {
  const p = path.split('/').filter(Boolean); let o = d;
  for (let i = 0; i < p.length - 1; i++) { if (typeof o[p[i]] !== 'object' || !o[p[i]]) o[p[i]] = {}; o = o[p[i]]; }
  if (v === null) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v;
}
// 前のFirebase版と同じ書き方で使えるようにする
const rdb = {
  ref(path = '') {
    return {
      key: path.split('/').pop(),
      set: v => change(d => setPath(d, path, v)),
      remove: () => change(d => setPath(d, path, null)),
      update: obj => change(d => { for (const k in obj) setPath(d, (path ? path + '/' : '') + k, obj[k]); }),
      push() { const id = newId(); return rdb.ref(path + '/' + id); }
    };
  }
};

async function run(p) { try { await p; return true; } catch (e) { toast('保存できませんでした。電波を確認してね'); return false; } }
function addLog(kind, title, pts, st, by) { const id = newId(); return run(rdb.ref('log/' + id).set({ id, kind, title, pts, status: st, by, at: Date.now() })); }

// ---- 同期（数秒ごと＋画面に戻ったとき） ----
let fails = 0;
async function sync() {
  if (!BID) return;
  try { apply(await load()); fails = 0; status(''); }
  catch (e) { fails++; if (!KP.loaded || fails > 2) status('データをよみこめませんでした。電波のいいところで開きなおしてね。'); }
}
function startSync() {
  if (!BID) { status(window.KP_ADMIN ? '' : 'まだ準備中です。かなに聞いてね。'); KP.onChange(); return; }
  sync();
  setInterval(() => { if (!document.hidden) sync(); }, 8000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
}

// 管理画面から、保存場所を新しく作る
async function createBlob() {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(empty()) });
  if (!r.ok) throw new Error(r.status);
  const loc = r.headers.get('Location') || r.headers.get('X-jsonblob') || '';
  const id = loc.split('/').pop();
  if (!id) throw new Error('noid');
  BID = id; try { localStorage.setItem('kp-blob', id); } catch (e) {}
  return id;
}

// ---- 通知（ntfy） ----
function notify(title, message) {
  if (!NTFY_TOPIC) return;
  fetch('https://ntfy.sh/', {
    method: 'POST',
    body: JSON.stringify({ topic: NTFY_TOPIC, title, message, tags: ['tada'], click: ADMIN_URL, priority: 4 })
  }).catch(() => {});
}

setTimeout(startSync, 0);
