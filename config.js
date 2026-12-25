/* config.js — Firebase config for Kognis (kognis-88c00).
   Keeps appConfig exported so app.js imports remain compatible. */

const envConfig =
  typeof window !== "undefined" && window.KOGNIS_CONFIG
    ? window.KOGNIS_CONFIG
    : {};

const viteClientId =
  typeof import.meta !== "undefined" &&
  import.meta.env &&
  import.meta.env.VITE_GOOGLE_CLIENT_ID
    ? import.meta.env.VITE_GOOGLE_CLIENT_ID
    : undefined;

export const googleClientId =
  envConfig.googleClientId || viteClientId || "";

export const appConfig = {
  projectId: envConfig.projectId || "kognis-88c00",
  apiKey: envConfig.apiKey || "",
  authDomain: envConfig.authDomain || "kognis-88c00.firebaseapp.com",
  storageBucket: envConfig.storageBucket || "kognis-88c00.appspot.com",
  messagingSenderId: envConfig.messagingSenderId || "",
  appId: envConfig.appId || "",
  googleClientId,
  /* app.js reads appConfig.auth.clientId and appConfig.store — expose the
     injected ID under the shape the bootstrap expects. Accepts either key
     (clientId or googleClientId) plus the Vite env var. */
  auth: { clientId: envConfig.clientId || envConfig.googleClientId || viteClientId || "" },
};

if (typeof window !== "undefined") {
  window.KOGNIS_CONFIG = {
    ...envConfig,
    ...appConfig,
  };
}
