import React, {useCallback, useContext, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {addWalletName} from '../../../../Redux/Actions/walletNameEditAction';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppLoader from '../../../../Global/Components/AppLoader';
import AppTouchable from '../../../../Global/Components/AppTouchable';
import {
  addWallet,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {updateObjectProperty} from '../../../../Global/Helper/HelperJSFunc';
import {
  countVisibleWallets,
  isWalletHidden,
  isWalletLocked,
} from '../../../../Global/Helper/walletVisibilityHelpers';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {
  clearFiatPriceCache,
  fetchWalletBalances,
  getEnabledWalletTokens,
} from '../../../../Global/Helper/walletBalanceFetch';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';
import Toast from 'react-native-simple-toast';

const AVATAR_COLORS = [
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#06B6D4',
];

const getInitials = (name = '') => {
  const trimmed = String(name).trim();
  if (!trimmed) {
    return '?';
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
};

const WalletList = props => {
  const dispatch = useDispatch();
  const setSelectedWalletDetails = item => dispatch(addWalletName(item));
  const {t} = useTranslation();
  const {rowDirection, textAlign, writingDirection, isRtl} = useDirection();
  const insets = useSafeAreaInsets();

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';

  const [walletDetails, setWalletDetails] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setLoading] = useState(false);

  const screenBg = isDark ? theme.background : '#F5F7FA';
  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderColor = isDark ? '#1F2937' : '#E2E8F0';
  const subtitleColor = isDark ? theme.greenText : '#64748B';

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {
        setWalletDetails([]);
      };
    }, [selectedWalletIndex, walletList]),
  );

  const getWalletData = () => {
    const idx =
      typeof selectedWalletIndex === 'number' && selectedWalletIndex >= 0
        ? selectedWalletIndex
        : 0;
    setSelectedIndex(idx);
    setWalletDetails(walletList);
  };

  const saveSelectedWalletIndex = index => {
    dispatch(setWalletIndex(index));
  };

  const nav = async index => {
    if (index === selectedIndex) {
      return;
    }
    if (isWalletLocked(walletList[index])) {
      Toast.show(t('walletList.lockedSwitchBlocked'));
      return;
    }
    saveSelectedWalletIndex(index);
    clearFiatPriceCache();
    const filteredDisabledData = getEnabledWalletTokens(walletDetails, index);
    try {
      setLoading(true);
      const res = await fetchWalletBalances(
        filteredDisabledData,
        defaultCurrencyRedux?.symbol,
        {forcePriceRefresh: true},
      );
      dispatch(selectedCurrencyList(res));
      setLoading(false);
      props.navigation.navigate('WalletHome');
    } catch (e) {
      setLoading(false);
      props.navigation.navigate('WalletHome');
      console.log('e on WalletHome', e);
    }
  };

  const openWalletDetails = useCallback(
    (index, walletMeta) => {
      setSelectedWalletDetails({
        selectedIndexForEditName: index,
        item: walletMeta,
      });
      props.navigation.navigate('ShowWalletDetails');
    },
    [props.navigation, setSelectedWalletDetails],
  );

  const unhideWallet = index => {
    const newArray = updateObjectProperty(
      walletList,
      index,
      0,
      'isHidden',
      false,
    );
    dispatch(addWallet(newArray));
  };

  const visibleWalletCount = countVisibleWallets(walletDetails);
  const hiddenWalletEntries = walletDetails
    .map((item, index) => ({item, index}))
    .filter(({item}) => isWalletHidden(item));

  const shortAddress = (addr = '') =>
    addr?.length > 20 ? `${addr.slice(0, 8)}...${addr.slice(-6)}` : addr;

  const renderWalletRow = (item, index, {hidden = false} = {}) => {
    const walletMeta = item?.[0] || {};
    const isMultiCoin = walletMeta.walletType != 'SingleCoin';
    const isSelected = !hidden && selectedIndex === index;
    const isLast = false;
    const displayName =
      walletMeta.walletName?.trim() ||
      `${t('walletHome.header.accountPrefix')} ${index + 1}`;
    const subtitle = isMultiCoin
      ? t('walletHome.header.multiCoin')
      : shortAddress(walletMeta.walletaddress);
    const locked = isWalletLocked(item);

    return (
      <View
        key={`account-${index}`}
        style={[
          styles.row,
          {flexDirection: rowDirection, backgroundColor: cardBg},
          !isLast && styles.rowDivider,
          isSelected && styles.rowSelected,
        ]}>
        <AppTouchable
          onPress={() => (hidden ? unhideWallet(index) : nav(index))}
          activeOpacity={0.7}
          style={[styles.rowMain, {flexDirection: rowDirection}]}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: hidden
                  ? '#94A3B8'
                  : AVATAR_COLORS[index % AVATAR_COLORS.length],
              },
            ]}>
            <Text style={styles.avatarText}>{getInitials(displayName)}</Text>
          </View>

          <View style={styles.textBlock}>
            <Text
              style={[styles.accountName, {color: theme.text, textAlign}]}
              numberOfLines={1}>
              {displayName}
            </Text>
            <Text
              style={[
                styles.accountSubText,
                {color: subtitleColor, textAlign, writingDirection},
              ]}
              numberOfLines={1}>
              {subtitle}
            </Text>
          </View>

          {hidden ? (
            <View style={styles.hiddenBadge}>
              <Text style={styles.hiddenBadgeText}>
                {t('walletList.unhideWallet')}
              </Text>
            </View>
          ) : isSelected ? (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>
                {t('walletList.activeLabel')}
              </Text>
            </View>
          ) : locked ? (
            <View style={styles.lockedBadge}>
              <Icon
                type={AppIcons.Feather}
                name="lock"
                size={12}
                color="#64748B"
              />
              <Text style={styles.lockedBadgeText}>
                {t('walletList.lockedLabel')}
              </Text>
            </View>
          ) : null}
        </AppTouchable>

        {!hidden ? (
          <TouchableOpacity
            onPress={() => openWalletDetails(index, walletMeta)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            activeOpacity={0.7}
            style={styles.detailsBtn}>
            <Icon
              type={AppIcons.Feather}
              name={isRtl ? 'chevron-left' : 'chevron-right'}
              size={20}
              color={subtitleColor}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <AppMainHeader
        name={t('walletList.title')}
        leftImage={'backMain'}
        rightImage={'add'}
      />
      <AppLoader loading={isLoading} msg={t('walletList.switchingWallet')} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: insets.bottom + 24}}>
        {visibleWalletCount > 0 ? (
          <Text
            style={[
              styles.meta,
              {color: subtitleColor, textAlign, writingDirection},
            ]}>
            {t('walletList.accountCount', {count: visibleWalletCount})}
          </Text>
        ) : null}

        {visibleWalletCount === 0 ? (
          <View
            style={[styles.emptyCard, {backgroundColor: cardBg, borderColor}]}>
            <Text
              style={[
                styles.emptyText,
                {color: subtitleColor, textAlign, writingDirection},
              ]}>
              {t('walletHome.header.noWalletsFound')}
            </Text>
          </View>
        ) : (
          <View
            style={[styles.listCard, {backgroundColor: cardBg, borderColor}]}>
            {walletDetails.map((item, index) =>
              isWalletHidden(item)
                ? null
                : renderWalletRow(item, index),
            )}
          </View>
        )}

        {hiddenWalletEntries.length > 0 ? (
          <>
            <Text
              style={[
                styles.meta,
                styles.hiddenSectionLabel,
                {color: subtitleColor, textAlign, writingDirection},
              ]}>
              {t('walletList.hiddenWalletsSection')}
            </Text>
            <View
              style={[styles.listCard, {backgroundColor: cardBg, borderColor}]}>
              {hiddenWalletEntries.map(({item, index}) =>
                renderWalletRow(item, index, {hidden: true}),
              )}
            </View>
            <Text
              style={[
                styles.hint,
                {color: subtitleColor, textAlign, writingDirection},
              ]}>
              {t('walletList.hiddenWalletsHint')}
            </Text>
          </>
        ) : null}

        {visibleWalletCount > 0 ? (
          <Text
            style={[
              styles.hint,
              {color: subtitleColor, textAlign, writingDirection},
            ]}>
            {t('walletList.hint')}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
};

export default WalletList;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  meta: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    fontFamily: Fonts.Medium,
    fontSize: 12,
  },
  listCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    paddingStart: 14,
    paddingEnd: 8,
    paddingVertical: 4,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowSelected: {
    backgroundColor: '#F0F7FF',
  },
  rowMain: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    minWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 12,
    flexShrink: 0,
  },
  avatarText: {
    fontFamily: Fonts.Bold,
    fontSize: 15,
    color: '#FFFFFF',
    writingDirection: 'ltr',
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  accountName: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    lineHeight: 20,
    includeFontPadding: false,
  },
  accountSubText: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
    writingDirection: 'ltr',
  },
  activeBadge: {
    marginStart: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#DBEAFE',
    flexShrink: 0,
  },
  activeBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.PRIMARY,
    includeFontPadding: false,
  },
  hiddenBadge: {
    marginStart: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    flexShrink: 0,
  },
  hiddenBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: '#475569',
    includeFontPadding: false,
  },
  lockedBadge: {
    marginStart: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  lockedBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: '#64748B',
    includeFontPadding: false,
  },
  hiddenSectionLabel: {
    marginTop: 20,
  },
  detailsBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
  },
  hint: {
    marginHorizontal: 16,
    marginTop: 12,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 17,
  },
});
