import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Values come from the .env file (see .env.example).
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.projectId);

// If .env is missing, the shop still works for browsing; login shows a help message.
export const auth = firebaseReady ? getAuth(initializeApp(config)) : null;
