import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Replace these values with your own Firebase project's web app config.
// Firebase Console -> Project Settings -> General -> Your apps -> SDK setup.
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
