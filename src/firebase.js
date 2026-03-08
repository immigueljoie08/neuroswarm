import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBLRURcDRodM0k0g1AkPi_Noe_QoBlzgJ0",
  authDomain: "neuralswarm-367ee.firebaseapp.com",
  projectId: "neuralswarm-367ee",
  storageBucket: "neuralswarm-367ee.firebasestorage.app",
  messagingSenderId: "426586996091",
  appId: "1:426586996091:web:e6ac5e1c7fdc55f7fd51de",
  measurementId: "G-XMJKD5QNM2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;