# DexPrime Wallet APK — Analysis & Comparison with fxwallet_mobile

**Analysis date:** 18 May 2026  
**APK path:** `c:\Users\thesh\Downloads\DexPrime_Wallet.apk`  
**Method:** Static inspection (unpack + `aapt` + bundled Flutter assets). The app was **not** run on a device.

---

## Part 1 — DexPrime Wallet APK details

### 1.1 File & identity

| Field | Value |
|--------|--------|
| **File size** | ~91.93 MB |
| **Package ID** | `com.dexprime.app` |
| **Version name** | `1.0.1` |
| **Version code** | `2` |
| **Launcher label** | **VD Wallet** |
| **Main activity** | `com.dexprime.app.MainActivity` |
| **Min SDK** | 24 (Android 7.0) |
| **Target SDK** | 36 |
| **Compile SDK** | 36 |
| **Native ABIs** | `arm64-v8a`, `armeabi-v7a`, `x86_64` |

### 1.2 Technology stack

| Layer | Detail |
|--------|--------|
| **UI framework** | **Flutter** (Dart) |
| **Android wrapper** | Kotlin, Gradle 8.14, Kotlin 2.2.20 |
| **Java compatibility** | 17 |
| **DEX** | `classes.dex` (~5.4 MB) + `classes2.dex` |
| **Bundled runtime** | `assets/flutter_assets/` |

### 1.3 Branding (multiple names in one build)

| Source | Name |
|--------|------|
| APK filename | DexPrime Wallet |
| Android launcher | **VD Wallet** |
| In-app strings (`en.json` → `app_name`) | **Noble Wallet** |
| Settings version string | Noble Wallet **v1.0.2** |
| Splash | “INITIALIZING **VD ENGINE**” |
| Logo asset | `logo.dexprime.png` |
| Web3 injector | **VD Wallet** (`web3_provider.js`) |
| Swap share text | “Check out my swap on **VD Wallet**” |

This looks like a **white-label / rebrand** build: DexPrime, VD, and Noble refer to the same product family.

### 1.4 App type

**Multi-chain non-custodial cryptocurrency wallet** with:

- Portfolio (send, receive, swap, buy)
- DApp browser + injected Web3 provider (MetaMask / Trust compatibility flags)
- Wallet create / import (seed + private key)
- PIN + biometrics
- Custom token & custom RPC network import
- Fiat on-ramp via **MoonPay**
- **Vistara Staking** for **VD** tokens (staking contract ABI bundled)
- Tutorials (YouTube player)
- Push notifications (Firebase Cloud Messaging)
- QR / barcode scanning (Google ML Kit)

### 1.5 Main features (from bundled `en.json` + assets)

| Area | Features |
|------|-----------|
| **Onboarding** | Create wallet, import phrase (12/24 words), import private key |
| **Home** | Total balance, send / receive / swap / buy / earn, manage tokens, market overview |
| **Send / receive** | Multi-chain, QR receive, share address, fee estimation |
| **Swap** | Pay/receive tokens, approve, swap history, gas settings (Gwei, limit, nonce) |
| **Buy** | MoonPay — spend fiat, buy crypto |
| **DApp browser** | URL search, popular DApps, in-app signing, connected DApps list |
| **Security** | 6-digit PIN, biometrics, change PIN, reveal seed / private key (with warnings) |
| **Settings** | Language, currency, dark mode, address book, networks, permissions, legal, support, community (X, Telegram, Facebook, Reddit) |
| **Staking** | Vistara Staking dashboard — stake VD, sponsor address, claim rewards, team stats |
| **Tutorials** | Browse + Shorts feed (YouTube) |
| **Import** | Custom token + custom network (RPC, chain ID, explorer) |

### 1.6 Supported chains (from bundled chain logos)

Bitcoin, Ethereum, BNB/BSC, Tron, Solana, Polygon, Arbitrum, Avalanche, Optimism, Base, Linea, Sui, XRP, Litecoin, Dogecoin, Bitcoin Cash, Blast, Berachain, Mantle, Cronos, and others.

### 1.7 Languages

**27+** translation files in `assets/translations/`, including:

`ar`, `bn`, `bho`, `de`, `en`, `es`, `fr`, `gu`, `hi`, `id`, `it`, `ja`, `kn`, `ko`, `ml`, `mr`, `or`, `pa`, `pt`, `ru`, `ta`, `te`, `tr`, `ur`, `vi`, `zh`

Arabic (`ar.json`) is included. RTL/restart behavior was **not** verified without running the app.

### 1.8 Android permissions

| Permission | Likely use |
|------------|------------|
| `INTERNET`, `ACCESS_NETWORK_STATE` | API, blockchain, DApps |
| `CAMERA` | QR scan |
| `USE_BIOMETRIC`, `USE_FINGERPRINT` | Unlock |
| `READ_MEDIA_IMAGES`, storage (≤ API 28) | Backup / share |
| `POST_NOTIFICATIONS`, `WAKE_LOCK` | Push |
| Firebase / C2DM | Cloud messaging |
| Ad ID / Ad Services | Analytics or ads SDK |
| Facebook-related activities | Social SDK |

