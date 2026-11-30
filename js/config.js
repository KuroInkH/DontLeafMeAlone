// Paste your Firebase web config here (Project settings > General > Your apps > Web app).
// While it is null, the app runs in DEMO mode: data stays in this browser (localStorage),
// so you can open index.html?p=P1 and wizard.html in two tabs of the same browser to try everything.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCYiWaFvx9beDxDDkzH-rzSifgrBk9tCTE",
  authDomain: "dontleafmealone.firebaseapp.com",
  projectId: "dontleafmealone",
  storageBucket: "dontleafmealone.firebasestorage.app",
  messagingSenderId: "913790263238",
  appId: "1:913790263238:web:d9289c86a85a19e7a91cc7"
};
/* Example:
export const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "leaf-me-alone.firebaseapp.com",
  projectId: "leaf-me-alone",
  storageBucket: "leaf-me-alone.appspot.com",
  messagingSenderId: "123",
  appId: "1:123:web:abc"
};
*/

// Seed (calibration) length in minutes. Add ?fast=1 to a participant link to make it 1 minute for testing.
export const SEED_MINUTES = 120;

// Push notifications through ntfy (free app, no account): https://ntfy.sh
// The researcher subscribes to WIZARD_TOPIC in the ntfy app to hear about every care action.
// Each participant gets their own topic (see topicFor in notify.js). Topics work like passwords: keep them private.
export const NTFY_SERVER = 'https://ntfy.sh';
export const WIZARD_TOPIC = 'dlma-wizard-4de22a3e';
export const TOPIC_SALT = '6aed513fb3bf';
