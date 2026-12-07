import { type FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { type Auth, getAuth } from "firebase/auth";
import { type Firestore, getFirestore } from "firebase/firestore";
import { PREVIEW_PROJECT_ID } from "@/lib/firebase/paths";

export type FirebaseWebConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

export function firebaseWebConfig(): FirebaseWebConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  if (!apiKey || !authDomain || !projectId || !messagingSenderId || !appId) {
    return null;
  }
  if (projectId !== PREVIEW_PROJECT_ID) {
    return null;
  }
  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: storageBucket ?? "",
    messagingSenderId,
    appId,
  };
}

function app(): FirebaseApp | null {
  const config = firebaseWebConfig();
  if (!config) {
    return null;
  }
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(config);
}

export function clientAuth(): Auth | null {
  const firebaseApp = app();
  if (!firebaseApp) {
    return null;
  }
  return getAuth(firebaseApp);
}

export function clientDb(): Firestore | null {
  const firebaseApp = app();
  if (!firebaseApp) {
    return null;
  }
  return getFirestore(firebaseApp);
}
