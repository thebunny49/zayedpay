import {Image} from 'react-native';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {Colors} from '../../Global/Theme/Colors';
import {Images} from './Images';

export const setHeaderImage = (imageName, theme) => {
  if (imageName == 'close') {
    return (
      <Icon
        type={AppIcons.AntDesign}
        name={'close'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'back') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'Staticback') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={Colors.BLACK}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'backMain') {
    return (
      <Image
        source={Images?.Back}
        style={{
          height: 12,
          width: 12,
          resizeMode: 'contain',
          tintColor: theme?.text || Colors.BLACK,
        }}
      />
    );
  } else if (imageName == 'Transferback') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'AddTokens') {
    return (
      <Icon
        type={AppIcons.Ionicons}
        name={'add-circle'}
        size={25}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'settings') {
    return (
      <Icon
        type={AppIcons.Ionicons}
        name={'settings-sharp'}
        size={25}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'privacyInfoBack') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'CreateBack') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (
    imageName == 'importWalletBackAfterCreate' ||
    imageName == 'importWalletBackInitial'
  ) {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'walletDetails') {
    return (
      <Icon
        type={AppIcons.EvilIcons}
        name={'chevron-left'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'add') {
    return (
      <Icon
        type={AppIcons.AntDesign}
        name={'plus'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'scan') {
    return (
      <Icon
        type={AppIcons.AntDesign}
        name={'scan1'}
        size={23}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'wallet') {
    return (
      <Icon
        type={AppIcons.Entypo}
        name={'wallet'}
        size={23}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'toggle') {
    return (
      <Icon
        type={AppIcons.Entypo}
        name={'sound-mix'}
        size={23}
        color={theme.text}
        style={{
          alignSelf: 'center',
          transform: [{rotate: '90deg'}],
        }}
      />
    );
  } else if (imageName == 'infocirlce') {
    return (
      <Icon
        type={AppIcons.AntDesign}
        name={'infocirlce'}
        size={25}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  } else if (imageName == 'exitApp') {
    return (
      <Icon
        type={AppIcons.AntDesign}
        name={'close'}
        size={30}
        color={theme.text}
        style={{
          alignSelf: 'center',
        }}
      />
    );
  }
};
