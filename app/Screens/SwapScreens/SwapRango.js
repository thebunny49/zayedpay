import React, {useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Toast from 'react-native-simple-toast';
import Modal from 'react-native-modal';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import RBSheet from 'react-native-raw-bottom-sheet';
import {Searchbar} from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import AppButton from '../../Global/Components/AppButton';
import AppLoader from '../../Global/Components/AppLoader';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import isEmpty from '../../Global/Helper/isEmpty';
import {ethers} from '../../BlockChainActions/QuickCryptoEthers';
import {
  rangoGetQuote,
  rangoCreateSwap,
  rangoWaitForApproval,
} from '../../api/rangoActions';
import SwapSlippageModal from './SwapSlippageModal';
import {
  buildSwapDetailsFromRoute,
  getPriceImpactDisplay,
  transferSwapAdminFee,
} from './swapRangoHelpers';
import {
  buildRangoRequestedAsset,
  isRangoConfigured,
  isRangoSupportedForNetwork,
} from '../../config/Swap/rangoConfig';
import {buildRangoTokenList} from '../../config/Swap/buildRangoTokenList';
import {BNB_SWAP_NETWORK_KEYS} from '../../config/Swap/bnbSwapConfig';
import {
  walletRowMatchesBnbSwapNetwork,
  resolveBnbSwapWalletAddress,
} from '../../config/Swap/swapWalletNetworks';
import {getCustomNetworks} from '../../BlockChainActions/NetworkStore';
import {
  executeRangoEvmSwap,
  resolveChainIdForRangoExecute,
} from '../../BlockChainActions/RangoSwapExecute';
import {getRangoSwapTokenBalance} from '../../Global/Helper/rangoSwapBalance';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {Images} from '../../assets/Images/Images';
import {useDirection} from '../../localization/DirectionProvider';
import {toFixedDown} from '../../Global/Helper/HelperJSFunc';

const INPUT_BG = '#F3F5F9';
const PERCENT_OPTIONS = [0.25, 0.5, 0.75];

const emptyToken = {
  name: '',
  symbol: '',
  address: '',
  decimals: 18,
  logoURI: WalletConstants.defaultLogo,
};

const DetailRow = ({
  label,
  value,
  noteKey,
  onNote,
  styles,
  rowDirection,
}) => (
  <View style={styles.detailRow}>
    <View style={[styles.detailLabelWrap, {flexDirection: rowDirection}]}>
      <Text style={styles.detailLabel} numberOfLines={2}>
        {label}
      </Text>
      {noteKey ? (
        <Icon
          type={AppIcons.AntDesign}
          name="questioncircle"
          size={13}
          color={Colors.PRIMARY}
          style={styles.detailIcon}
          onPress={onNote}
        />
      ) : null}
    </View>
    <Text
      style={styles.detailValue}
      numberOfLines={1}
      ellipsizeMode="tail"
      adjustsFontSizeToFit
      minimumFontScale={0.8}>
      {value}
    </Text>
  </View>
);

const SwapRango = ({
  networkName,
  setLoader,
  loader,
  adminFeeData = {},
  isModalVisible3,
  setModalVisible3,
  percentDecimailRetrict,
  setPercentDecimailRetrict,
  footerBottomPadding = 0,
}) => {
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();
  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';
  const styles = createStyles(theme, isDark, textAlign, rowDirection);
  const inputBg = isDark ? theme.cardBackground || '#252F45' : INPUT_BG;

  const tokenLists = useSelector(state => state.tokenListsReducer.tokenLists);
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const sheetRef = useRef();
  const [pickerSide, setPickerSide] = useState('from');
  const [search, setSearch] = useState('');
  const [tokens, setTokens] = useState([]);
  const [filteredTokens, setFilteredTokens] = useState([]);
  const [walletArr, setWalletArr] = useState([]);
  const [walletAddress, setWalletAddress] = useState('');
  const [fromToken, setFromToken] = useState(emptyToken);
  const [toToken, setToToken] = useState(emptyToken);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [fromBal, setFromBal] = useState(0);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [swapLoading, setSwapLoading] = useState(false);
  const [requestId, setRequestId] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);
  const [quoteResultType, setQuoteResultType] = useState('');
  const [quoteError, setQuoteError] = useState('');
  const [slippageValue, setSlippageValue] = useState(0.5);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [noteModal, setNoteModal] = useState({visible: false, content: ''});

  const rangoReady =
    isRangoConfigured() && isRangoSupportedForNetwork(networkName);

  const swapDetails = useMemo(() => {
    if (!routeInfo) {
      return null;
    }
    return buildSwapDetailsFromRoute({
      route: routeInfo,
      quoteResultType,
      fromToken,
      toToken,
      fromAmount,
      adminFeeData,
    });
  }, [
    routeInfo,
    quoteResultType,
    fromToken,
    toToken,
    fromAmount,
    adminFeeData,
  ]);

  const priceImpactHigh =
    swapDetails?.priceimpact > 15 || quoteResultType === 'HIGH_IMPACT';

  const canSwap =
    rangoReady &&
    !swapLoading &&
    !quoteLoading &&
    !!fromAmount &&
    !priceImpactHigh &&
    parseFloat(fromAmount) <= fromBal;

  const loadWallet = useCallback(async () => {
    const slice = walletList[selectedWalletIndex] || [];
    const customNetworks = await getCustomNetworks();

    if (networkName === 'ETH') {
      const arr = slice.filter(
        item =>
          item?.currencySymbol === 'ETH' && item?.enabledStatus !== false,
      );
      const addr = resolveBnbSwapWalletAddress(arr, slice);
      setWalletArr(arr);
      setWalletAddress(addr);
      return {rows: arr, address: addr};
    }

    const arr = slice.filter(item =>
      walletRowMatchesBnbSwapNetwork(
        item,
        BNB_SWAP_NETWORK_KEYS.MAINNET,
        customNetworks,
      ),
    );
    const addr = resolveBnbSwapWalletAddress(arr, slice);
    setWalletArr(arr);
    setWalletAddress(addr);
    return {rows: arr, address: addr};
  }, [networkName, selectedWalletIndex, walletList]);

  const loadTokens = useCallback(async () => {
    if (!isRangoSupportedForNetwork(networkName)) {
      return;
    }
    const {rows, address} = await loadWallet();
    const list = await buildRangoTokenList({
      networkName,
      tokenLists,
      walletRows: rows,
      walletAddress: address,
    });
    setTokens(list);
    setFilteredTokens(list);
    if (list.length >= 2) {
      setFromToken(prev => (prev?.symbol ? prev : list[0]));
      setToToken(prev => (prev?.symbol ? prev : list[1]));
    }
  }, [loadWallet, networkName, tokenLists]);

  useFocusEffect(
    useCallback(() => {
      loadTokens();
    }, [loadTokens]),
  );

  useEffect(() => {
    if (!fromToken.symbol || !walletAddress) {
      return;
    }
    (async () => {
      const res = await getRangoSwapTokenBalance(
        networkName,
        fromToken,
        walletAddress,
      );
      setFromBal(res.balance || 0);
    })();
  }, [fromToken, walletAddress, networkName]);

  useEffect(() => {
    if (!rangoReady || !fromAmount || !fromToken.symbol || !toToken.symbol) {
      setToAmount('');
      setRouteInfo(null);
      setQuoteError('');
      return;
    }

    const timer = setTimeout(async () => {
      const from = buildRangoRequestedAsset(
        networkName,
        fromToken.symbol,
        fromToken.address,
      );
      const to = buildRangoRequestedAsset(
        networkName,
        toToken.symbol,
        toToken.address,
      );
      if (!from || !to) {
        return;
      }

      let atomic;
      try {
        atomic = ethers.parseUnits(fromAmount, fromToken.decimals).toString();
      } catch (e) {
        return;
      }

      setQuoteLoading(true);
      setQuoteError('');
      const quote = await rangoGetQuote({
        from,
        to,
        amountAtomic: atomic,
        slippage: slippageValue,
        requestId: requestId || undefined,
      });
      setQuoteLoading(false);

      if (!quote.status) {
        setToAmount('');
        setRouteInfo(null);
        setQuoteResultType('');
        setQuoteError(quote.msg || t('swapScreen.insufficientLiquidity'));
        if (quote.code === 403 || quote.code === 401) {
          Toast.show(quote.msg);
        }
        return;
      }

      const resultType = quote.data?.resultType;
      setQuoteResultType(resultType || '');
      if (
        quote.data?.error ||
        resultType === 'NO_ROUTE' ||
        !quote.data?.route
      ) {
        setToAmount('');
        setRouteInfo(null);
        setQuoteError(
          quote.data?.error || t('swapScreen.insufficientLiquidity'),
        );
        return;
      }

      const out = quote.data.route.outputAmount;
      if (out) {
        setToAmount(ethers.formatUnits(out, toToken.decimals).slice(0, 8));
      }
      if (quote.data?.requestId) {
        setRequestId(quote.data.requestId);
      }
      setRouteInfo(quote.data.route);
    }, 600);

    return () => clearTimeout(timer);
  }, [
    fromAmount,
    fromToken,
    toToken,
    networkName,
    slippageValue,
    rangoReady,
    requestId,
  ]);

  const setAmountPercent = fraction => {
    if (fromBal <= 0) {
      return;
    }
    setPercentDecimailRetrict?.(true);
    const val = fromBal * fraction;
    setFromAmount(
      fraction === 1
        ? toFixedDown(fromBal, 6)
        : toFixedDown(val, 6),
    );
  };

  const onSlippageApply = val => {
    setSlippageValue(val);
    setRequestId('');
    setRouteInfo(null);
    setToAmount('');
  };

  const openNote = content => {
    setNoteModal({visible: true, content});
  };

  const openPicker = side => {
    setPickerSide(side);
    setSearch('');
    setFilteredTokens(tokens);
    sheetRef.current?.open();
  };

  const onSelectToken = item => {
    if (pickerSide === 'from') {
      setFromToken(item);
    } else {
      setToToken(item);
    }
    sheetRef.current?.close();
  };

  const flipTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount('');
    setToAmount('');
    setRequestId('');
    setRouteInfo(null);
  };

  const openConfirmSwap = () => {
    if (!rangoReady) {
      Alert.alert(
        t('swapScreen.rangoNotConfiguredTitle'),
        t('swapScreen.rangoNotConfiguredBody'),
      );
      return;
    }
    const amountNum = parseFloat(fromAmount);
    if (!amountNum || amountNum <= 0) {
      return;
    }
    if (amountNum > fromBal) {
      Toast.show(t('swapScreen.insufficientBalance', {token: fromToken.symbol}));
      return;
    }
    if (priceImpactHigh) {
      Toast.show(t('swapScreen.priceImpactTooHigh'));
      return;
    }
    setConfirmVisible(true);
  };

  const proceedSwap = async () => {
    setConfirmVisible(false);

    const amountNum = parseFloat(fromAmount);
    if (!amountNum || amountNum <= 0) {
      return;
    }

    const from = buildRangoRequestedAsset(
      networkName,
      fromToken.symbol,
      fromToken.address,
    );
    const to = buildRangoRequestedAsset(
      networkName,
      toToken.symbol,
      toToken.address,
    );
    const atomic = ethers.parseUnits(fromAmount, fromToken.decimals).toString();

    setSwapLoading(true);
    setLoader?.(true);

    const swapRes = await rangoCreateSwap({
      from,
      to,
      amountAtomic: atomic,
      slippage: slippageValue,
      fromAddress: walletAddress,
      toAddress: walletAddress,
      requestId,
      disableEstimate: true,
    });

    if (
      !swapRes.status ||
      swapRes.data?.error ||
      swapRes.data?.resultType === 'NO_ROUTE' ||
      !swapRes.data?.tx
    ) {
      setSwapLoading(false);
      setLoader?.(false);
      Toast.show(
        swapRes.msg ||
          swapRes.data?.error ||
          t('swapScreen.insufficientLiquidity'),
      );
      return;
    }

    const privKey = walletArr[0]?.privKey;
    const chainId = resolveChainIdForRangoExecute(networkName);
    const tx = swapRes.data.tx;
    const swapRequestId = swapRes.data.requestId || requestId;

    if (tx.approveTo && tx.approveData) {
      const approve = await executeRangoEvmSwap({
        tx: {txTo: tx.approveTo, txData: tx.approveData, value: 0},
        privKey,
        chainId: tx.blockChain?.chainId || chainId,
      });
      if (!approve.status) {
        setSwapLoading(false);
        setLoader?.(false);
        Toast.show(approve.msg || 'Approve failed');
        return;
      }

      const approved = await rangoWaitForApproval(
        swapRequestId,
        approve.hash,
      );
      if (!approved.status) {
        setSwapLoading(false);
        setLoader?.(false);
        Toast.show(approved.msg || 'Approve not confirmed');
        return;
      }
    }

    const sent = await executeRangoEvmSwap({tx, privKey, chainId});
    setSwapLoading(false);
    setLoader?.(false);

    if (sent.status) {
      Toast.show(t('swapScreen.swapDoneSuccess'));
      const chainId = resolveChainIdForRangoExecute(networkName);
      await transferSwapAdminFee({
        adminFeeData,
        fromAmount,
        fromToken,
        walletRow: walletArr[0],
        walletAddress,
        chainId,
      });
      setFromAmount('');
      setToAmount('');
      setRequestId('');
      setRouteInfo(null);
      setQuoteResultType('');
      loadTokens();
    } else {
      Toast.show(sent.msg || 'Swap failed');
    }
  };

  const renderTokenSelector = (token, onPress) => {
    const symbol = token.symbol || t('swapScreen.selectToken');
    const showName =
      token.name &&
      String(token.name).trim().toUpperCase() !==
        String(token.symbol || '').trim().toUpperCase();

    return (
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.tokenSelector,
          {backgroundColor: isDark ? '#1A2235' : Colors.WHITE},
        ]}
        activeOpacity={0.85}>
        <Image
          source={{uri: token.logoURI || WalletConstants.defaultLogo}}
          style={styles.tokenLogo}
          defaultSource={Images.bscLogo}
        />
        <View style={styles.tokenMeta}>
          <Text
            style={styles.tokenSymbol}
            numberOfLines={1}
            ellipsizeMode="tail"
            adjustsFontSizeToFit
            minimumFontScale={0.75}>
            {symbol}
          </Text>
          {showName ? (
            <Text
              style={styles.tokenName}
              numberOfLines={1}
              ellipsizeMode="tail">
              {token.name}
            </Text>
          ) : null}
        </View>
        <Icon
          type={AppIcons.Feather}
          name="chevron-down"
          size={16}
          color={Colors.GREY}
          style={styles.tokenChevron}
        />
      </TouchableOpacity>
    );
  };

  if (!isRangoSupportedForNetwork(networkName)) {
    return null;
  }

  return (
    <View style={styles.root}>
      {!isRangoConfigured() && (
        <View style={styles.warnBox}>
          <Icon
            type={AppIcons.Feather}
            name="info"
            size={16}
            color={isDark ? '#93C5FD' : Colors.PRIMARY}
          />
          <Text style={styles.warnText}>{t('swapScreen.rangoApiKeyHint')}</Text>
        </View>
      )}

      <View style={styles.swapStack}>
        {/* Pay panel */}
        <View style={[styles.tokenPanel, {backgroundColor: inputBg}]}>
          <View style={styles.panelHeader}>
            <Text style={styles.sectionLabel}>{t('swapScreen.pay')}</Text>
            <View style={styles.balanceInline}>
              <Text
                style={styles.balanceText}
                numberOfLines={1}
                ellipsizeMode="tail">
                {toFixedDown(fromBal, 4)} {fromToken.symbol}
              </Text>
              <TouchableOpacity
                onPress={() => setAmountPercent(1)}
                style={styles.maxChip}
                activeOpacity={0.85}>
                <Text style={styles.maxChipText}>{t('swapScreen.max')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.amountRow}>
            {renderTokenSelector(fromToken, () => openPicker('from'))}
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor={Colors.GREY}
              keyboardType="decimal-pad"
              value={fromAmount}
              onChangeText={text => {
                setPercentDecimailRetrict?.(false);
                setFromAmount(text);
              }}
              maxLength={percentDecimailRetrict ? 8 : 18}
              selectionColor={Colors.PRIMARY}
            />
          </View>

          <View style={styles.percentRow}>
            {PERCENT_OPTIONS.map(p => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.percentChip,
                  {backgroundColor: isDark ? '#1A2235' : Colors.WHITE},
                ]}
                onPress={() => setAmountPercent(p)}
                activeOpacity={0.85}>
                <Text style={styles.percentText}>{p * 100}%</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Flip button */}
        <View style={styles.flipWrap}>
          <TouchableOpacity
            onPress={flipTokens}
            style={[
              styles.flipBtn,
              {backgroundColor: isDark ? '#1A2235' : Colors.WHITE},
            ]}
            activeOpacity={0.85}>
            <LinearGradient
              colors={[Colors.PRIMARY, Colors.BLUISHGREY]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={styles.flipGradient}>
              <Icon
                type={AppIcons.Feather}
                name="repeat"
                size={20}
                color={Colors.WHITE}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Receive panel */}
        <View style={[styles.tokenPanel, {backgroundColor: inputBg}]}>
          <Text style={styles.sectionLabel}>{t('swapScreen.receive')}</Text>
          <View style={styles.amountRow}>
            {renderTokenSelector(toToken, () => openPicker('to'))}
            {quoteLoading ? (
              <ActivityIndicator
                size="small"
                color={Colors.PRIMARY}
                style={styles.quoteLoader}
              />
            ) : (
              <Text style={styles.amountOutput}>{toAmount || '0'}</Text>
            )}
          </View>
        </View>
      </View>

      <View
        style={[
          styles.exchangeCard,
          {backgroundColor: isDark ? '#1A2235' : Colors.WHITE},
        ]}>
        <View style={[styles.exchangeHeader, {flexDirection: rowDirection}]}>
          <LinearGradient
            colors={[Colors.PRIMARY, Colors.BLUISHGREY]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.exchangeIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="activity"
              size={16}
              color={Colors.WHITE}
            />
          </LinearGradient>
          <Text style={styles.exchangeTitle}>{t('swapScreen.exchangeRate')}</Text>
        </View>
        <Text
          style={styles.exchangeValue}
          numberOfLines={2}
          ellipsizeMode="tail"
          adjustsFontSizeToFit
          minimumFontScale={0.85}>
          1 {fromToken.symbol || '—'} ={' '}
          {swapDetails?.priceper > 0
            ? swapDetails.priceper.toFixed(6)
            : '0.000000'}{' '}
          {toToken.symbol || '—'}
        </Text>
      </View>

      <View
        style={[
          styles.detailsCard,
          {backgroundColor: isDark ? '#1A2235' : Colors.WHITE},
        ]}>
        {swapDetails?.swapperTitle ? (
          <Text style={styles.routeHint}>
            {t('swapScreen.rangoRouteVia', {name: swapDetails.swapperTitle})}
          </Text>
        ) : null}

        <DetailRow
          label={t('swapScreen.minimumReceived')}
          value={
            swapDetails?.minimumReceived > 0
              ? swapDetails.minimumReceived.toFixed(4)
              : '0'
          }
          noteKey="notePriceRevert"
          onNote={() => openNote(t('swapScreen.notePriceRevert'))}
          styles={styles}
          rowDirection={rowDirection}
        />
        <DetailRow
          label={t('swapScreen.slippageTolerance')}
          value={`${slippageValue}%`}
          noteKey="noteSlippage"
          onNote={() => openNote(t('swapScreen.noteSlippage'))}
          styles={styles}
          rowDirection={rowDirection}
        />
        <DetailRow
          label={t('swapScreen.liquidityProviderFee')}
          value={
            swapDetails?.liquidityFee > 0
              ? swapDetails.liquidityFee.toFixed(4)
              : '0'
          }
          noteKey="noteLiquidityFee"
          onNote={() => openNote(t('swapScreen.noteLiquidityFee'))}
          styles={styles}
          rowDirection={rowDirection}
        />
        <DetailRow
          label={t('swapScreen.priceImpact')}
          value={String(getPriceImpactDisplay(swapDetails))}
          noteKey="notePriceImpact"
          onNote={() => openNote(t('swapScreen.notePriceImpact'))}
          styles={styles}
          rowDirection={rowDirection}
        />
        <DetailRow
          label={t('swapScreen.adminFee')}
          value={
            !isEmpty(adminFeeData?.feePer)
              ? `${adminFeeData.feePer}%`
              : '0%'
          }
          styles={styles}
          rowDirection={rowDirection}
        />
        <DetailRow
          label={t('swapScreen.adminFeeAmount')}
          value={parseFloat(swapDetails?.adminFeeAmount || 0).toFixed(8)}
          styles={styles}
          rowDirection={rowDirection}
        />
      </View>

      {quoteError ? (
        <View style={styles.warnCard}>
          <Text style={styles.warnCardText}>{quoteError}</Text>
        </View>
      ) : null}

      {priceImpactHigh && fromAmount ? (
        <View style={styles.warnCard}>
          <Text style={styles.warnCardText}>
            {t('swapScreen.priceImpactTooHigh')}
          </Text>
        </View>
      ) : null}

      {parseFloat(fromAmount) > fromBal && fromAmount ? (
        <View style={styles.warnCard}>
          <Text style={styles.warnCardText}>
            {t('swapScreen.insufficientBalanceAlt', {token: fromToken.symbol})}
          </Text>
        </View>
      ) : null}

      <View style={[styles.footerBlock, {paddingBottom: footerBottomPadding}]}>
        <AppButton
          disabled={!canSwap || !routeInfo || swapLoading}
          borderRadius={28}
          marginTop={16}
          marginBottom={12}
          alignSelf="center"
          elevation={canSwap && routeInfo ? 4 : 0}
          fontSize={16}
          width="100%"
          fontWeight="bold"
          value={t('swapScreen.confirmSwap')}
          loading={swapLoading}
          onPress={openConfirmSwap}
        />
        <Text style={styles.poweredBy}>{t('swapScreen.poweredByRango')}</Text>
      </View>

      {(swapLoading || quoteLoading || loader) && <AppLoader />}

      <RBSheet
        ref={sheetRef}
        height={520}
        openDuration={250}
        customStyles={{
          container: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: theme.background,
          },
        }}>
        <View style={styles.sheetContent}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>{t('swapScreen.searchTokens')}</Text>
          <Searchbar
            placeholder={t('swapScreen.searchTokens')}
            value={search}
            onChangeText={val => {
              setSearch(val);
              const q = val.toLowerCase();
              setFilteredTokens(
                tokens.filter(
                  tkn =>
                    tkn.symbol.toLowerCase().includes(q) ||
                    tkn.address.toLowerCase().includes(q),
                ),
              );
            }}
            style={styles.searchBar}
            inputStyle={{fontFamily: Fonts.Regular, fontSize: 14}}
            iconColor={Colors.GREY}
          />
          <FlatList
            data={filteredTokens}
            keyExtractor={(item, idx) => `${item.address}-${idx}`}
            style={styles.tokenList}
            showsVerticalScrollIndicator={false}
            renderItem={({item}) => (
              <TouchableOpacity
                onPress={() => onSelectToken(item)}
                style={styles.listRow}
                activeOpacity={0.85}>
                <Image
                  source={{uri: item.logoURI || WalletConstants.defaultLogo}}
                  style={styles.listLogo}
                />
                <View style={styles.listMeta}>
                  <Text style={styles.listSymbol}>{item.symbol}</Text>
                  <Text style={styles.listName} numberOfLines={1}>
                    {item.name}
                  </Text>
                </View>
                <Icon
                  type={AppIcons.Feather}
                  name="chevron-right"
                  size={18}
                  color={Colors.GREY}
                />
              </TouchableOpacity>
            )}
          />
        </View>
      </RBSheet>

      <SwapSlippageModal
        visible={isModalVisible3 === true}
        onClose={() => setModalVisible3?.(false)}
        slippageValue={slippageValue}
        onApply={onSlippageApply}
      />

      <Modal
        isVisible={confirmVisible}
        onBackdropPress={() => setConfirmVisible(false)}
        onRequestClose={() => setConfirmVisible(false)}>
        <View style={[styles.confirmBox, {backgroundColor: theme.background}]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.confirmTitle, {color: theme.text}]}>
              {t('swapScreen.confirmSwap')}
            </Text>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>
                {fromAmount} {fromToken.symbol}
              </Text>
              <Icon
                type={AppIcons.Feather}
                name="arrow-right"
                size={18}
                color={Colors.GREY}
              />
              <Text style={styles.confirmLabel}>
                {toAmount || '0'} {toToken.symbol}
              </Text>
            </View>
            {swapDetails?.priceper > 0 ? (
              <Text style={styles.confirmMeta}>
                {t('swapScreen.priceColon')}
                {swapDetails.priceper.toFixed(6)} {fromToken.symbol} /{' '}
                {toToken.symbol}
              </Text>
            ) : null}
            <Text style={styles.confirmMeta}>
              {t('swapScreen.minimumReceivedColon')}{' '}
              {swapDetails?.minimumReceived > 0
                ? swapDetails.minimumReceived.toFixed(4)
                : '0'}{' '}
              {toToken.symbol}
            </Text>
            <Text style={styles.confirmMeta}>
              {t('swapScreen.priceImpactColon')}{' '}
              {getPriceImpactDisplay(swapDetails)}
            </Text>
            <Text style={styles.confirmMeta}>
              {t('swapScreen.adminFeeAmount')}{' '}
              {parseFloat(swapDetails?.adminFeeAmount || 0).toFixed(8)}{' '}
              {fromToken.symbol}
            </Text>
            <Text style={[styles.confirmNote, {color: Colors.GREY}]}>
              {t('swapScreen.outputEstimated', {
                amount: swapDetails?.minimumReceived?.toFixed(4) || '0',
                symbol: toToken.symbol,
              })}
            </Text>
            <AppButton
              onPress={proceedSwap}
              width="100%"
              height={45}
              borderRadius={25}
              marginTop={16}
              alignSelf="center"
              fontSize={14}
              backgroundColor={theme.primary}
              fontColor={Colors.WHITE}
              fontWeight="bold"
              value={t('swapScreen.confirmSwap')}
              loading={swapLoading}
            />
          </ScrollView>
        </View>
      </Modal>

      <Modal
        isVisible={noteModal.visible}
        onBackdropPress={() => setNoteModal({visible: false, content: ''})}>
        <View style={[styles.noteBox, {backgroundColor: theme.background}]}>
          <Text style={[styles.noteText, {color: theme.text}]}>
            {noteModal.content}
          </Text>
          <AppButton
            onPress={() => setNoteModal({visible: false, content: ''})}
            width="80%"
            height={40}
            borderRadius={20}
            marginTop={12}
            alignSelf="center"
            value="OK"
            backgroundColor={theme.primary}
            fontColor={Colors.WHITE}
          />
        </View>
      </Modal>
    </View>
  );
};

