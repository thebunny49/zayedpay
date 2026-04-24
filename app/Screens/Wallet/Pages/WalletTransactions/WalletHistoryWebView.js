import React, {useState} from 'react';
import {SafeAreaView, StyleSheet, ActivityIndicator, View} from 'react-native';
import {WebView} from 'react-native-webview';
import {Colors} from '../../../../Global/Theme/Colors';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppHeader from '../../../../Global/Components/AppHeader';

const WalletHistoryWebView = props => {
  const url = props?.route?.params?.url;
  const title = props?.route?.params?.title;
  const [visible, setVisible] = useState(false);

  const ActivityIndicatorElement = () => {
    return (
      <View style={styles.activityIndicatorStyle}>
        <ActivityIndicator color={Colors.PRIMARY} size="large" />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.flexContainer}>
      <AppHeader
        name={!isEmpty(title) ? title : 'Transaction History'}
        leftImage={'back'}
      />
      <WebView
        source={{
          uri: url,
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
  },
  activityIndicatorStyle: {
    flex: 1,
    position: 'absolute',
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 'auto',
    marginBottom: 'auto',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});

export default WalletHistoryWebView;