### 1.9 Notable SDKs & packages (from APK contents)

- Flutter **InAppWebView** — DApp browser  
- **Firebase** Messaging  
- **ML Kit** — barcode scanning  
- **MoonPay** — buy crypto  
- **Facebook** SDK  
- `youtube_player_flutter`, `wakelock_plus`, share, image picker  

### 1.10 Web3 provider (excerpt)

Bundled `assets/js/web3_provider.js` injects a provider that identifies as VD Wallet and sets compatibility flags for Trust / MetaMask-style DApps. Requests are forwarded to Flutter via `flutter_inappwebview.callHandler('walletRequest', ...)`.

### 1.11 Staking

- ABI: `assets/abi/vistara_staking_abi.json`  
- UI copy: “Vistara Staking”, VD token, sponsor address, claim dashboard  

### 1.12 What static analysis cannot confirm

- Live API endpoints (often in compiled `libapp.so`)  
- Whether send/swap/staking works end-to-end  
- Server-side security or key storage implementation  
- Play Store signing / official distribution channel  
- Arabic RTL + app restart on language change  

---

## Part 2 — fxwallet_mobile (this repository) overview

### 2.1 Identity

| Field | Value |
|--------|--------|
| **Project name** | `fxwallet` |
| **Display name** | Fx Wallet (`app.json`) |
| **In-app branding** | ZayedPay / Zayedpay (headers, About Us) |
| **Package ID** | `com.app.fxwallet` |
| **Version** | `1.0.5` (versionCode `6`) |
| **Min SDK** | 21 |
| **Target SDK** | 34 |

### 2.2 Technology stack

| Layer | Detail |
|--------|--------|
| **UI framework** | **React Native** 0.7x (JavaScript) |
| **State** | Redux + redux-persist |
| **Navigation** | React Navigation (stack + bottom tabs) |
| **i18n** | i18next — **English + Arabic only** |
| **RTL** | `I18nManager` + `LanguageHydrationGate` + `react-native-restart` on language change |
| **Web3** | ethers v6, WalletConnect v2, custom Web3 browser |

### 2.3 Main navigation (bottom tabs)

1. **Wallet** — portfolio, send, receive, scan, staking entry  
2. **Dapp** — DApp catalog + Web3 browser  
3. **Swap** — Pancake/Uniswap-style swaps  
4. **Market** — CoinGecko token list & detail  
5. **Settings** — language, security, WalletConnect, fiat, about  

### 2.4 Core features (from codebase)

| Area | Implementation |
|------|----------------|
| **Wallets** | Create, import phrase, import private key, multi-coin import, wallet list, rename, backup phrase/key |
| **Chains (primary)** | ETH, BNB/BSC, TRX, AVAX, BTC (via dedicated action modules) |
| **Send / receive** | Per-chain flows, confirm screen, transaction status |
| **Swap** | Pancake SDK, Uniswap paths, `SwapHome` |
| **Buy** | **Transak** (`@transak/react-native-sdk`) — not MoonPay |
| **DApps** | Built-in catalog + `Web3Browser` |
| **WalletConnect** | v2 (`@walletconnect/*`), QR scan, sessions, approve/reject |
| **Staking** | `Staking` + `StakingOverview` screens (pools UI; separate from Vistara contract in APK) |
| **Market** | CoinGecko API |
| **Security** | 6-digit passcode, biometrics |
| **Scanner** | `AppScanner` (camera) |
| **Localization** | `en.json`, `ar.json` only |

### 2.5 Android permissions (manifest)

`INTERNET`, `CAMERA`, `VIBRATE`, `USE_FINGERPRINT`, `USE_BIOMETRIC`, `POST_NOTIFICATIONS`

(No Firebase, Facebook, or ad-ID permissions in manifest — lighter than DexPrime APK.)

---

## Part 3 — Side-by-side comparison

### 3.1 Product & technical

| Aspect | DexPrime APK (VD/Noble) | fxwallet_mobile (ZayedPay) |
|--------|-------------------------|----------------------------|
| **Same codebase?** | No — Flutter | No — React Native |
| **Package** | `com.dexprime.app` | `com.app.fxwallet` |
| **APK version** | 1.0.1 | 1.0.5 (project) |
| **App size** | ~92 MB | N/A (dev tree) |
| **Primary brand** | VD Wallet / Noble / DexPrime | Fx Wallet / ZayedPay |
| **Target SDK** | 36 | 34 |

### 3.2 Feature matrix

