import {hydrateStoredLanguage} from './i18n';

let bootstrapPromise;

/** Start language + RTL hydration as early as possible (call from index.js). */
export function startLanguageBootstrap() {
  if (!bootstrapPromise) {
    bootstrapPromise = hydrateStoredLanguage();
  }
  return bootstrapPromise;
}

export function getLanguageBootstrap() {
  return startLanguageBootstrap();
}
