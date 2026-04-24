import React from 'react';

const SecurityHome = React.lazy(() => import('./Pages/SecurityHome'));

const VerifyPasscode = React.lazy(() =>
  import('./Pages/Passcode/VerifyPasscode'),
);
const EnterPasscode = React.lazy(() =>
  import('./Pages/Passcode/EnterPasscode'),
);
const EnterPasscodePhrase = React.lazy(() =>
  import('./Pages/Passcode/EnterPasscodePhrase'),
);
const EnterPrivateKey = React.lazy(() =>
  import('./Pages/Passcode/EnterPrivateKey'),
);
const SetPasscode = React.lazy(() => import('./Pages/Passcode/SetPasscode'));

const DisablePasscode = React.lazy(() =>
  import('./Pages/Passcode/DisablePasscode'),
);
const BiometricScreen = React.lazy(() =>
  import('./Pages/Biometric/BiometricScreen'),
);
const EnterPasscodeForSend = React.lazy(() =>
  import('./Pages/Passcode/EnterPasscodeForSend'),
);

const SetPasscodeAfterCreate = React.lazy(() =>
  import('./Pages/Passcode/SetPasscodeAfterCreate'),
);

const VerifyPasscodeAfterCreate = React.lazy(() =>
  import('./Pages/Passcode/VerifyPasscodeAfterCreate'),
);

export {
  VerifyPasscode,
  EnterPasscode,
  EnterPasscodeForSend,
  EnterPasscodePhrase,
  EnterPrivateKey,
  SetPasscode,
  DisablePasscode,
  BiometricScreen,
  SecurityHome,
  SetPasscodeAfterCreate,
  VerifyPasscodeAfterCreate,
};
