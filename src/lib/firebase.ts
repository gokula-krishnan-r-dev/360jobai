// Firebase app initialisation — messaging removed (push notifications disabled)
import { initializeApp, getApps } from 'firebase/app';

const firebaseConfig = {
  apiKey:            'AIzaSyC0d3q0FfMxeDSMtOyFmJ4mzaUoDpBF_FE',
  authDomain:        'jobai-1576e.firebaseapp.com',
  projectId:         'jobai-1576e',
  storageBucket:     'jobai-1576e.firebasestorage.app',
  messagingSenderId: '334322364279',
  appId:             '1:334322364279:web:ed7c472d7f3c1c4097bb72',
  measurementId:     'G-NRXYJDG546',
};

// Initialise once — avoid duplicate app error on HMR
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// messaging, getToken, onMessage removed — push notifications are disabled
export { app };
