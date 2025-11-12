import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAKvY3tQLcuJcyfwJFrF6DmqBghKH3rFOA",
  authDomain: "a-descending-order-of-gr-fdbef.firebaseapp.com",
  projectId: "a-descending-order-of-gr-fdbef",
  storageBucket: "a-descending-order-of-gr-fdbef.firebasestorage.app",
  messagingSenderId: "795334715918",
  appId: "1:795334715918:web:7f5ddca330236291786a5f",
  measurementId: "G-944VS52NLP"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
