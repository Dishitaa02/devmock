const admin = require('firebase-admin');

// Initialize Firebase Admin using service account credentials from environment
// variables. This lets the backend verify ID tokens issued to the React
// frontend by Firebase Authentication.
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Private keys stored in .env have literal "\n" sequences instead of
      // real newlines, so they must be converted back before use.
      privateKey: process.env.FIREBASE_PRIVATE_KEY
        ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        : undefined,
    }),
  });
}

module.exports = admin;
