import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// ✅ Adicionei essa linha para importar a autenticação
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCpWDvnbnvUlzwwj2m4_2DnSEtzeMz8Yjc",
  authDomain: "lgasstyle.firebaseapp.com",
  projectId: "lgasstyle",
  storageBucket: "lgasstyle.firebasestorage.app",
  messagingSenderId: "452036964317",
  appId: "1:452036964317:web:64f8ba4e65fb3adedb1034",
  measurementId: "G-MN1YKYL9S2",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
// ✅ Adicionei essa linha para exportar o auth
export const auth = getAuth(app);
