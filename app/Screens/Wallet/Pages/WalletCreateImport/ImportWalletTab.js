import React, {useContext, useState} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {useSelector} from 'react-redux';
import {Colors} from '../../../../Global/Theme/Colors';
import ImportWithPharse from './ImportWithPharse';
import ImportWithPrivateKey from './ImportWithPrivateKey';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppSegment from '../../../../Global/Components/AppSegment';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Images} from '../../../../assets/Images/Images';

const ImportWalletTab = props => {
  //redux
  const importDetailsRedux = useSelector(
    state => state.importWalletReducer.importData,
  );

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  const [disabled, pressButton] = useState(false);
  //segement tab state
  const [tabIndex, setTabIndex] = React.useState(0);
  const handleTabsChange = index => {
    setTabIndex(index);
  };

  return (
    <>
      <SafeAreaView style={{flex: 0, backgroundColor: Colors.PRIMARY}} />
      <View style={{backgroundColor: theme.background}}>
        <View
          style={{
            flexDirection: 'row',
            marginHorizontal: 20,
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 20,
          }}>
          <Icon
            type={AppIcons.EvilIcons}
            name={'chevron-left'}
            size={35}
            color={theme.text}
            onPress={() => {
              if (disabled == false) {
                pressButton(true);
                setTimeout(() => {
                  pressButton(false);
                }, 1500);
                props.navigation.goBack();
              }
            }}
          />

          <Text
            style={{
              fontFamily: Fonts.Bold,
              fontSize: 20,
              color: theme.text,
              flex: 1,
              textAlign: 'center',
              left: -10,
            }}>
            Import Wallet
          </Text>
        </View>
        <View style={{marginTop: 10}} />
      </View>
      <SafeAreaView style={style.container}>
        <View style={{alignItems: 'center'}}>
          {importDetailsRedux.tokenType != 'BTC' && (
            <AppSegment
              tabs={['Phrase', 'Private Key']}
              currentIndex={tabIndex}
              onChange={handleTabsChange}
              segmentedControlBackgroundColor={theme.background}
              activeSegmentBackgroundColor={Colors.PRIMARY}
              activeTextColor={theme.background}
              textColor={Colors.GREY}
              paddingVertical={10}
            />
          )}
        </View>
        {tabIndex == 0 ? (
          <ImportWithPharse
            currencyParam={importDetailsRedux.currency}
            tokenType={importDetailsRedux.tokenType}
            evmType={importDetailsRedux.evmType}
          />
        ) : (
          <ImportWithPrivateKey
            currencyParam={importDetailsRedux.currency}
            tokenType={importDetailsRedux.tokenType}
            evmType={importDetailsRedux.evmType}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default ImportWalletTab;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
  });
