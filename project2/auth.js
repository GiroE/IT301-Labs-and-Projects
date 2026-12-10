import { auth, OWNER_UID } from './firebase.js';

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

const form = document.getElementById('loginForm');
const message = document.getElementById('message');

// Check authentication status
onAuthStateChanged(auth, async user => {
    if (user?.uid === OWNER_UID) {
        location.replace('dashboard.html');
    } else if (user) {
        await signOut(auth);
        message.textContent = 'This account is not authorized.';
    }
});

// Handle login form submission
form.addEventListener('submit', async event => {
    event.preventDefault();

    const button = form.querySelector('button');
    button.disabled = true;

    try {
        const result = await signInWithEmailAndPassword(
            auth,
            document.getElementById('email').value.trim(),
            document.getElementById('password').value
        );

        // Verify that the user is authorized
        if (result.user.uid !== OWNER_UID) {
            await signOut(auth);
            message.textContent = 'This account is not authorized.';
        }

    } catch (error) {
        message.textContent = 'Unable to sign in. Check your credentials and Firebase configuration.';
        console.error(error);

    } finally {
        button.disabled = false;
    }
});