| Feature | DexPrime APK | fxwallet_mobile |
|---------|:------------:|:---------------:|
| Create wallet (seed) | Yes | Yes |
| Import seed phrase | Yes (12/24) | Yes |
| Import private key | Yes | Yes |
| Multi-wallet management | Yes | Yes |
| Send / receive | Yes | Yes |
| Token swap | Yes | Yes (Pancake/Uniswap) |
| Buy crypto (fiat) | Yes — **MoonPay** | Yes — **Transak** |
| DApp in-app browser | Yes | Yes (`Web3Browser`) |
| Injected Web3 provider | Yes (VD provider JS) | Yes (browser-side) |
| WalletConnect | Not clearly in strings* | Yes — v2, dedicated UI |
| QR scanner | Yes (ML Kit) | Yes (`AppScanner`) |
| Custom token import | Yes | Yes (`AddCustomToken`) |
| Custom network (RPC) | Yes | Limited / config-driven |
| Address book | Yes | Wallet address list |
| Market / prices | Yes (overview + charts) | Yes (CoinGecko `Market` tab) |
| Staking | Yes — **Vistara / VD** on-chain | Yes — generic staking UI |
| Tutorials / video | Yes (YouTube) | No |
| Push notifications | Yes (Firebase) | Not in manifest |
| Facebook / social SDK | Yes | No |
| Passcode + biometrics | Yes | Yes |
| Dark mode | Yes | Yes (theme toggle) |
| Languages | **27+** | **2** (en, ar) |
| Arabic + RTL restart | Bundled `ar`; runtime unverified | Yes — explicit restart flow |

\*DexPrime may support WC inside WebView/DApp flow; no dedicated WalletConnect module was identified like in fxwallet.

### 3.3 Blockchain coverage

| | DexPrime APK | fxwallet_mobile |
|--|--------------|-----------------|
| **Breadth** | Many chains (logos: BTC, ETH, BSC, TRX, SOL, Polygon, L2s, Sui, XRP, etc.) | Focused: ETH, BNB, TRX, AVAX, BTC |
| **Custom networks** | User can add RPC + chain ID | Mainly env/config (`WalletConstants.js`) |
| **EVM tooling** | Web3 inject + contract interactions | ethers, multicall, ABIs |

### 3.4 UX / navigation

| | DexPrime APK | fxwallet_mobile |
|--|--------------|-----------------|
| **Bottom nav** | Home, Browser, Swap, Activity, Settings | Wallet, Dapp, Swap, Market, Settings |
| **Activity tab** | Dedicated history | Wallet history from wallet flow |
| **Earn / staking entry** | Home “Earn” + Vistara module | Staking from wallet header |

### 3.5 Security & privacy (manifest-level)

| | DexPrime APK | fxwallet_mobile |
|--|--------------|-----------------|
| **Biometrics** | Yes | Yes |
| **Ad / tracking IDs** | Yes (Play services ad ID) | No |
| **Third-party analytics** | Firebase (+ Facebook) | Not bundled in manifest |

### 3.6 Similarities (same product category)

Both apps are **non-custodial mobile crypto wallets** with:

- Seed / private key import  
- Send, receive, swap  
- Fiat on-ramp (different providers)  
- DApp access  
- PIN/biometric lock  
- Multi-wallet support  
- Staking and market-related screens  

They solve the same user problem but are **different implementations and brands**, not the same APK built from this repo.

### 3.7 Major differences (gaps)

**DexPrime APK has, fxwallet_mobile lacks or has differently:**

- Flutter vs React Native stack  
- MoonPay vs Transak  
- 27 languages vs 2  
- Vistara VD staking contract integration  
- Firebase push + Facebook SDK  
- Tutorials / YouTube  
- Broader chain list + user-defined networks  
- Noble/VD/DexPrime multi-brand strings  

**fxwallet_mobile has, DexPrime APK lacks or unclear:**

- **WalletConnect v2** as first-class feature (scan QR, sessions, approve UI)  
- Explicit **Arabic RTL + app restart** pipeline (`LanguageHydrationGate`, `react-native-restart`)  
- **ZayedPay** branding and this repo’s API/config (`WalletConstants`, `@env`)  
- CoinGecko **Market** tab as primary nav  
- Transak integration  

---

## Part 4 — Conclusion

1. **`DexPrime_Wallet.apk` is not a build of `fxwallet_mobile`.** Different framework (Flutter vs React Native), package name, and branding.  
2. **Conceptual overlap** is high (wallet, swap, DApps, buy, staking, security).  
3. **DexPrime/VD/Noble** appears more **feature-rich out of the box** (languages, chains, MoonPay, Firebase, Vistara staking, tutorials).  
4. **fxwallet_mobile** is stronger on **WalletConnect v2** integration and a **documented Arabic RTL restart** path in this codebase.  
5. For **parity planning**, use the feature matrix in §3.2: pick items to port (e.g. more languages, custom RPC networks, push) vs keep fxwallet differentiators (WC v2, Transak, ZayedPay APIs).

---

## Part 5 — Suggested next steps (optional)

- [ ] Run DexPrime APK on device and verify Arabic RTL + restart behavior vs fxwallet fix.  
- [ ] Map DexPrime backend/API (if client provides Flutter source or network capture).  
- [ ] Decide product scope: align fxwallet features with DexPrime, or maintain separate ZayedPay roadmap.  
- [ ] If DexPrime is your org’s release build, obtain **Flutter source** for maintainability — APK-only limits deep comparison.

---

*Generated from static APK analysis and repository inspection of `fxwallet_mobile`.*
