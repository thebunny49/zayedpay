import React from 'react';

const CopyPharse = React.lazy(() =>
  import('./Pages/WalletCreateImport/CopyPharse'),
);
const CopyPharse2 = React.lazy(() =>
  import('./Pages/WalletCreateImport/CopyPharse2'),
);
const ValidatePhrase = React.lazy(() =>
  import('./Pages/WalletCreateImport/ValidatePhrase'),
);
const ImportWallet = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportWallet'),
);
const ImportWallet2 = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportWallet2'),
);
const ImportMultiCoinWallet = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportMultiCoinWallet'),
);
const ImportWithPrivateKey = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportWithPrivateKey'),
);
const ImportWithPharse = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportWithPharse'),
);
const ImportWalletTab = React.lazy(() =>
  import('./Pages/WalletCreateImport/ImportWalletTab'),
);
const WalletList = React.lazy(() => import('./Pages/WalletDetails/WalletList'));
const SendList = React.lazy(() => import('./Pages/WalletDetails/SendList'));
const ReceiveList = React.lazy(() =>
  import('./Pages/WalletDetails/ReceiveList'),
);
const WalletReceive = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletReceive'),
);
const TokenList = React.lazy(() => import('./Pages/WalletTokens/TokenList'));
const AddCustomToken = React.lazy(() =>
  import('./Pages/WalletTokens/AddCustomToken'),
);
const WalletSend = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletSend'),
);
const ConfirmTransfer = React.lazy(() =>
  import('./Pages/WalletTransactions/ConfirmTransfer'),
);
const TransactionStatus = React.lazy(() =>
  import('./Pages/WalletTransactions/TransactionStatus'),
);

const ShowWalletDetails = React.lazy(() =>
  import('./Pages/WalletDetails/ShowWalletDetails'),
);
const ShowWalletPrivateKey = React.lazy(() =>
  import('./Pages/WalletDetails/ShowWalletPrivateKey'),
);

const ShowWalletPhrase = React.lazy(() =>
  import('./Pages/WalletDetails/ShowWalletPhrase'),
);
const WalletHistory = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletHistory'),
);

const WalletHistoryWebView = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletHistoryWebView'),
);
const WalletActivity = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletActivity'),
);
const WalletAddressList = React.lazy(() =>
  import('./Pages/WalletTransactions/WalletAddressList'),
);
const CreateWallet = React.lazy(() =>
  import('./Pages/WalletCreateImport/CreateWallet'),
);
const CreateWallet2 = React.lazy(() =>
  import('./Pages/WalletCreateImport/CreateWallet2'),
);

const WalletHome = React.lazy(() => import('./Pages/WalletHome'));
const SearchAll = React.lazy(() => import('./Pages/SearchAll'));

const WalletConnect = React.lazy(() =>
  import('./Pages/WalletConnect/WalletConnect'),
);

const ConnectedSessions = React.lazy(() =>
  import('./Pages/WalletConnect/ConnectedSessions'),
);

const TransakPay = React.lazy(() => import('./Pages/WalletDetails/TransakPay'));

export {
  CopyPharse,
  CopyPharse2,
  ValidatePhrase,
  ImportWallet,
  ImportWallet2,
  ImportMultiCoinWallet,
  ImportWithPrivateKey,
  ImportWithPharse,
  ImportWalletTab,
  WalletList,
  SendList,
  ReceiveList,
  WalletReceive,
  TokenList,
  AddCustomToken,
  WalletSend,
  WalletAddressList,
  ConfirmTransfer,
  TransactionStatus,
  ShowWalletDetails,
  ShowWalletPrivateKey,
  ShowWalletPhrase,
  WalletHistory,
  WalletHistoryWebView,
  WalletActivity,
  CreateWallet,
  CreateWallet2,
  WalletHome,
  SearchAll,
  WalletConnect,
  ConnectedSessions,
  TransakPay,
};
