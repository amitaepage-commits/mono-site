// Firebase web app config for the waitlist's bot protection (App Check + Fraud Defense).
// All three values are public by design: they ship to every visitor's browser.
// While any one is empty the form still works, just without App Check.
window.MONO_FIREBASE = {
  projectId: 'mono-e46cb',
  apiKey:'AIzaSyAW•••••••••••••••••••••••••••••••',            // Firebase > Project settings > General > Your apps > Mono site > apiKey
  appId: '1:1070839579628:web:69f360fe810b1fa81a76c9',
  recaptchaSiteKey: '6LfGg1QuAAAAALThF5uDjdrwYDjXqH_P54aAId-X'  // Fraud Defense key "Mono site" (site key, public)
};
