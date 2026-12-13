/* Firebase web config for the shared list, leaderboard and bonus cards. This is meant to be public;
   the database rules (set in the Firebase console) decide who can change what. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDnPaDDr_dOZ0jtyytJRVpCk7-W2oIrk1w",
  authDomain: "gameofhos.firebaseapp.com",
  projectId: "gameofhos",
  storageBucket: "gameofhos.firebasestorage.app",
  messagingSenderId: "396160147650",
  appId: "1:396160147650:web:9a61b44ff71bfb14d15b5b"
};
/* Public key for push notifications (Firebase Cloud Messaging, Web Push certificate). */
window.FIREBASE_VAPID_KEY = "BKtUgvuE6Wu1qYrl0sR7LZBm_EtR19hP_srxQLLYXrqb99szEWdLMdYkj-km_NhqIQAumwr9WhAMwwYP0xnIIxM";
