# Authentication deployment

Set the variables from `.env.example` in the Vercel **backend** project. Use independent, high-entropy values for `JWT_SECRET` and `OTP_SECRET`. Keep the existing JWT secret during rollout if existing sessions should remain valid.

1. Create a Google OAuth client of type **Web application**. Add `https://rudyeeh.github.io` to its authorized JavaScript origins. Add `http://localhost:3000` for local development and any Vercel frontend origin that should offer Google sign-in. Set the public client ID as `GOOGLE_CLIENT_ID` on the backend. The app does not require a Google client secret.
2. Verify a sending domain in Resend. Set `OTP_FROM_EMAIL` to a sender on that domain and `RESEND_API_KEY` to a sending key.
3. Redeploy the Vercel backend. Verify `/ping`, then confirm `/auth/options` returns the expected Google client ID. Test Google sign-in, email delivery, code verification, and password sign-in with an account you control before replacing the current GitHub Pages build.
4. Build the frontend with `PUBLIC_URL=/authentication-system/demo` and `REACT_APP_HASH_ROUTING=true`. Publish the output to the existing Pages `demo/` directory. The frontend uses the existing Vercel API by default. Set `REACT_APP_API_URL` at build time to use a different API.

The API shares expiring MongoDB rate-limit counters across serverless instances. Index creation must be permitted for the account, challenge and counter collections. Vercel provides platform DDoS mitigation. Any project-specific firewall rules for auth traffic must be configured on the Vercel backend project.

Email and Google sign-up share one account-creation slot per UTC day. The API reserves the slot before writing the user, so even a failed write can consume it. Verification emails are limited to three per UTC day and one per inbox per hour. Each code allows three verification attempts. Password sign-in allows five requests per IP per 15 minutes and three per identifier per hour. Google sign-in allows three requests per IP per 15 minutes.

Google sign-in creates accounts for Gmail and Google Workspace users. Existing email/password accounts keep their original sign-in method. Email OTP verifies ownership during registration. Existing password accounts continue to sign in without an OTP.
