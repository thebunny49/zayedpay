import React, {memo, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {CurrencyImages} from '../../../assets/Images/CurrencyImages';
import isEmpty from '../../../Global/Helper/isEmpty';
import {useDispatch, useSelector} from 'react-redux';
import {
  addCurrencyDetails,
  addWallet,
} from '../../../Redux/Actions/walletDetailsAction';
import {updateObjectProperty} from '../../../Global/Helper/HelperJSFunc';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import NumberSkeleton, {
  NumberSkeletonGroup,
} from '../../../Global/Components/NumberSkeleton';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {
  parseTokenFiatPrice,
  parseTokenChangePercent,
  formatToken24hChange,
} from '../../../Global/Helper/walletBalanceFetch';
import {isTestnetToken} from '../../../config/Wallet/networkResolver';

/** LTR row box — child order is explicit and stable. */
const ROW_LTR = {flexDirection: 'row'};

const getNetworkCapsuleLabel = item => {
  const tokenType = String(item?.tokenType || '').trim().toUpperCase();
  if (
    tokenType === 'ERC20' ||
    tokenType === 'BEP20' ||
    tokenType === 'TRC20'
  ) {
    return tokenType;
  }
  return '';
};

const HomeCurrencyList = props => {
  const {t} = useTranslation();
  const {
    textAlign,
    writingDirection,
    valueTextAlign,
    numericWritingDirection,
  } = useDirection();
  const {
    filterdData,
    onScroll,
    refreshing,
    onRefresh,
    defaultCurrency,
    navigation,
    theme,
    loader,
    scrollEnabled = false,
  } = props;

  const dispatch = useDispatch();
  const setWalletDetailsinRedux = item => dispatch(addCurrencyDetails(item));
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndexRedux = useSelector(
    state => state.walletIndexReducer.index,
  );

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const deleteItem = (tokenItem, index) => {
    walletList[selectedWalletIndexRedux]?.map((item, index) => {
      if (
        item?.currencySymbol == tokenItem?.currencySymbol &&
        item?.contractAddress == tokenItem?.contractAddress
      ) {
        let newArray = updateObjectProperty(
          walletList,
          selectedWalletIndexRedux,
          index,
          'enabledStatus',
          false,
        );
        dispatch(addWallet(newArray));
        global.homeListLoader = true;
      }
    });
  };

  const renderItem = ({item}) => {
    const unitPrice = parseTokenFiatPrice(item?.fiatVal);
    const holdingFiat = item.balance * unitPrice;
    const fiatAmount =
      !isEmpty(holdingFiat) && !isNaN(holdingFiat)
        ? holdingFiat.toFixed(2)
        : '0.00';

    const tokenBalance = !isEmpty(item?.balance)
      ? item.currencySymbol == 'BTC' || item.currencySymbol == 'ETH'
        ? item.balance?.toFixed(4)
        : item.balance?.toFixed(2)
      : '0.00';

    const changeValue = parseTokenChangePercent(item?.change);
    const changeText = formatToken24hChange(changeValue);
    const changeColor =
      changeValue == null || Math.abs(changeValue) < 0.005
        ? Colors.GREY
        : changeValue > 0
        ? Colors.GREEN
        : Colors.RED;

    const iconCol = (
      <View style={styles.assetIconWrap}>
        {CurrencyImages(
          item?.imgUrl || '',
          item?.tokenType,
          item?.currencySymbol,
          item?.capId,
        )}
      </View>
    );

    const showTestnetBadge = isTestnetToken(item);
    const networkCapsule = getNetworkCapsuleLabel(item);

    const infoCol = (
      <View style={styles.assetInfo}>
        <View style={[styles.assetTitleRow, ROW_LTR]}>
          <Text
            style={[styles.assetName, {color: theme.text, textAlign}]}
            numberOfLines={1}>
            {item.currencyName || item.currencySymbol}
          </Text>
          {networkCapsule ? (
            <View style={styles.networkBadge}>
              <Text style={styles.networkBadgeText}>{networkCapsule}</Text>
            </View>
          ) : null}
          {showTestnetBadge ? (
            <View style={styles.testnetBadge}>
              <Text style={styles.testnetBadgeText}>{t('walletHome.testnetBadge')}</Text>
            </View>
          ) : null}
        </View>
        {loader ? (
          <NumberSkeleton size="small" width={88} style={styles.assetSubSkeleton} />
        ) : (
          <Text
            style={[styles.assetSub, {textAlign, writingDirection: 'ltr'}]}
            numberOfLines={1}>
            {tokenBalance} {item.currencySymbol}
            {showTestnetBadge ? ` · ${t('walletHome.testnetFiatHint')}` : ''}
          </Text>
        )}
      </View>
    );

    const amountCol = (
      <View style={styles.assetRight}>
        {loader ? (
          <NumberSkeletonGroup>
            <NumberSkeleton size="medium" width={78} />
            <NumberSkeleton
              size="small"
              width={48}
              style={styles.assetChangeSkeleton}
            />
          </NumberSkeletonGroup>
        ) : (
          <>
            <Text
              style={[
                styles.assetAmount,
                {
                  color: theme.text,
                  textAlign: valueTextAlign,
                  writingDirection: numericWritingDirection,
                },
              ]}
              numberOfLines={1}>
              {showTestnetBadge ? '—' : `${defaultCurrency}${fiatAmount}`}
            </Text>
            <Text
              style={[
                styles.assetChange,
                {
                  textAlign: valueTextAlign,
                  writingDirection: numericWritingDirection,
                  color: changeColor,
                },
              ]}
              numberOfLines={1}>
              {changeText}
            </Text>
          </>
        )}
      </View>
    );

    return (
      <AppTouchable
        onPress={() => {
          setWalletDetailsinRedux(item);
          navigation.navigate('WalletHistory');
        }}
        style={{borderRadius: 14, overflow: 'hidden'}}>
        <View style={[styles.assetCard, ROW_LTR]}>
          {iconCol}
          {infoCol}
          {amountCol}
        </View>
      </AppTouchable>
    );
  };

  const renderFooter = () => {
    return (
      <View>
        <View style={{alignSelf: 'center'}}>
          {global.homeListLoader == true ? (
            <ActivityIndicator size={25} color={Colors.PRIMARY} />
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('AddCustomToken');
          }}
          style={{
            alignSelf: 'center',
            marginHorizontal: 20,
            marginTop: 10,
          }}>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              color: theme.text,
              fontSize: 12,
              textAlign,
              writingDirection,
            }}>
            {t('walletHome.importCustomToken')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <FlatList
      data={!isEmpty(filterdData) ? filterdData : ''}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListFooterComponent={renderFooter}
      scrollEnabled={scrollEnabled}
      nestedScrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      initialNumToRender={10}
      maxToRenderPerBatch={5}
      updateCellsBatchingPeriod={30}
      removeClippedSubviews={scrollEnabled}
      scrollEventThrottle={5}
      onScroll={scrollEnabled ? onScroll : undefined}
      refreshControl={
        scrollEnabled ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressBackgroundColor={theme.primary}
            colors={[Colors.WHITE]}
          />
        ) : undefined
      }
    />
  );
};

export default memo(HomeCurrencyList);

const styles = StyleSheet.create({
  assetCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 14,
    marginHorizontal: 10,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  assetIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  assetInfo: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 10,
    justifyContent: 'center',
  },
  assetTitleRow: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6},
  assetName: {fontFamily: Fonts.Bold, fontSize: 16, flexShrink: 1},
  testnetBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  testnetBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 10,
    color: '#92400E',
  },
  networkBadge: {
    marginStart: 4,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: Colors.PRIMARY,
  },
  networkBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 10,
    color: Colors.WHITE,
  },
  assetSub: {marginTop: 2, fontFamily: Fonts.Medium, color: '#6B7280', fontSize: 13},
  assetSubSkeleton: {marginTop: 4},
  assetRight: {
    flexShrink: 0,
    minWidth: 76,
    maxWidth: 120,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  assetAmount: {fontFamily: Fonts.Bold, fontSize: 16},
  assetChange: {marginTop: 2, fontFamily: Fonts.semiBold, fontSize: 13},
  assetChangeSkeleton: {marginTop: 6},
});
