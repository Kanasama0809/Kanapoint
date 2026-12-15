// ===== ここだけ自分の値に書きかえる =====

// Firebaseの設定（Firebaseコンソール →「プロジェクトの設定」→「マイアプリ」のコードをそのまま貼る）
const FIREBASE_CONFIG = {
  apiKey: "ここに貼る",
  authDomain: "ここに貼る",
  databaseURL: "ここに貼る",
  projectId: "ここに貼る",
  storageBucket: "ここに貼る",
  messagingSenderId: "ここに貼る",
  appId: "ここに貼る"
};

// 通知の宛先（ntfyアプリで購読するトピック名）
// 他人に当てられないよう、英数字でランダムっぽく長めにする
const NTFY_TOPIC = "kanapoint-92679e83ddbc";

// 通知をタップしたとき開くページ（管理画面のURL）
const ADMIN_URL = "https://kanasama0809.github.io/Kanapoint/kanri.html";

// 管理画面のあいことば
const ADMIN_PASS = "1234";
