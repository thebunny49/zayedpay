/** Short branded splash — avoids the old 3s fixed wait on every cold start. */
export const MIN_SPLASH_MS = 550;

export const waitMinSplash = startedAt =>
  new Promise(resolve => {
    const elapsed = Date.now() - startedAt;
    const remaining = MIN_SPLASH_MS - elapsed;
    setTimeout(resolve, remaining > 0 ? remaining : 0);
  });
