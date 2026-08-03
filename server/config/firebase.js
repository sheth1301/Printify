const path = require('path');
const fs = require('fs');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

let app = null;
let db = null;
let auth = null;

function parsePrivateKey(key) {
  if (!key) return '';
  let cleaned = key.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.replace(/\\n/g, '\n');
}

try {
  let credential = null;
  const jsonPath = path.join(__dirname, '..', 'serviceAccountKey.json');

  if (fs.existsSync(jsonPath)) {
    const serviceAccountJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    credential = cert(serviceAccountJson);
  } else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL) {
    const serviceAccount = {
      type: "service_account",
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key: parsePrivateKey(process.env.FIREBASE_PRIVATE_KEY),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
    };
    credential = cert(serviceAccount);
  }

  if (credential) {
    app = getApps().length === 0 ? initializeApp({ credential }) : getApps()[0];
    db = getFirestore(app);
    auth = getAuth(app);
  } else {
    console.warn('\n⚠️ [Firebase Admin Notice]: No Firebase credentials found in server/serviceAccountKey.json or server/.env.');
  }
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
}

module.exports = { app, db, auth };
