import {memo, useContext} from 'react';
import {
  View,
  Modal as ModalReact,
  Platform,
  StyleSheet,
  Pressable,
  Text,
  Alert,
} from 'react-native';
import {Surface} from 'react-native-paper';

import {Menu, MenuItem} from 'react-native-material-menu';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import {Fonts} from '../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {useTranslation} from 'react-i18next';

const DappHeader = props => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const style = styles(theme);

  const {
    webview,
    onShare,
    hideMenu,
    renderImage,
    ImageLabel,
    showMenu,
    openModel,
    dappStatusFromRedux,
    backFunc,
    setConnectWalletUrl,
    visible,
    canGoBack,
    pressButton,
    disabled,
  } = props;

  const restrictBack = () => {
    pressButton(true);
    setTimeout(() => {
      pressButton(false);
    }, 1500);
    Alert.alert(t('dapps.header.exitAlertTitle'), t('dapps.header.exitAlertBody'), [
      {
        text: t('dapps.header.cancel'),
        onPress: () => {
          //callSubscribeFunc(hash);
          pressButton(false);
        },
      },
      {
        text: t('common.ok'),
        onPress: () => {
          backFunc();
        },
      },
    ]);
  };

  return (
    <Surface style={style.headerStyle}>
      <View style={{flex: 1, flexDirection: rowDirection}}>
        <View
          style={{
            flex: 0.8,
            alignSelf: 'center',
            alignItems: 'flex-end',
          }}>
          <View style={{flexDirection: rowDirection}}>
            <Pressable
              onPress={() => {
                if (canGoBack == true) {
                  webview.current.goBack();
                  setConnectWalletUrl(false);
                } else {
                  if (!disabled) {
                    restrictBack();
                  }
                }
              }}>
              <Icon
                type={AppIcons.EvilIcons}
                name={isRtl ? 'chevron-right' : 'chevron-left'}
                style={{
                  alignSelf: 'center',
                }}
                color={theme.text}
                size={30}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                if (!disabled) {
                  restrictBack();
                }
              }}>
              <Icon
                type={AppIcons.EvilIcons}
                name={'close'}
                style={{
                  alignSelf: 'center',
                }}
                color={theme.text}
                size={30}
              />
            </Pressable>
          </View>
        </View>
        <View
          style={{
            flex: 3,
            alignSelf: 'center',
            alignItems: 'center',
          }}>
          <Text
            style={{
              color: theme.text,
              fontFamily: Fonts.Bold,
              fontSize: 12,
              textAlign,
            }}>
            {dappStatusFromRedux?.item?.url != undefined
              ? dappStatusFromRedux.item.url
              : typeof dappStatusFromRedux?.item === 'string'
              ? dappStatusFromRedux.item
              : dappStatusFromRedux?.item?.title || ''}
          </Text>
        </View>
        <View style={{flex: 0.5}}>
          <View
            style={{
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Menu
              visible={visible}
              anchor={
                <Icon
                  type={AppIcons.Entypo}
                  name={'dots-three-vertical'}
                  color={theme.text}
                  onPress={showMenu}
                  size={25}
                />
              }
              onRequestClose={hideMenu}>
              <MenuItem
                onPress={() => openModel()}
                style={{
                  backgroundColor: theme.cardBackground,
                }}>
                <View
                  style={{
                    flexDirection: rowDirection,
                    alignItems: 'center',
                  }}>
                  {renderImage(ImageLabel)}
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 12,
                      marginHorizontal: 5,
                    }}>
                    {ImageLabel}
                  </Text>
                </View>
              </MenuItem>

              <MenuItem
                onPress={() => {
                  webview.current.reload();
                  hideMenu();
                }}
                style={{
                  backgroundColor: theme.cardBackground,
                }}>
                <View
                  style={{
                    flexDirection: rowDirection,
                    alignItems: 'center',
                  }}>
                  <Icon
                    type={AppIcons.AntDesign}
                    name={'reload1'}
                    style={{marginHorizontal: Platform.OS == 'ios' ? 8 : 0}}
                    color={theme.text}
                    size={25}
                  />
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 12,
                      marginHorizontal: 5,
                    }}>
                    {t('dapps.header.reload')}
                  </Text>
                </View>
              </MenuItem>
              <MenuItem
                onPress={() => onShare()}
                style={{
                  backgroundColor: theme.cardBackground,
                }}>
                <View
                  style={{
                    flexDirection: rowDirection,
                    alignItems: 'center',
                  }}>
                  <Icon
                    type={AppIcons.Entypo}
                    name={'share'}
                    style={{marginHorizontal: Platform.OS == 'ios' ? 8 : 0}}
                    color={theme.text}
                    size={25}
                  />
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 12,
                      marginHorizontal: 5,
                    }}>
                    {t('dapps.header.share')}
                  </Text>
                </View>
              </MenuItem>
            </Menu>
          </View>
        </View>
      </View>
    </Surface>
  );
};

export default memo(DappHeader);

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    headerStyle: {
      height: 55,
      backgroundColor: theme.background,
    },
    largeFont: {
      color: theme.text,
      fontFamily: Fonts.Bold,
      fontSize: 12,
      flex: 1,
      textAlign: 'center',
    },
    leftImgView: {
      flexDirection: 'row',
      marginHorizontal: 20,
      justifyContent: 'space-between',
    },
    rightImgView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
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
