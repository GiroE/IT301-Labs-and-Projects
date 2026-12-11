import { auth } from './firebase.js';

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

const form = document.getElementById('loginForm');
const message = document.getElementById('message');

// Check authentication status
onAuthStateChanged(auth, user => {
    if (user) {
        location.replace('dashboard.html');
    }
});

// Handle login form submission
form.addEventListener('submit', async event => {
    event.preventDefault();

    const button = form.querySelector('button');
    button.disabled = true;

    try {
        await signInWithEmailAndPassword(
            auth,
            document.getElementById('email').value.trim(),
            document.getElementById('password').value
        );

    } catch (error) {
        message.textContent = 'Unable to sign in. Check your credentials and Firebase configuration.';
        console.error(error);

    } finally {
        button.disabled = false;
    }
});
