# Fittraq

A mobile-first fitness app for logging weight, meals and workouts and tracking progress toward a goal.

**Live site:** [fittraq.vercel.app](https://fittraq.vercel.app)

| Feature | How it works |
| --- | --- |
| Goal tracking | Progress ring, weekly weight trend and weight chart |
| Recommendations | Personal calorie, protein and training suggestions |
| Accounts | Google sign-in with Firebase Authentication |
| Storage | Firestore, with security rules so each user only sees their own logs |
| AI estimates | Gemini estimates meal calories, protein and workout burn through Vercel serverless functions that check the user's sign-in token, so the API key never reaches the browser |

**Built with:** JavaScript, Firebase (Auth + Firestore), Vercel serverless functions, Gemini API

The code and full setup guide are in the [fittraq folder](fittraq/).

---

Built by **Emmanuel (Manny) Amgbah**, Computer Science, Covenant University
