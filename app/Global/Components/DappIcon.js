'use strict';

import React, {useEffect, useMemo, useState} from 'react';
import {View, Image, StyleSheet} from 'react-native';
import {SvgUri} from 'react-native-svg';
import Icon, {AppIcons} from './AppIcons';
import {Colors} from '../Theme/Colors';
import {WalletConstants} from '../../config/Wallet/WalletConstants';

const INVALID_IMAGE_VALUES = new Set(['null', 'undefined', 'none', 'n/a', '-']);

const hasDappImageValue = appimage => {
  if (appimage === undefined || appimage === null) {
    return false;
  }
  const trimmed = String(appimage).trim();
  if (!trimmed) {
    return false;
  }
  return !INVALID_IMAGE_VALUES.has(trimmed.toLowerCase());
};

const buildDappImageUrl = appimage => {
  const trimmed = String(appimage).trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const baseUrl = WalletConstants?.apiURl || '';
  return `${baseUrl}/images/${trimmed}`;
};

const DappIconPlaceholder = ({size, iconSize, radius, style}) => (
  <View
    style={[
      styles.placeholder,
      {width: size, height: size, borderRadius: radius},
      style,
    ]}>
    <Icon
      type={AppIcons.MaterialCommunityIcons}
      name="web"
      size={iconSize}
      color={Colors.PRIMARY}
    />
  </View>
);

const DappIcon = ({
  appimage,
  size = 40,
  iconSize = 20,
  borderRadius,
  style,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const radius = borderRadius ?? size / 2;
  const hasImage = hasDappImageValue(appimage);
  const imageUrl = useMemo(
    () => (hasImage ? buildDappImageUrl(appimage) : ''),
    [appimage, hasImage],
  );

  useEffect(() => {
    setImageFailed(false);
  }, [appimage, imageUrl]);

  if (!hasImage || imageFailed) {
    return (
      <DappIconPlaceholder
        size={size}
        iconSize={iconSize}
        radius={radius}
        style={style}
      />
    );
  }

  const imageName = String(appimage).trim().toLowerCase();

  if (imageName.includes('.svg')) {
    return (
      <SvgUri
        width={Math.round(size * 0.55)}
        height={Math.round(size * 0.55)}
        uri={imageUrl}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <Image
      resizeMode="cover"
      style={[{width: size, height: size, borderRadius: radius}, style]}
      source={{uri: imageUrl}}
      onError={() => setImageFailed(true)}
    />
  );
};

const styles = StyleSheet.create({
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8EDF3',
    borderWidth: 1,
    borderColor: '#DCE3EC',
  },
});

export default DappIcon;
