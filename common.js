// かなポイント 共通処理（Firebase・通知・小物）
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = t => { const d = new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`; };
const sgn = n => (n > 0 ? '+' : '') + n;
const pc = n => n > 0 ? 'plus' : 'minus';

const KP = { M: [], R: [], L: [], ready: 0, onChange: () => {} };
KP.bal = () => KP.L.filter(x => x.status === 'ok').reduce((a, x) => a + (+x.pts || 0), 0);
KP.held = () => KP.L.filter(x => x.status === 'pending' && x.pts < 0).reduce((a, x) => a - x.pts, 0);

let tt;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); }

let pendFn = null;
function ask(q, fn) { $('#sQ').textContent = q; pendFn = fn; $('#sheet').hidden = false; $('#sYes').focus(); }
document.addEventListener('DOMContentLoaded', () => {
  $('#sNo').onclick = () => { $('#sheet').hidden = true; pendFn = null; };
  $('#sYes').onclick = () => { $('#sheet').hidden = true; const f = pendFn; pendFn = null; f && f(); };
});

// ---- Firebase ----
firebase.initializeApp(FIREBASE_CONFIG);
const rdb = firebase.database();
const TS = firebase.database.ServerValue.TIMESTAMP;

function status(t) { const e = $('#status'); if (!e) return; e.hidden = !t; e.textContent = t || ''; }

function startSync() {
  const lt = setTimeout(() => { if (KP.ready < 3) status('よみこみに時間がかかっています。電波のいいところで開きなおしてね。'); }, 10000);
  const seen = {};
  const on = (path, key) => rdb.ref(path).on('value', s => {
    KP[key] = Object.values(s.val() || {});
    if (!seen[key]) { seen[key] = 1; KP.ready++; if (KP.ready >= 3) { clearTimeout(lt); status(''); } }
    KP.onChange();
  }, () => status('データをよみこめませんでした。設定（config.js）を確認してね。'));
  on('missions', 'M'); on('rewards', 'R'); on('log', 'L');
}

firebase.auth().signInAnonymously()
  .then(startSync)
  .catch(() => status('Firebaseにつながりませんでした。匿名ログインが有効か確認してね。'));

async function run(p) { try { await p; return true; } catch (e) { toast('保存できませんでした'); return false; } }
function addLog(kind, title, pts, st, by) {
  const ref = rdb.ref('log').push();
  return run(ref.set({ id: ref.key, kind, title, pts, status: st, by, at: Date.now() }));
}

// ---- 通知（ntfy） ----
function notify(title, message) {
  if (!NTFY_TOPIC || NTFY_TOPIC.includes('ここを変える')) return;
  fetch('https://ntfy.sh/', {
    method: 'POST',
    body: JSON.stringify({ topic: NTFY_TOPIC, title, message, tags: ['tada'], click: ADMIN_URL, priority: 4 })
  }).catch(() => {});
}
