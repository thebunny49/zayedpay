# FXWallet Mobile - Technical Documentation

## 1. Project Overview

`fxwallet_mobile` is a React Native cryptocurrency wallet application focused on multi-chain wallet management and dApp interaction from mobile devices.

- **What it is**
  - A non-custodial mobile wallet app supporting EVM chains (ETH/BNB + tokens), BTC, and TRON.
  - Includes wallet creation/import, send/receive, transaction history, dApp browser, WalletConnect, swap entry, and security controls.
- **Problem it solves**
  - Provides one app for users to manage multiple chain assets and use decentralized apps.
  - Reduces friction across wallet operations and Web3 usage on phones.
- **Target users**
  - Retail crypto users managing personal wallets.
  - Users who need mobile dApp access and WalletConnect support.
  - Users requiring app-level passcode/biometric protection.
- **Real-world device behavior**
  - On launch, app checks persisted wallet/security state and routes to onboarding, passcode, biometric, or home.
  - On app background, it can enforce delayed re-lock (30s) using biometric/passcode routes.
  - Offline state is handled globally via a dedicated offline notice screen.

## 2. Tech Stack

### Frontend / Mobile
- React 18 + React Native 0.73
- Navigation: `@react-navigation/native`, stack + bottom tabs
- UI utilities: `react-native-paper`, `react-native-modal`, `react-native-linear-gradient`

### Backend / Services (Consumed)
- No backend server code is present in this repository.
- App consumes external APIs:
  - `https://api.fxstwallet.com`
  - `https://btcapi.fxstwallet.com`
- API client logic: `app/api/Actions.js`

### Database / Storage
- No embedded SQL/NoSQL DB layer found.
- State persistence via Redux + `redux-persist` + `react-native-encrypted-storage`.

### Third-party Integrations
- Blockchain/explorer services: Etherscan, BscScan, Polygonscan, RouteScan, TronGrid, Blockchain.info
- Web3 stack: `ethers`, `web3`, `tronweb`, `@walletconnect/*`
- Device/security: biometrics, camera/QR scanning, permissions
- Fiat/on-ramp: CoinMarketCap, CoinGecko, Transak SDK

## 3. Architecture Breakdown

### High-level architecture
Client-heavy mobile architecture:

1. UI layer (`app/Screens`, `app/Global/Components`)
2. Navigation layer (`app/Navigations`)
3. State layer (Redux in `app/Redux`)
4. Domain/service layer (`app/BlockChainActions`, `app/api`, `app/FiatActions`)
5. Native layer (`android/`, `ios/`)

### Folder structure and responsibilities
- `app/Screens`: feature screens (Wallet, Security, Dapp, Settings, Startup, Swap)
- `app/Navigations`: route graph, stack/tab config, theme-aware container
- `app/Redux`: store, reducers, actions, persistence configs
- `app/BlockChainActions`: wallet derivation, transfers, on-chain operations
- `app/api`: centralized backend HTTP calls
- `app/config`: chain/network constants and environment key wiring
- `app/Global`: shared components, helpers, theme, services
- `android`, `ios`: platform-native projects

### Code organization philosophy
- Mostly feature/domain-oriented organization.
- Business logic is split between screens and shared domain action modules.
- Shared blockchain operations are centralized under `BlockChainActions`.

## 4. Routing and Navigation

### Core route map
Defined in `app/Navigations/StackNavigator.js`:

- Startup: `Splash`, `Logout`, `Onboarding`, `Onboarding2`
- Wallet setup: `CreateWallet`, `ImportWallet`, `ValidatePhrase`, etc.
- Wallet ops: `WalletHome`, `WalletSend`, `WalletReceive`, `WalletHistory`, `TokenList`, `AddCustomToken`
- dApp: `Dapp`, `Web3Browser`, `ShowCatagory`
- Security: `SetPasscode`, `VerifyPasscode`, `EnterPasscode`, `BiometricScreen`, etc.
- Settings: `SettingsHome`, `Support`, `SelectFiatCurrency`, `AboutUs`
- Utility: `AppScanner`

### Bottom tab behavior
Defined in `app/Navigations/BottomTab/BottomTab.js`:

- Full tabs when ETH/BNB exists in selected wallet:
  - `WalletHomeBottomTab`, `DappHome`, `SwapHome`, `SettingsHome`
- Reduced tabs otherwise:
  - `WalletHomeBottomTab`, `SettingsHome`

### User journey (step-by-step)
1. App boots and enters `Splash`.
2. Wallet/security state determines next route:
   - No wallet -> onboarding.
   - Wallet + biometric -> biometric screen.
   - Wallet + passcode -> passcode screen.
   - Wallet only -> home tabs.
3. User navigates to wallet, dApp, swap, and settings features.

### Protected routes/auth flow
- No centralized route guard middleware.
- Sensitive actions are protected by screen-level checks:
  - Send flow can redirect to `EnterPasscodeForSend`.
  - Phrase/private key screens can require passcode verification.
  - App background lock pushes biometric/passcode screens.

## 5. Core Features and Functional Modules

