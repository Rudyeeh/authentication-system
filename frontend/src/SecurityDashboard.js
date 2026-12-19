import { useState } from 'react';

export default function SecurityDashboard() {
    const [requests, setRequests] = useState(0);

    return (
        <section className="security-dashboard" aria-labelledby="security-heading">
            <h2 id="security-heading">Security & infrastructure</h2>
            <div className="security-grid">
                <article className="product-card">
                    <h3>Traffic distribution</h3>
                    <p>GitHub Pages serves the frontend. Vercel routes API requests to function instances and scales capacity as needed.</p>
                    <p>Try a round-robin simulation using three workers.</p>
                    <div className="traffic-workers" aria-label="Simulated worker request counts">
                        {[0, 1, 2].map(worker => (
                            <span key={worker}>Worker {worker + 1}<strong>{Math.floor((requests + 2 - worker) / 3)}</strong></span>
                        ))}
                    </div>
                    <button className="mode-toggle" type="button" onClick={() => setRequests(count => count + 1)}>Simulate a request</button>
                </article>
                <article className="product-card">
                    <h3>Rate limiting</h3>
                    <p>Password sign-in allows five requests per IP every 15 minutes and three per identifier per hour. The API returns HTTP 429 with a retry time when a rate limit is reached.</p>
                    <p>Verification emails are capped at three per UTC day. Email and Google signup share one new-account slot per UTC day.</p>
                </article>
                <article className="product-card">
                    <h3>Account verification</h3>
                    <p>New password accounts require a six-digit email code. It expires after 10 minutes, allows three verification attempts, and can be used once.</p>
                    <p>Google sign-in validates the token server-side and identifies returning users by their Google account ID.</p>
                </article>
                <article className="product-card">
                    <h3>Edge and API safeguards</h3>
                    <p>Vercel supplies automatic DDoS mitigation at the edge. The API limits JSON body size, validates authentication inputs, and requires a signed, expiring session for products.</p>
                </article>
            </div>
        </section>
    );
}
