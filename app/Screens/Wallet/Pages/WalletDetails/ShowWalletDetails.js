import React, {useContext, useState} from 'react';
import {
  View,
  SafeAreaView,
  Image,
  Dimensions,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import {Images} from '../../../../assets/Images/Images';
import themeContext from '../../../../Global/Theme/themeContext';
import Modal from 'react-native-modal';
import {useSelector} from 'react-redux';

import {
  addWallet,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {useDispatch} from 'react-redux';
import AppButton from '../../../../Global/Components/AppButton';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppInput from '../../../../Global/Components/AppInput';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppHeader from '../../../../Global/Components/AppHeader';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {
  checkArraysEqual,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';

const ShowWalletDetails = props => {
  const theme = useContext(themeContext);

  //redux
  const dispatch = useDispatch();
  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );
  const walletList = useSelector(state => state.walletReducer.walletList);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const [name, setName] = useState(
    !isEmpty(selectedWalletNameDetails?.item?.walletName)
      ? selectedWalletNameDetails?.item?.walletName
      : '',
  );

  const editWalletName = () => {
    var selectedWalletIndex =
      selectedWalletNameDetails &&
      selectedWalletNameDetails.selectedIndexForEditName;
    let newArray = updateObjectProperty(
      walletList,
      selectedWalletIndex,
      0,
      'walletName',
      name,
    );
    dispatch(addWallet(newArray));
    closeEditModel();
  };

  const deleteWallet = () => {
    var selectedWalletIndex =
      selectedWalletNameDetails &&
      selectedWalletNameDetails.selectedIndexForEditName;

    //if app contains more then one wallet if executes
    if (walletList?.length != 1) {
      selectedWalletArr = walletList[selectedWalletIndex];
      saveSelectedWalletIndex(
        selectedWalletNameDetails.selectedIndexForEditName != 0
          ? selectedWalletNameDetails.selectedIndexForEditName - 1
          : 0,
      );

      const newArray = walletList.filter(
        arr => !checkArraysEqual(arr, selectedWalletArr),
      );
      // return;
      dispatch(addWallet(newArray));
    } else {
      //delete current wallet and remove all cache and storage

      logoutFunc();
    }
  };

  const logoutFunc = async () => {
    props.navigation.navigate('Logout');
  };

  //for save selectedwalletIndex
  const saveSelectedWalletIndex = index => {
    dispatch(setWalletIndex(index));
    props.navigation.navigate('WalletHome');
  };

  const winWidth = Dimensions.get('window').width;
  const winHeight = Dimensions.get('window').height;

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [removeModel, setRemoveModel] = useState(false);

  const opemRemoveModel = () => {
    setRemoveModel(true);
  };

  const closeRemoveModel = () => {
    setRemoveModel(false);
  };

  const openEditModel = () => {
    setEditModalVisible(true);
  };
  const closeEditModel = () => {
    setEditModalVisible(false);
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <AppHeader name={'Wallet'} leftImage={'back'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <ScrollView contentContainerStyle={{paddingBottom: 24}}>
          <View style={[styles.heroCard, {backgroundColor: theme.cardBackground}]}>
            <Image source={Images.currentLogo} style={styles.heroLogo} />
            <Text style={[styles.heroTitle, {color: theme.text}]}>{name}</Text>
            <Text style={styles.heroSub}>Wallet Settings & Security</Text>
            <AppButton
              width={'45%'}
              height={44}
              borderRadius={12}
              marginTop={14}
              alignSelf={'center'}
              fontSize={14}
              fontColor={Colors.WHITE}
              backgroundColor={theme.primary}
              fontFamily={Fonts.Bold}
              value={'Edit Name'}
              onPress={() => openEditModel()}
            />
          </View>

          <View
            style={[
              styles.infoCard,
              {
                marginHorizontal: 16,
                backgroundColor: theme.cardBackground,
              },
            ]}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text
                  style={{
                    color: Colors.GREY,
                    fontFamily: Fonts.semiBold,
                  }}>
                  Created By
                </Text>
              </View>
              <View style={{flex: 0.5}}>
                <Text
                  style={{
                    textAlign: 'right',
                    color: theme.text,
                    fontFamily: Fonts.semiBold,
                  }}>
                  {selectedWalletNameDetails &&
                  selectedWalletNameDetails.item &&
                  selectedWalletNameDetails.item.mnemonic &&
                  selectedWalletNameDetails.item.mnemonic != ''
                    ? 'Mnemonic Phrase'
                    : 'Private Key'}
                </Text>
              </View>
            </View>

            {selectedWalletNameDetails &&
              selectedWalletNameDetails.item &&
              selectedWalletNameDetails.item.mnemonic &&
              selectedWalletNameDetails.item.mnemonic != '' && (
                <TouchableOpacity
                  style={{
                    paddingVertical: 8,
                    borderBottomWidth: 0.5,
                    borderBottomColor: Colors.GREY,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 20,
                  }}
                  onPress={() => {
                    if (passcodeStatus?.length == 6) {
                      props.navigation.navigate('EnterPasscodePhrase');
                    } else {
                      props.navigation.navigate('ShowWalletPhrase');
                    }
                  }}>
                  <Text
                    style={{
                      color: theme.text,
                      fontFamily: Fonts.semiBold,
                    }}>
                    Mnemonic Phrase
                  </Text>

                  <Icon
                    type={AppIcons.EvilIcons}
                    name={'chevron-right'}
                    size={30}
                    color={Colors.GREY}
                    style={{
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>
              )}

            {selectedWalletNameDetails &&
              selectedWalletNameDetails.item &&
              selectedWalletNameDetails.item.walletType &&
              selectedWalletNameDetails.item.walletType != 'multicoin' && (
                <TouchableOpacity
                  style={{
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                  onPress={() => {
                    if (global.passcodeStatus == 1) {
                      props.navigation.navigate('EnterPrivateKey');
                    } else {
                      props.navigation.navigate('ShowWalletPrivateKey');
                    }
                  }}>
                  <Text
                    style={{
                      color: theme.text,
                      fontFamily: Fonts.semiBold,
                    }}>
                    Export Private Key
                  </Text>
                  <Icon
                    type={AppIcons.EvilIcons}
                    name={'chevron-right'}
                    size={30}
                    color={Colors.GREY}
                    style={{
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>
              )}
          </View>

          <View style={{marginTop: 22}}>
            <AppButton
              backgroundColor={Colors.RED}
              borderRadius={12}
              marginBottom={20}
              marginTop={10}
              alignSelf={'center'}
              elevation={3}
              fontSize={14}
              fontColor={Colors.WHITE}
              fontWeight={'bold'}
              width={'92%'}
              value={'DELETE WALLET'}
              onPress={() => opemRemoveModel()}
            />
          </View>
        </ScrollView>
        <Modal
          isVisible={editModalVisible}
          animationInTiming={600}
          animationOutTiming={500}
          animationIn="pulse"
          onRequestClose={() => {
            closeEditModel();
          }}
          onBackdropPress={() => {
            closeEditModel();
          }}>
          <View
            style={{
              height: 'auto',
              backgroundColor: theme.cardBackground,
              borderRadius: 14,
              paddingHorizontal: 20,
              paddingVertical: 20,
            }}>
            <Text
              style={{
                fontFamily: Fonts.Bold,
                fontSize: 16,
                color: theme.text,
              }}>
              Edit Wallet
            </Text>
            <Image
              source={Images.Circle}
              style={{
                marginTop: 14,
                alignSelf: 'center',
                width: winWidth * 0.22,
                height: winHeight * 0.1,
              }}
            />

            <View style={{marginHorizontal: 10, marginTop: 20}}>
              <AppInput
                width={'100%'}
                backgroundColor={theme.background}
                fontColor={theme.text}
                fontSize={12}
                placeholderTextColor={Colors.GREY}
                value={name}
                onChangeText={name => {
                  setName(name);
                }}
                placeholder={'Wallet Name'}
                borderWidth={0}
                borderRadius={10}
                height={50}
                alignSelf={'center'}
              />

              <AppButton
                width={'100%'}
                borderRadius={12}
                marginBottom={5}
                marginTop={10}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                backgroundColor={theme.primary}
                fontColor={Colors.WHITE}
                fontWeight={'bold'}
                value={'CONFIRM'}
                onPress={() => {
                  editWalletName();
                }}
              />
              <TouchableOpacity onPress={() => closeEditModel()}>
                <Text
                  style={{
                    marginTop: 10,
                    textAlign: 'center',
                    color: Colors.RED,
                    fontFamily: Fonts.semiBold,
                    fontSize: 14,
                  }}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* delete wallet model */}
        <Modal
          isVisible={removeModel}
          animationInTiming={600}
          animationOutTiming={500}
          animationIn="wobble"
          onRequestClose={() => {
            closeRemoveModel();
          }}
          onBackdropPress={() => {
            closeRemoveModel();
          }}>
          <View
            style={{
              height: 'auto',
              backgroundColor: theme.cardBackground,
              borderRadius: 14,
              paddingHorizontal: 20,
              paddingVertical: 20,
            }}>
            <Text
              style={{
                marginTop: 10,
                textAlign: 'center',
                color: theme.text,
                fontFamily: Fonts.Bold,
                fontSize: 20,
              }}>
              Are you sure you want to remove wallet?
            </Text>
            <AppButton
              width={'100%'}
              borderRadius={12}
              marginBottom={5}
              marginTop={30}
              alignSelf={'center'}
              elevation={5}
              fontSize={14}
              backgroundColor={theme.primary}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              value={'CONFIRM'}
              onPress={() => {
                deleteWallet();
              }}
            />
            <TouchableOpacity onPress={() => closeRemoveModel()}>
              <Text
                style={{
                  marginTop: 10,
                  textAlign: 'center',
                  color: Colors.RED,
                  fontFamily: Fonts.semiBold,
                  fontSize: 14,
                }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
};

export default ShowWalletDetails;

const styles = StyleSheet.create({
  heroCard: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heroLogo: {
    width: 84,
    height: 84,
    borderRadius: 18,
  },
  heroTitle: {
    marginTop: 10,
    fontFamily: Fonts.Bold,
    fontSize: 18,
  },
  heroSub: {
    marginTop: 4,
    color: Colors.GREY,
    fontFamily: Fonts.Medium,
    fontSize: 12,
  },
  infoCard: {
    borderRadius: 14,
    paddingHorizontal: 12,
    marginTop: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
