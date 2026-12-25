/* config.js — Firebase config for Kognis (kognis-88c00).
   Keeps appConfig exported so app.js imports remain compatible. */

export const firebaseConfig = {
  apiKey: "AIzaSyC7SOqIx9V-Wv6Chvt-3Cnfz9st7ZMLoEU",
  authDomain: "kognis-88c00.firebaseapp.com",
  projectId: "kognis-88c00",
  storageBucket: "kognis-88c00.firebasestorage.app",
  messagingSenderId: "620848174390",
  appId: "1:620848174390:web:53c709c99126f2105f8f97",
  measurementId: "G-8YSE9PGWZ3"
};

const HOST = (typeof window !== "undefined" && window.KOGNIS_CONFIG) || {};

export const appConfig = {
  firebase: firebaseConfig,
  auth: {
    clientId: typeof HOST.clientId === "string" ? HOST.clientId : ""
  },
  store: {
    type: HOST.storeType || "firestore-rest",
    endpoint:
      HOST.storeEndpoint ||
      `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`,
    apiKey: HOST.storeApiKey || firebaseConfig.apiKey
  }
};
