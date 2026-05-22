import './app/Global/touchDefaults';
import React from 'react';
import Routes from './app/Navigations/Routes';
import {Provider} from 'react-redux';
import {TabContextProvider} from './app/Navigations/TabContent';
import {PersistGate} from 'redux-persist/integration/react';
import {useNetInfo} from '@react-native-community/netinfo';
import OfflineNotice from './app/Global/Services/OfflineNotice';
import {setupStore, persistor} from './app/Redux/store';
import {DirectionProvider} from './app/localization/DirectionProvider';
import LanguageHydrationGate from './app/localization/LanguageHydrationGate';

const App = () => {
  const netInfo = useNetInfo();

  return (
    <Provider store={setupStore}>
      <PersistGate loading={null} persistor={persistor}>
        <LanguageHydrationGate>
          <TabContextProvider>
            <DirectionProvider>
              {netInfo?.isConnected == false ? <OfflineNotice /> : <Routes />}
            </DirectionProvider>
          </TabContextProvider>
        </LanguageHydrationGate>
      </PersistGate>
    </Provider>
  );
};
export default App;
