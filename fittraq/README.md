# Fittraq

Track your weight, food and workouts. Meal calories, protein and workout burn are estimated by Gemini.

```
Browser (index.html)
   ├── sign in, save/load logs ──► Firebase (Auth + Firestore)
   └── "estimate this" ──────────► /api/estimate-*.js on Vercel ──► Gemini (your key stays here)
```

## Files

| File | What it does |
|---|---|
| `index.html` | The whole app. Paste your Firebase config near the top of the script. |
| `api/estimate-food.js` | Server function: meal → calories + protein |
| `api/estimate-burn.js` | Server function: workout → calories burned |
| `lib/verify-user.js` | Checks the sign-in token so strangers can't use your Gemini key |
| `firestore.rules` | Each user can only read/write their own data |
| `.env.example` | The environment variables you need |

## Setup (about 20 minutes)

### 1. Firebase
1. Go to console.firebase.google.com → **Add project** → name it `fittraq` (Google Analytics: off).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable → Save.**
3. **Build → Firestore Database → Create database** → choose a location → start in **production mode**.
4. In Firestore, open the **Rules** tab, paste everything from `firestore.rules`, click **Publish**.
5. **Project settings (gear icon) → Your apps → Web (</>)** → register an app called `fittraq`.
   Copy the `apiKey`, `authDomain`, `projectId` and `appId` into `firebaseConfig` in `index.html`.
   (These web config values are safe to be public; your rules protect the data.)

### 2. Gemini
1. Go to aistudio.google.com → **Get API key** → create a key.
2. Keep it secret. It only goes in Vercel's environment variables, never in `index.html`.

### 3. Vercel
1. Push this folder to a GitHub repo, then on vercel.com **Add New → Project** → import the repo. No build settings needed.
2. **Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini key
   - `FIREBASE_PROJECT_ID` = your Firebase project ID
   - `ALLOWED_EMAILS` = your Gmail address (so only you can use estimates)
3. Redeploy so the variables take effect.

### 4. Allow your site to sign in
Firebase → **Authentication → Settings → Authorized domains → Add domain** → your Vercel domain (e.g. `fittraq.vercel.app`).

Done. Open your site, sign in with Google, and log something.

## Testing on your laptop
```
npm i -g vercel
npm install
cp .env.example .env.local   # fill in the values
vercel dev
```
Open http://localhost:3000. (`localhost` is already an authorized domain in Firebase.)

## If something goes wrong
- **Estimate fails with 404 in Vercel logs** → Google renamed the model. Check the current free Flash model ID in AI Studio and set `GEMINI_MODEL` in Vercel.
- **"Gemini limit reached"** → you hit the free tier's per-minute limit. Wait a minute.
- **Sign-in popup closes with an error** → your domain isn't in Firebase's Authorized domains (step 4).
- **"Could not load: Missing or insufficient permissions"** → the Firestore rules weren't published (step 1.4).
- **401 from /api** → `FIREBASE_PROJECT_ID` in Vercel doesn't match your Firebase project.