function createStyles(theme, isDark, textAlign, rowDirection) {
  const border = isDark ? '#2D3748' : '#E6E9EF';
  const muted = isDark ? '#94A3B8' : Colors.GREY;

  return StyleSheet.create({
    root: {
      paddingHorizontal: 0,
      paddingTop: 4,
    },
    warnBox: {
      flexDirection: rowDirection,
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: isDark ? '#1E293B' : Colors.CARDCOLOR,
      borderRadius: 14,
      padding: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#D6E8FF',
    },
    warnText: {
      flex: 1,
      fontFamily: Fonts.Regular,
      fontSize: 12,
      lineHeight: 18,
      color: isDark ? '#CBD5E1' : Colors.PRIMARY,
      textAlign,
    },
    swapStack: {
      position: 'relative',
    },
    tokenPanel: {
      borderRadius: 16,
      padding: 14,
    },
    panelHeader: {
      flexDirection: rowDirection,
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    sectionLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      color: muted,
      textAlign,
    },
    balanceInline: {
      flex: 1,
      flexDirection: rowDirection,
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      minWidth: 0,
      marginLeft: rowDirection === 'row' ? 8 : 0,
      marginRight: rowDirection === 'row-reverse' ? 8 : 0,
    },
    balanceText: {
      flexShrink: 1,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      textAlign: 'right',
    },
    maxChip: {
      backgroundColor: isDark ? '#334155' : Colors.WHITE,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    maxChipText: {
      fontFamily: Fonts.Bold,
      fontSize: 11,
      color: Colors.PRIMARY,
    },
    amountRow: {
      flexDirection: rowDirection,
      alignItems: 'center',
      gap: 10,
      minWidth: 0,
    },
    tokenSelector: {
      flexDirection: rowDirection,
      alignItems: 'center',
      borderRadius: 14,
      paddingVertical: 8,
      paddingHorizontal: 8,
      flex: 1,
      flexShrink: 1,
      maxWidth: '46%',
      minWidth: 0,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: isDark ? 0.15 : 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    tokenLogo: {
      width: 30,
      height: 30,
      borderRadius: 15,
      flexShrink: 0,
    },
    tokenMeta: {
      flex: 1,
      minWidth: 0,
      marginHorizontal: 6,
    },
    tokenSymbol: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: theme.text,
    },
    tokenName: {
      fontFamily: Fonts.Regular,
      fontSize: 10,
      color: muted,
      marginTop: 1,
    },
    tokenChevron: {
      flexShrink: 0,
    },
    amountInput: {
      flex: 1,
      flexShrink: 0,
      textAlign: 'right',
      fontFamily: Fonts.Bold,
      fontSize: 26,
      color: theme.text,
      paddingVertical: 4,
      minWidth: 72,
      maxWidth: '54%',
    },
    amountOutput: {
      flex: 1,
      flexShrink: 0,
      textAlign: 'right',
      fontFamily: Fonts.Bold,
      fontSize: 26,
      color: theme.text,
      minWidth: 72,
      maxWidth: '54%',
    },
    quoteLoader: {
      flex: 1,
      alignSelf: 'flex-end',
      marginRight: 8,
    },
    percentRow: {
      flexDirection: rowDirection,
      marginTop: 14,
      gap: 8,
    },
    percentChip: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      alignItems: 'center',
    },
    percentText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: theme.text,
    },
    flipWrap: {
      alignItems: 'center',
      zIndex: 2,
      marginVertical: -18,
    },
    flipBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: isDark ? theme.background : Colors.WHITE,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 4,
    },
    flipGradient: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    exchangeCard: {
      marginTop: 12,
      borderRadius: 14,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: isDark ? '#2D3748' : '#E6E9EF',
    },
    exchangeHeader: {
      alignItems: 'center',
      marginBottom: 8,
    },
    exchangeIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: rowDirection === 'row' ? 8 : 0,
      marginLeft: rowDirection === 'row-reverse' ? 8 : 0,
    },
    exchangeTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: theme.text,
    },
    exchangeValue: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      lineHeight: 18,
      color: muted,
      textAlign: 'center',
    },
    detailsCard: {
      marginTop: 10,
      borderRadius: 14,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: isDark ? '#2D3748' : '#E6E9EF',
    },
    footerBlock: {
      marginTop: 8,
    },
    poweredBy: {
      marginTop: 6,
      marginBottom: 8,
      textAlign: 'center',
      fontFamily: Fonts.Regular,
      fontSize: 11,
      lineHeight: 16,
      color: muted,
    },
    routeHint: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: Colors.PRIMARY,
      marginBottom: 10,
      textAlign,
    },
    detailRow: {
      flexDirection: rowDirection,
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 6,
      gap: 8,
    },
    detailLabelWrap: {
      alignItems: 'center',
      flex: 1,
      flexShrink: 1,
      minWidth: 0,
      maxWidth: '56%',
    },
    detailLabel: {
      flexShrink: 1,
      fontFamily: Fonts.Regular,
      fontSize: 11,
      lineHeight: 15,
      color: muted,
    },
    detailIcon: {
      marginHorizontal: 3,
      flexShrink: 0,
    },
    detailValue: {
      flexShrink: 0,
      maxWidth: '44%',
      fontFamily: Fonts.semiBold,
      fontSize: 11,
      color: theme.text,
      textAlign: 'right',
    },
    warnCard: {
      marginTop: 10,
      padding: 12,
      borderRadius: 10,
      backgroundColor: isDark ? '#3D1F1F' : '#FDEAEC',
    },
    warnCardText: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.RED,
      textAlign: 'center',
    },
    confirmBox: {
      borderRadius: 14,
      padding: 20,
      maxHeight: '80%',
    },
    confirmTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 18,
      textAlign: 'center',
      marginBottom: 12,
    },
    confirmRow: {
      flexDirection: rowDirection,
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    confirmLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      color: theme.text,
    },
    confirmMeta: {
      fontFamily: Fonts.Regular,
      fontSize: 12,
      color: muted,
      marginTop: 6,
    },
    confirmNote: {
      fontFamily: Fonts.Regular,
      fontSize: 11,
      textAlign: 'center',
      marginTop: 12,
      lineHeight: 18,
    },
    noteBox: {
      borderRadius: 12,
      padding: 20,
    },
    noteText: {
      fontFamily: Fonts.Regular,
      fontSize: 14,
      lineHeight: 22,
    },
    sheetContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
      flex: 1,
    },
    sheetHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: border,
      alignSelf: 'center',
      marginBottom: 16,
    },
    sheetTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 17,
      color: theme.text,
      marginBottom: 12,
      textAlign,
    },
    searchBar: {
      backgroundColor: isDark ? '#252F45' : INPUT_BG,
      borderRadius: 14,
      elevation: 0,
    },
    tokenList: {
      marginTop: 8,
    },
    listRow: {
      flexDirection: rowDirection,
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: border,
    },
    listLogo: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    listMeta: {
      flex: 1,
      marginHorizontal: 12,
    },
    listSymbol: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
      color: theme.text,
    },
    listName: {
      fontFamily: Fonts.Regular,
      fontSize: 12,
      color: muted,
      marginTop: 2,
    },
  });
}

export default SwapRango;
