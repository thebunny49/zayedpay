import React from 'react';

const SettingsHome = React.lazy(() => import('./Pages/SettingsHome'));
const SelectFiatCurrency = React.lazy(() =>
  import('./Pages/SelectFiatCurrency'),
);
const AboutUs = React.lazy(() => import('./Pages/AboutUs'));
const Support = React.lazy(() => import('./Pages/SupportTicket'));
const BlankScreen = React.lazy(() => import('./Pages/BlankScreen'));

export {SettingsHome, SelectFiatCurrency, AboutUs, Support, BlankScreen};
