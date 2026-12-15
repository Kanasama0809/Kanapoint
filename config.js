// ===== ここだけ自分の値に書きかえる =====

// Firebaseの設定（Firebaseコンソール →「プロジェクトの設定」→「マイアプリ」のコードをそのまま貼る）
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD6PCqugpaCeL9tT3TWahX1vtDt1oV7Aa0",
  authDomain: "kanapoint-d3463.firebaseapp.com",
  databaseURL: "https://kanapoint-d3463-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kanapoint-d3463",
  storageBucket: "kanapoint-d3463.firebasestorage.app",
  messagingSenderId: "647628711549",
  appId: "1:647628711549:web:a355ee386d956807c23314"
};

// 通知の宛先（ntfyアプリで購読するトピック名）
// 他人に当てられないよう、英数字でランダムっぽく長めにする
const NTFY_TOPIC = "kanapoint-92679e83ddbc";

// 通知をタップしたとき開くページ（管理画面のURL）
const ADMIN_URL = "https://kanasama0809.github.io/Kanapoint/kanri.html";

// 管理画面のあいことば
const ADMIN_PASS = "1234";
