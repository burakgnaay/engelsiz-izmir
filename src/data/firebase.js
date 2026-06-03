import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBn4Kf06Qt2qzAs1mWJs2QXIzlJoCv0XII",
  authDomain: "erisimhat-19165.firebaseapp.com",
  projectId: "erisimhat-19165",
  storageBucket: "erisimhat-19165.firebasestorage.app",
  messagingSenderId: "786147204162",
  appId: "1:786147204162:web:55332ab875efb05d3621db"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
