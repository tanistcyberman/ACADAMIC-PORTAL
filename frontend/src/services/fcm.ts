import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported, Messaging } from 'firebase/messaging';
import { notificationsApi } from './api';

const FCM_TOKEN_STORAGE_KEY = 'fcm_device_token';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || '';

export interface ForegroundFcmMessage {
  title: string;
  body: string;
  url?: string;
  type?: string;
}

export function isFcmClientConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.messagingSenderId &&
      firebaseConfig.appId &&
      vapidKey
  );
}

export function getStoredFcmToken(): string | null {
  try {
    return localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getFirebaseApp(): FirebaseApp | null {
  if (!isFcmClientConfigured()) return null;
  if (getApps().length > 0) return getApps()[0];
  return initializeApp(firebaseConfig);
}

async function getMessagingInstance(): Promise<Messaging | null> {
  if (typeof window === 'undefined') return null;
  if (!isFcmClientConfigured()) return null;
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;
  const app = getFirebaseApp();
  if (!app) return null;
  return getMessaging(app);
}

async function registerFcmServiceWorker(): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return undefined;
  }

  const query = new URLSearchParams({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  });

  const registration = await navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${query.toString()}`,
    { scope: '/' }
  );
  await navigator.serviceWorker.ready;
  return registration;
}

export async function syncFcmToken(): Promise<string | null> {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return null;
  }

  const messaging = await getMessagingInstance();
  if (!messaging) return null;

  const swRegistration = await registerFcmServiceWorker();
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: swRegistration,
  });

  if (token) {
    localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
    await notificationsApi.registerToken(token, 'web');
  }
  return token || null;
}

export async function enablePushNotifications(): Promise<{
  status: 'granted' | 'denied' | 'unsupported' | 'unconfigured';
  token: string | null;
}> {
  if (!isFcmClientConfigured()) {
    return { status: 'unconfigured', token: null };
  }

  if (typeof window === 'undefined' || typeof Notification === 'undefined' || !('serviceWorker' in navigator)) {
    return { status: 'unsupported', token: null };
  }

  const supported = await isSupported().catch(() => false);
  if (!supported) {
    return { status: 'unsupported', token: null };
  }

  const permission =
    Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();

  if (permission !== 'granted') {
    return { status: 'denied', token: null };
  }

  const token = await syncFcmToken();
  return { status: 'granted', token };
}

export async function disablePushNotifications(): Promise<void> {
  const token = getStoredFcmToken();
  if (token) {
    try {
      await notificationsApi.unregisterToken(token);
    } catch {
      // Ignore network errors during logout cleanup
    }
    try {
      localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }
}

export async function subscribeForegroundMessages(
  onReceive: (msg: ForegroundFcmMessage) => void
): Promise<() => void> {
  const messaging = await getMessagingInstance();
  if (!messaging) {
    return () => {};
  }

  const unsubscribe = onMessage(messaging, (payload) => {
    const title = payload?.notification?.title || payload?.data?.title || 'ምዕራፈ ሕይወት/ሰ/ት/ቤት';
    const body = payload?.notification?.body || payload?.data?.body || '';
    const url = payload?.data?.url;
    const type = payload?.data?.type;
    onReceive({ title, body, url, type });
  });

  return unsubscribe;
}
