import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";

/** Select by identity, never by registration order. This does not change Auth state. */
export function firebaseAppForName(options: FirebaseOptions, name = "[DEFAULT]"): FirebaseApp {
  return getApps().find(app => app.name === name) ?? initializeApp(options, name);
}
