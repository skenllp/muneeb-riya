# Firebase setup – Wishes Box

The wishes box stores guest wishes in **Cloud Firestore** (collection `muneeb_riya_wishes`) and shows them live on every device. Until you finish these steps the box shows *"The wishes box is not connected yet"* and nothing is saved – it never fakes a successful send.

## 1. Create the project
1. Go to <https://console.firebase.google.com> → **Add project** (e.g. `muneeb-riya-wedding`). Google Analytics is not needed.

## 2. Create the Firestore database
1. **Build → Firestore Database → Create database**.
2. Choose a location close to your guests (e.g. `asia-south1` Mumbai). The location can't be changed later.
3. Start in **production mode** (the rules below replace the defaults).

## 3. Publish the security rules
1. **Firestore Database → Rules**.
2. Replace everything with the contents of **`firestore.rules`** from this project and click **Publish**.

What the rules allow: anyone can read wishes (max 100 per query) and add a new wish with exactly `name` (1–60 chars), `msg` (1–400 chars) and a server timestamp `t`. Wishes can't be edited or deleted from the website, and every other collection is locked. Because each wish's document id is a hash of its name + text, an identical wish can't be stored twice, even from different phones.

## 4. Register the web app and copy the config
1. **Project settings (gear icon) → General → Your apps → Web (`</>`)** → register an app (no Firebase Hosting needed).
2. Copy the `firebaseConfig` values into **`firebase-config.js`**, replacing every `YOUR_…` placeholder:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza…",
  authDomain: "muneeb-riya-wedding.firebaseapp.com",
  projectId: "muneeb-riya-wedding",
  storageBucket: "muneeb-riya-wedding.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
```
These web keys are meant to be public; the security rules are what protect your data.

## 5. Deploy and test
1. Redeploy to Vercel.
2. Open the live site, open the envelope, send a test wish. It should appear instantly, also on a second device.
3. In the Firebase console (**Firestore Database → Data**) you'll see the wish in `muneeb_riya_wishes`. Delete test wishes there.

## Moderation
Delete or review any wish directly in the Firebase console (console access bypasses the rules).

## Optional hardening
- **App Check** (reCAPTCHA v3) reduces bot spam: *Build → App Check*. Enforce it for Firestore after adding the App Check SDK.
- **Budget alert**: Google Cloud console → Billing → Budgets, in case of abuse. The free Spark plan is plenty for a wedding invitation.

## Troubleshooting
| Message | Fix |
|---|---|
| "not connected yet" | `firebase-config.js` still has `YOUR_…` values. |
| "Could not connect…" | Network blocked `gstatic.com`, or the browser is offline. |
| "Could not load wishes" / "could not be sent" | Rules not published, or database not created; check the browser console for `permission-denied`. |
