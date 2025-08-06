
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDRbja91Rp4gDWS8TnBd_V0FHgujaAblxY",
  authDomain: "geminivision-p2cw2.firebaseapp.com",
  databaseURL: "https://geminivision-p2cw2-default-rtdb.firebaseio.com",
  projectId: "geminivision-p2cw2",
  storageBucket: "geminivision-p2cw2.appspot.com",
  messagingSenderId: "64235318525",
  appId: "1:64235318525:web:d44c95c00e4ccc10f02294"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