### Wallet creation/import
- **Purpose:** Create single-coin or multi-coin wallet records.
- **Internal handling:** `getWalletDetailsWithPhrase` in `app/BlockChainActions/Wallet.js`.
- **State:** Results persisted in `walletReducer`.

### Balance and fiat valuation
- **Purpose:** Keep wallet list updated with on-chain balances and fiat values.
- **Handling:** `WalletHome.js` + `updateCurrencyData` + balance fetch utilities.
- **APIs:** Fiat update API + chain endpoints.

### Send transactions
- **Purpose:** Send BTC/EVM/TRON assets.
- **Handling:** `WalletSend.js` validates inputs, computes fees, dispatches tx payload, routes to confirm/passcode.
- **Execution:** `transferCrypto` / `transferBTC` in `Wallet.js` and chain action modules.

### dApp browser
- **Purpose:** Access and interact with dApps in-app.
- **Handling:** `app/Screens/Dapp/Pages/Web3Browser.js` (WebView bridge, RPC-style message handling).

### WalletConnect
- **Purpose:** Connect wallet to external dApps via WC URI/session proposals.
- **Handling:** `app/Screens/Wallet/Pages/WalletConnect/Actions/HandleInitialization.js`.

### Security controls
- **Purpose:** Local protection with passcode + biometric.
- **Handling:** Security screens + persisted reducers (`passcode`, `biometric`, `securityTimer`, `passcodeWrongAttempt`).

## 6. Function-Level Workflow (Important)

### `getWalletDetailsWithPhrase(...)` (`app/BlockChainActions/Wallet.js`)
- **Input:** phrase/private key/tokenType/fiat symbol/wallet name/evm type
- **Logic:** Derives keys/addresses, builds wallet entries (ETH/BNB/BTC/FXST/TRX), fetches fiat and balances
- **Output:** `{ status, data }`
- **Side effects:** API calls + chain balance requests

### `fetchBalanceAndOtherDetails(data, fiatSymbol)` (`app/BlockChainActions/Wallet.js`)
- **Input:** wallet array + fiat symbol
- **Logic:** Updates fiat/image metadata then updates chain balances
- **Output:** `{ res }`
- **Side effects:** network calls

### `transferCrypto(params, currencyDetails)` (`app/BlockChainActions/Wallet.js`)
- **Input:** transfer params + currency details
- **Logic:** Delegates to EVM or TRON transfer functions based on token type
- **Output:** tx object with hash/status/message/explorer URL
- **Side effects:** signs and broadcasts transactions

### `transferBTC(params)` (`app/BlockChainActions/Wallet.js`)
- **Input:** BTC transfer params
- **Logic:** Delegates to BTC transfer API wrapper
- **Output:** tx object with hash/status/message/explorer URL
- **Side effects:** backend call to BTC API

### `addressValidateApi()` (`app/Screens/Wallet/Pages/WalletTransactions/WalletSend.js`)
- **Input:** local send form state
- **Logic:** Computes admin fee/net amount, validates transfer, dispatches tx data, navigates to passcode/confirm
- **Output:** none (navigation-driven)
- **Side effects:** API call, Redux updates, navigation

### `getWalletData()` and `getPasscodeStatus()` (`app/Screens/Startup/Pages/Splash.js`)
- **Input:** persisted wallet/passcode/biometric data
- **Logic:** startup gate routing
- **Output:** none
- **Side effects:** navigation transitions

### WalletConnect functions (`HandleInitialization.js`)
- `createWeb3Wallet()`: initializes WalletConnect core/provider
- `pairConnection(uri)`: pairs with session URI
- `approveSession(...)`: builds namespace accounts and approves proposal
- `rejectSession(...)` / `disconnectWallet(...)`: session lifecycle control

## 7. API Integration

### App backend APIs (`app/api/Actions.js`)
- `POST /userapi/support-ticket`
- `POST /userapi/save-commission`
- `GET /userapi/get-fee?chainId=...`
- `GET /userapi/get-banner`
- `POST /app_v1/dapps`
- `POST /app_v1/dappcategory`
- `GET /app_v1/frz-explorerlist`
- `POST /app_v1/tokenlist`
- `POST /app_v1/updatefiatprice`
- plus token/currency listing APIs used from wallet token modules

### Chain and market APIs
- Explorer/history APIs (Etherscan/BscScan/Polygonscan/TronGrid/RouteScan)
- BTC endpoints from `btcapi.fxstwallet.com`
- Fiat metadata from CoinMarketCap/CoinGecko

### Request/response pattern
- Most wrappers return normalized objects:
  - success: `{ status: true, data, msg? }`
  - failure: `{ status: false, apiMsg?, apiErr? }`

### Authentication mechanism
- No global bearer-token interceptor found.
- Environment-based keys are used (e.g., BTC auth token, market keys, Transak key).

### Error handling
- `try/catch` with console logging and status objects.
- User-facing validation failures often shown by toast.

## 8. Plugins, Libraries, Dependencies

Major libraries and purpose:

