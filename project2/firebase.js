import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyC7sSNrL867Nvz-Q_PSdG_lUwYQa-ylKeM",
    authDomain: "student-task-manager-9627c.firebaseapp.com",
    projectId: "student-task-manager-9627c",
    storageBucket: "student-task-manager-9627c.firebasestorage.app",
    messagingSenderId: "892056409405",
    appId: "1:892056409405:web:de40a79bd011a3e475e154"
};

// Authorized user ID
export const OWNER_UID = 'j6Ag6sp0YHYtzw805tHSJ9RyOOp2';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Cloud Firestore
export const db = getFirestore(app);
