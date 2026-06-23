import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCOAwNsBWbLS1PPaDq4jjnZpP8yTbrHngM",
  authDomain: "bolaocopa2026-9b477.firebaseapp.com",
  projectId: "bolaocopa2026-9b477",
  storageBucket: "bolaocopa2026-9b477.firebasestorage.app",
  messagingSenderId: "647698060739",
  appId: "1:647698060739:web:ce4e708c5737122a5bd976"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);