// Firebase web app config for the waitlist's bot protection (App Check + reCAPTCHA v3).
// All three values are public by design: they ship to every visitor's browser.
// Leave them empty and the form still works, just without App Check.
window.MONO_FIREBASE = {
  projectId: 'mono-e46cb',
  apiKey: '',            // Firebase > Project settings > General > Your apps > Web app > apiKey
  appId: '',             // same place > appId
  recaptchaSiteKey: ''   // reCAPTCHA admin > your v3 key > Site key (NOT the secret key)
};
