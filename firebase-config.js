/* ===== FIREBASE CONFIGURATION =====
   Paste the values from: Firebase console > Project settings > General >
   Your apps > Web app > SDK setup and configuration > "Config".
   (These web-app keys are not secrets; your Firestore security rules protect the data.)
   Full steps: FIREBASE_SETUP.md
   Until every value below is replaced, the Wishes Box shows a "not connected"
   message and will NOT pretend that a wish was saved. */
window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