- `@react-navigation/*`: stack/tab navigation
- `redux`, `react-redux`, `redux-persist`: global state and persistence
- `react-native-encrypted-storage`: encrypted persisted state
- `ethers`, `web3`, `tronweb`: wallet/chain operations
- `@walletconnect/core`, `@walletconnect/web3wallet`: WalletConnect
- `react-native-webview`: dApp browser and web-based transaction/history views
- `react-native-camera`, `react-native-qrcode-scanner`: QR scanning
- `react-native-biometrics`: biometric unlock
- `@react-native-community/netinfo`: online/offline behavior
- `@transak/react-native-sdk`: fiat on-ramp
- `patch-package`: postinstall dependency patching

## 9. Data Flow

### End-to-end lifecycle
1. User action (input/button tap) in a screen.
2. Screen logic validates and may call API/chain action modules.
3. Results dispatched into Redux (or local state updated).
4. Navigation moves to next step (confirm/success/detail).
5. Persisted reducers preserve critical state across app restarts.

### Concrete example: send flow
1. Enter receiver + amount in `WalletSend`.
2. Fetch admin fee via `getAdminFeeApi`.
3. Compute net amount and validate.
4. Save tx payload in Redux.
5. Route to passcode if enabled, else confirm.
6. Execute transfer via chain-specific actions.
7. Show success/failure and refresh balances.

## 10. State Management

- Global state via Redux store in `app/Redux/store.js`.
- Persisted keys configured in `app/Redux/persist.js`:
  - wallet, wallet index, default fiat, passcode, biometric, security timer, notification, wrong attempts
- `LOG_OUT` resets app state to initial reducer state.
- Components consume data via `useSelector` and mutate via action dispatchers.

## 11. Device-Level Behavior

- **Tap actions**
  - Buttons trigger direct navigation, dispatches, and async chain/API operations.
- **Background behavior**
  - App lifecycle listener in `WalletHome` sets a 30-second timer to re-lock via biometric/passcode.
- **Network/UI updates**
  - NetInfo check in `App.js` switches app to offline notice when disconnected.
  - Focus-based refreshes update balances and fiat conversions.
- **Offline/online**
  - Global offline handling exists; advanced queue/retry strategy is not explicitly implemented.

## 12. Authentication and Security

- No account/password auth flow is visible; security centers on local device controls.
- Passcode and biometric status are persisted in encrypted storage-backed reducers.
- Sensitive flows are gated by passcode screens.
- Logout clears Redux state and encrypted storage (`Logout.js`).
- WalletConnect and dApp flows rely on runtime wallet credentials; this area is security-sensitive by nature.

## 13. Error Handling and Edge Cases

- Common pattern: return `{ status: false }` instead of throwing.
- Form and transfer validation use user toasts and disabled buttons.
- Observed risks from code:
  - Inconsistent status return in `updateCurrencyData` (returns `status: false` even after success payload).
  - Some catch handlers assume `e.response` always exists.
  - Empty EVM explorer URL constants may produce weak tx-link UX.

## 14. Performance Considerations

- Existing optimizations:
  - Multicall-based token balance retrieval for some EVM tokens.
  - Filtering and sorting of selected wallet assets.
  - Persisted state reduces cold-start overhead.
- Potential bottlenecks:
  - Sequential balance loops in several workflows.
  - Frequent focus-based refreshes can increase network calls.
  - Heavy WebView dApp context can impact lower-end devices.

## 15. Setup and Installation

### Prerequisites
- Node.js `>=18`
- React Native Android/iOS toolchains
- CocoaPods for iOS

### Install and run
- `npm install`
- `npm run start`
- `npm run android`
- `npm run ios`

### Quality commands
- `npm run lint`
- `npm run test`

### Environment variables used in code
- `coinmarketkey`
- `etherscankey`
- `bscscankey`
- `transakKey`
- `cyptosecretkey`
- `authtokenbtc`

## 16. Deployment Flow

Codebase indicates standard React Native deployment:

- Android build through Gradle project in `android/`
- iOS build through Xcode/CocoaPods in `ios/`
- No CI/CD pipeline configuration was identified in scanned root files
- App Store / Play Store release steps are not documented in-repo and appear manual

## 17. Future Improvements

- Add a typed API service layer with centralized interceptors/retry handling.
- Replace global mutable wallet context values with structured Redux/context state.
- Harden error handling with safe optional chaining in all API catches.
- Add stronger key-handling boundaries in dApp and WalletConnect signing paths.
- Add integration tests for startup gating, send flow validation, and transaction execution.
- Introduce CI for lint/test/build verification.

## Architecture Diagram (Text)

```text
[User Input]
     |
     v
[React Native Screens] <--> [Navigation Stack + Bottom Tabs]
     |
     v
[Redux Store (Persisted + Encrypted)]
     |
     +--> [BlockChainActions] --> [RPC / Explorer APIs]
     |
     +--> [app/api Actions] --> [fxstwallet backend APIs]
     |
     +--> [WalletConnect + Web3Browser] --> [dApps / WC Peers]
     |
     v
[UI Updates + Security Gates + Device Behaviors]
```
