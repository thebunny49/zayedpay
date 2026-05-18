import {Platform} from 'react-native';

/** Slightly snappier than default iOS (~350ms) — feels closer to consumer wallets. */
const PUSH_MS = Platform.select({ios: 280, android: 260, default: 280});
const FADE_MS = 220;
const MODAL_MS = Platform.select({ios: 340, android: 300, default: 320});

/** Default push between stack screens (native driver on iOS/Android). */
export const defaultStackScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: PUSH_MS,
  gestureEnabled: true,
  fullScreenGestureEnabled: Platform.OS === 'ios',
  customAnimationOnGesture: true,
};

/** Auth / home entry — no slide clash after splash. */
export const fadeScreenOptions = {
  headerShown: false,
  animation: 'fade',
  animationDuration: FADE_MS,
  gestureEnabled: false,
};

/** Splash & hard resets — instant paint. */
export const instantScreenOptions = {
  headerShown: false,
  animation: 'none',
};

/** Sheets, scanner, confirm flows. */
export const modalScreenOptions = {
  headerShown: false,
  presentation: 'modal',
  animation: 'slide_from_bottom',
  animationDuration: MODAL_MS,
  gestureEnabled: true,
};

/** Back-compat alias for any legacy imports. */
export const ScreenTransactions = defaultStackScreenOptions;

export const SCREEN_TRANSITION = {
  default: defaultStackScreenOptions,
  fade: fadeScreenOptions,
  instant: instantScreenOptions,
  modal: modalScreenOptions,
};

const FADE_ROUTE_NAMES = new Set([
  'WalletHome',
  'EnterPasscode',
  'BiometricScreen',
  'EnterPasscodeForSend',
  'Onboarding',
  'Onboarding2',
  'Logout',
]);

const INSTANT_ROUTE_NAMES = new Set(['Splash']);

const MODAL_ROUTE_NAMES = new Set([
  'AppScanner',
  'ConfirmTransfer',
  'TransactionStatus',
  'TransakPay',
  'WalletConnect',
  'ConnectedSessions',
  'SetPasscode',
  'SetPasscodeAfterCreate',
  'VerifyPasscode',
  'VerifyPasscodeAfterCreate',
  'DisablePasscode',
  'DisablePasscodeAfterCreate',
]);

export function getScreenTransitionOptions(routeName) {
  if (INSTANT_ROUTE_NAMES.has(routeName)) {
    return SCREEN_TRANSITION.instant;
  }
  if (MODAL_ROUTE_NAMES.has(routeName)) {
    return SCREEN_TRANSITION.modal;
  }
  if (FADE_ROUTE_NAMES.has(routeName)) {
    return SCREEN_TRANSITION.fade;
  }
  return SCREEN_TRANSITION.default;
}
