import { useEffect, useRef, useState } from 'react';
import apiBase from './api';

let googleScript;
function loadGoogle() {
    if (!googleScript) {
        googleScript = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.onload = resolve;
            script.onerror = () => {
                script.remove();
                googleScript = undefined;
                reject(new Error('Google sign-in could not load.'));
            };
            document.head.append(script);
        });
    }
    return googleScript;
}

export default function GoogleSignIn({ onCredential }) {
    const button = useRef(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        const target = button.current;
        async function renderButton() {
            const response = await fetch(`${apiBase}/auth/options`);
            if (!response.ok) return;
            const { googleClientId } = await response.json();
            if (!googleClientId || !active) return;
            await loadGoogle();
            if (!active) return;
            const google = window.google.accounts.id;
            google.initialize({
                client_id: googleClientId,
                callback: ({ credential }) => { if (active) onCredential(credential); }
            });
            google.renderButton(target, { type: 'standard', text: 'continue_with', theme: 'outline' });
        }
        renderButton().catch(() => {
            if (active) setError('Google sign-in is currently unavailable.');
        });
        return () => {
            active = false;
            target.replaceChildren();
        };
    }, [onCredential]);

    return <><div className="google-sign-in" ref={button} />{error && <p role="status">{error}</p>}</>;
}
