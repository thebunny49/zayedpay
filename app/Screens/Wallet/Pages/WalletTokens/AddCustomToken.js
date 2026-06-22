import React, {useContext, useState, useRef, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import Icon from 'react-native-vector-icons/AntDesign';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import RBSheet from 'react-native-raw-bottom-sheet';
import Search from '../../../../Global/Components/Search';
import Clipboard from '@react-native-clipboard/clipboard';
import {useDispatch, useSelector} from 'react-redux';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppButton from '../../../../Global/Components/AppButton';
import AppInput from '../../../../Global/Components/AppInput';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import {
  fetchBalanceAndOtherDetails,
  getTokenInfo,
  getTokenList,
  isValidAddress,
} from '../../../../BlockChainActions/Wallet';
import Toast from 'react-native-simple-toast';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
import uuid from 'react-native-uuid';
import {updateInnerArray} from '../../../../Global/Helper/HelperJSFunc';
import {getMarkCapId} from '../../../../FiatActions/CoinmarketCap';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {saveCustomNetwork} from '../../../../BlockChainActions/NetworkStore';
import {buildCustomNetworkEvmType} from '../../../../config/Wallet/networkResolver';
import {getCapIdForSymbol} from '../../../../config/Wallet/CoinMarketCapIds';
import {useTranslation} from 'react-i18next';

const H_PADDING = 20;

/** Network row icon — use chain symbol, not token capId from contract lookup. */
const getNetworkIconSymbol = (selectedNet, evmType, tokenType) => {
  if (selectedNet?.currencySymbol) {
    return selectedNet.currencySymbol;
  }
  if (evmType === 'BNB') {
    return 'BNB';
  }
  if (evmType === 'ETH') {
    return 'ETH';
  }
  if (tokenType === 'TRC20') {
    return 'TRX';
  }
  return '';
};

const shortenAddress = addr => {
  const s = String(addr || '').trim();
  if (s.length <= 14) {
    return s;
  }
  return `${s.slice(0, 8)}...${s.slice(-6)}`;
};

const normalizeContractByTokenType = (address, tokenType) => {
  const raw = String(address || '').trim();
  if (!raw) {
    return '';
  }
  // TRON base58 contracts are case-sensitive; never lowercase them.
  if (tokenType === 'TRC20') {
    return raw;
  }
  return raw.toLowerCase();
};

/** Labeled field with optional status badge and right action. */
const LabeledField = ({
  label,
  hint,
  badge,
  badgeTone = 'neutral',
  rightAction,
  children,
  theme,
  styles,
}) => (
  <View style={styles.fieldBlock}>
    <View style={styles.fieldLabelRow}>
      <Text style={[styles.fieldLabel, {color: theme.text}]}>{label}</Text>
      {badge ? (
        <View
          style={[
            styles.fieldBadge,
            badgeTone === 'success' && styles.fieldBadgeSuccess,
            badgeTone === 'warning' && styles.fieldBadgeWarning,
            badgeTone === 'loading' && styles.fieldBadgeLoading,
          ]}>
          {badgeTone === 'loading' ? (
            <ActivityIndicator size="small" color={Colors.PRIMARY} />
          ) : null}
          <Text
            style={[
              styles.fieldBadgeText,
              badgeTone === 'success' && styles.fieldBadgeTextSuccess,
              badgeTone === 'warning' && styles.fieldBadgeTextWarning,
            ]}>
            {badge}
          </Text>
        </View>
      ) : null}
      {rightAction || null}
    </View>
    {hint ? (
      <Text style={styles.fieldHint}>{hint}</Text>
    ) : null}
    {children}
  </View>
);

const AddCustomToken = props => {
  const {t} = useTranslation();
  const theme = useContext(themeContext);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isDark = theme.theme === 'dark';

  const inputFieldBackground = isDark
    ? Colors.INPUT_SURFACE_DARK
    : Colors.INPUT_SURFACE_LIGHT;
  const inputFieldBorder = isDark
    ? Colors.INPUT_BORDER_DARK
    : Colors.INPUT_BORDER_LIGHT;
  const inputPlaceholderColor = isDark ? '#7F8A9E' : Colors.TextGrey;
  const premiumInputStyle = {
    paddingLeft: 16,
    paddingRight: 16,
    borderWidth: 1,
    marginVertical: 0,
  };

  const refRBSheet = useRef();
  const dispatch = useDispatch();

  const [contractAddress, setContractAddress] = useState('');
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [decimals, setDecimals] = useState('');
  const [isFetchingToken, setIsFetchingToken] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isSavingNetwork, setIsSavingNetwork] = useState(false);
  const [tokenFetchStatus, setTokenFetchStatus] = useState('idle');
  const [walletType, setWalletType] = useState('');
  const [tokenType, setTokenType] = useState('');
  const [evmType, setEvmType] = useState('');
  const [netWorkName, setNetWorkName] = useState('');
  const [capId, setCapId] = useState('');
  const [allowManualTokenInput, setAllowManualTokenInput] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [customNetworkName, setCustomNetworkName] = useState('');
  const [customNetworkSymbol, setCustomNetworkSymbol] = useState('');
  const [customNetworkRpc, setCustomNetworkRpc] = useState('');
  const [customNetworkExplorer, setCustomNetworkExplorer] = useState('');
  const [customNetworkChainId, setCustomNetworkChainId] = useState('');
  const [customNetworkCurApi, setCustomNetworkCurApi] = useState('');
  const [customNetworkTokenApi, setCustomNetworkTokenApi] = useState('');
  const [customNetworkType, setCustomNetworkType] = useState('ERC20');

  const tokenTypeRef = useRef(tokenType);
  const netWorkNameRef = useRef(netWorkName);
  const evmTypeRef = useRef(evmType);
  const selectedNetworkRef = useRef(null);
  const fetchDebounceRef = useRef(null);
  tokenTypeRef.current = tokenType;
  netWorkNameRef.current = netWorkName;
  evmTypeRef.current = evmType;

  const walletList = useSelector(state => state.walletReducer.walletList);
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const currencyListFromRedux = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState({data: [], loading: false});
  const {data} = state;

  const filterdData = searchQuery
    ? data.filter(item => {
        const itemData = item.currencyName.toUpperCase();
        const textData = searchQuery.toUpperCase();
        return itemData.indexOf(textData) > -1;
      })
    : data;

  const canSwitchNetwork =
    currencyListFromRedux[0]?.mnemonic != '' && walletType != 'SingleCoin';

  const isFormComplete =
    !isEmpty(contractAddress) &&
    !isEmpty(tokenName) &&
    !isEmpty(tokenSymbol) &&
    !isEmpty(decimals);

  const isBusy = isFetchingToken || isImporting || isSavingNetwork;

  useEffect(() => {
    network_list_func();
  }, []);

  useEffect(() => {
    return () => {
      if (fetchDebounceRef.current) {
        clearTimeout(fetchDebounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isEmpty(currencyListFromRedux) || !isEmpty(walletList)) {
      setSelectedNetwork();
    }
  }, [netWorkName, walletList, currencyListFromRedux]);

  const fetchCopiedText = async () => {
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
      fetchDebounceRef.current = null;
    }
    const text = (await Clipboard.getString()).trim();
    if (isEmpty(text)) {
      Toast.show(t('walletTokens.addCustomToken.clipboardEmpty'));
      return;
    }
    setContractAddress(text);
    setTokenName('');
    setTokenSymbol('');
    setDecimals('');
    setCapId('');
    setAllowManualTokenInput(false);
    setTokenFetchStatus('idle');
    reterivecustomtokenApi(text);
  };

  const inputChanged = e => {
    const raw = typeof e === 'string' ? e : '';
    setContractAddress(raw);
    setTokenFetchStatus('idle');
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
    }
    fetchDebounceRef.current = setTimeout(() => {
      fetchDebounceRef.current = null;
      const trimmed = raw.trim();
      if (!isEmpty(trimmed)) {
        reterivecustomtokenApi(trimmed);
      } else {
        clearTokenFields();
      }
    }, 1200);
  };

  const clearTokenFields = () => {
    setTokenName('');
    setTokenSymbol('');
    setDecimals('');
    setCapId('');
    setAllowManualTokenInput(false);
    setTokenFetchStatus('idle');
  };

  const clearState = () => {
    setContractAddress('');
    clearTokenFields();
    setSearchQuery('');
  };

  const reterivecustomtokenApi = async text => {
    const trimmed = (text || '').trim();
    if (isEmpty(trimmed)) {
      return;
    }
    const trxPrivKey = currencyListFromRedux?.filter(item => {
      return item.tokenType == 'TRC20';
    });
    setIsFetchingToken(true);
    setTokenFetchStatus('fetching');
    const selectedNet = selectedNetworkRef.current || {};
    const params = {
      contractAddress: trimmed,
      tokenType: tokenTypeRef.current,
      privKey: trxPrivKey[0]?.privKey,
      currencyName: netWorkNameRef.current,
      networkName: selectedNet.currencyName || netWorkNameRef.current,
      evmType: evmTypeRef.current,
      chainId: selectedNet.chainId,
    };
    const {status, tokenName: name, decimal, tokenSymbol: symbol, msg} =
      await getTokenInfo(params);
    const {tokenId} = await getMarkCapId(trimmed);
    const resolvedCapId = !isEmpty(tokenId)
      ? tokenId
      : getCapIdForSymbol(symbol || tokenSymbol);
    setIsFetchingToken(false);

    if (status) {
      setTokenName(name);
      setDecimals(decimal);
      setTokenSymbol(symbol);
      setCapId(resolvedCapId);
      setAllowManualTokenInput(false);
      setTokenFetchStatus('success');
    } else {
      setTokenName('');
      setTokenSymbol('');
      setDecimals('');
      setAllowManualTokenInput(true);
      setTokenFetchStatus('manual');
      Toast.show(
        msg || t('walletTokens.addCustomToken.autoFetchFailedManualEntry'),
      );
    }
  };

  const importCustomToken = async () => {
    if (isImporting || !isFormComplete) {
      return;
    }
    setIsImporting(true);
    try {
      const walletArr = walletList[selectedWalletIndex];
      const normalizedContractAddress = normalizeContractByTokenType(
        contractAddress,
        tokenType,
      );

      const filterParams = walletArr?.filter(item => {
        return item.tokenType == tokenType;
      });
      const walletAccountForNetwork = filterParams?.[0];

      const selectedNet = selectedNetworkRef.current || {};
      const isNativeOnNetwork = isEmpty(contractAddress);
      const networkLabel = netWorkName || selectedNet?.currencyName || '';
      const isTestnet =
        selectedNet?.isTestnet === true || selectedNet?.isCustomNetwork === true;
      const selectedChainId = selectedNet?.chainId;
      const resolvedEvmType = !isEmpty(evmType) ? evmType : '';

      if (!isNativeOnNetwork && tokenType === 'TRC20') {
        const isValidTronContract = await isValidAddress(
          normalizedContractAddress,
          tokenType,
        );
        if (!isValidTronContract) {
          Toast.show('Invalid TRON contract address (case-sensitive).');
          return;
        }
      }

      if (
        isEmpty(walletAccountForNetwork?.walletaddress) ||
        isEmpty(walletAccountForNetwork?.privKey)
      ) {
        Toast.show(t('walletTokens.addCustomToken.walletMissingNetworkAddress'));
        return;
      }

      const params = {
        _id: uuid.v4(),
        walletName: walletArr[0]?.walletName,
        walletType: walletArr[0]?.walletType,
        walletaddress: walletAccountForNetwork?.walletaddress,
        privKey: walletAccountForNetwork?.privKey,
        mnemonic: !isEmpty(walletArr[0]?.mnemonic) ? walletArr[0]?.mnemonic : '',
        path: !isEmpty(walletAccountForNetwork?.path)
          ? walletAccountForNetwork?.path
          : '',
        publicKey: !isEmpty(walletAccountForNetwork?.publicKey)
          ? walletAccountForNetwork?.publicKey
          : '',
        currencySymbol: tokenSymbol,
        currencyName: isNativeOnNetwork ? networkLabel : tokenName,
        networkName: networkLabel,
        networkCurrencyName: networkLabel,
        tokenType: tokenType,
        evmType: resolvedEvmType,
        chainId: selectedChainId,
        isTestnet,
        contractAddress: normalizedContractAddress,
        enabledStatus: true,
        isCustomToken: true,
        decimal: decimals,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: capId,
      };

      const findAlreadyExistContractAddress = walletArr.findIndex(obj => {
        const existingContract = normalizeContractByTokenType(
          obj?.contractAddress,
          obj?.tokenType,
        );
        const existingChainId = obj?.chainId;
        const existingEvmType = String(obj?.evmType || '');
        return (
          existingContract === normalizedContractAddress &&
          String(existingChainId || '') === String(selectedChainId || '') &&
          existingEvmType === resolvedEvmType
        );
      });

      if (walletArr[findAlreadyExistContractAddress] == undefined) {
        let nextTokenRow = params;

        try {
          const {res} = await fetchBalanceAndOtherDetails(
            [params],
            defaultCurrencyRedux?.symbol,
          );
          if (!isEmpty(res?.[0])) {
            nextTokenRow = res[0];
          }
        } catch (e) {
          console.log('importCustomToken balance fetch failed', e);
        }
        walletArr.push(nextTokenRow);

        const newArrayofArrays = updateInnerArray(
          walletList,
          selectedWalletIndex,
          walletArr,
        );

        dispatch(addWallet(newArrayofArrays));
        Toast.show(t('walletTokens.addCustomToken.tokenImportedSuccess'));
        props.navigation.navigate('WalletHome');
      } else if (
        walletArr[findAlreadyExistContractAddress].contractAddress ==
        normalizedContractAddress
      ) {
        Alert.alert(
          t('walletTokens.addCustomToken.alreadyAddedTitle'),
          t('walletTokens.addCustomToken.alreadyAddedMessage'),
          [{text: t('common.ok')}],
        );
      }
    } finally {
      setIsImporting(false);
    }
  };

  const network_list_func = async () => {
    const walletData = walletList[selectedWalletIndex];
    const {networkList} = await getTokenList();
    setWalletType(walletData[0].walletType);

    const matchingObjects = currencyListFromRedux?.filter(item1 =>
      networkList?.some(item2 => item1?.currencyName === item2?.currencyName),
    );

    setTokenType(
      !isEmpty(matchingObjects[0]?.tokenType)
        ? matchingObjects[0]?.tokenType
        : walletData[0]?.tokenType,
    );
    setNetWorkName(
      !isEmpty(matchingObjects[0]?.currencyName)
        ? matchingObjects[0]?.currencyName
        : walletData[0]?.currencyName,
    );
    setImgUrl(
      !isEmpty(matchingObjects[0]?.imgUrl)
        ? matchingObjects[0]?.imgUrl
        : walletData[0]?.imgUrl,
    );
    setEvmType(
      !isEmpty(matchingObjects[0]?.evmType)
        ? matchingObjects[0]?.evmType
        : walletData[0]?.evmType,
    );
    const matchedNetwork = networkList?.find(
      n => n?.currencyName === matchingObjects[0]?.currencyName,
    );
    selectedNetworkRef.current =
      matchedNetwork || matchingObjects[0] || walletData[0] || null;
  };

  const setSelectedNetwork = async () => {
    const {networkList} = await getTokenList();
    const walletData = walletList[selectedWalletIndex];

    if (
      !isEmpty(walletData[0]?.mnemonic) &&
      walletData[0]?.walletType != 'singlecoin'
    ) {
      setState({data: networkList, loading: false});
    } else {
      const filterArr = networkList?.filter(item => {
        return item?.tokenType == walletData[0]?.tokenType;
      });
      setState({data: filterArr, loading: false});
      const arr = [];
      networkList?.map(item => {
        if (netWorkName == item.currencyName) {
          arr.push(item);
        }
      });

      if (!isEmpty(arr[0])) {
        selectedNetworkRef.current = arr[0];
        setTokenType(arr[0]?.tokenType);
        setNetWorkName(arr[0]?.currencyName);
        setImgUrl(arr[0]?.imgUrl);
        setEvmType(arr[0]?.evmType);
      }
    }
  };

  const resetCustomNetworkForm = () => {
    setCustomNetworkName('');
    setCustomNetworkSymbol('');
    setCustomNetworkRpc('');
    setCustomNetworkExplorer('');
    setCustomNetworkChainId('');
    setCustomNetworkCurApi('');
    setCustomNetworkTokenApi('');
    setCustomNetworkType('ERC20');
  };

  const handleAddCustomNetwork = async () => {
    const name = customNetworkName?.trim();
    const symbol = customNetworkSymbol?.trim()?.toUpperCase();
    const rpcUrl = customNetworkRpc?.trim();
    const explorerURL = customNetworkExplorer?.trim();
    const chainId = parseInt(customNetworkChainId?.trim(), 10);
    const curApiUrl = customNetworkCurApi?.trim();
    const tokenApiUrl = customNetworkTokenApi?.trim();

    if (
      isEmpty(name) ||
      isEmpty(symbol) ||
      isEmpty(rpcUrl) ||
      !Number.isFinite(chainId) ||
      chainId <= 0
    ) {
      Toast.show(
        t('walletTokens.addCustomToken.fillNetworkRequiredFields'),
      );
      return;
    }

    setIsSavingNetwork(true);
    try {
      const customEvmType = buildCustomNetworkEvmType(chainId);
      const {status, msg, network} = await saveCustomNetwork({
        currencyName: name,
        currencySymbol: symbol,
        tokenType: customNetworkType,
        evmType: customEvmType,
        chainId,
        imgUrl: '',
        rpcUrl,
        explorerURL,
        curApiUrl,
        tokenApiUrl,
        isTestnet: true,
      });
      if (!status) {
        Toast.show(msg || t('walletTokens.addCustomToken.unableToAddNetwork'));
        return;
      }
      selectedNetworkRef.current = network;
      await setSelectedNetwork();
      setTokenType(customNetworkType);
      setNetWorkName(name);
      setImgUrl('');
      setEvmType(customEvmType);
      setShowNetworkModal(false);
      resetCustomNetworkForm();
      Toast.show(t('walletTokens.addCustomToken.networkAddedSuccess'));
    } finally {
      setIsSavingNetwork(false);
    }
  };

  const selectedNet = selectedNetworkRef.current || {};
  const networkIconSymbol = getNetworkIconSymbol(
    selectedNet,
    evmType,
    tokenType,
  );
  const networkCapId = getCapIdForSymbol(networkIconSymbol);

  const contractBadge = isFetchingToken
    ? {text: t('walletTokens.addCustomToken.badges.lookingUp'), tone: 'loading'}
    : tokenFetchStatus === 'success'
    ? {text: t('walletTokens.addCustomToken.badges.detected'), tone: 'success'}
    : tokenFetchStatus === 'manual'
    ? {text: t('walletTokens.addCustomToken.badges.manualEntry'), tone: 'warning'}
    : null;

  const renderNetworkRow = ({item}) => {
    const isSelected = item.currencyName === netWorkName;
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => {
          if (fetchDebounceRef.current) {
            clearTimeout(fetchDebounceRef.current);
            fetchDebounceRef.current = null;
          }
          clearState();
          selectedNetworkRef.current = item;
          setTokenType(item.tokenType);
          setNetWorkName(item.currencyName);
          setImgUrl(item.imgUrl);
          setEvmType(item.evmType);
          refRBSheet.current.close();
        }}>
        <View
          style={[
            styles.networkRow,
            isSelected && styles.networkRowSelected,
          ]}>
          <View style={styles.networkRowIcon}>
            {CurrencyImages(
              item?.imgUrl,
              item?.tokenType,
              item?.currencySymbol,
              item?.capId,
            )}
          </View>
          <View style={styles.networkRowBody}>
            <Text style={[styles.networkRowTitle, {color: theme.text}]}>
              {item.currencyName}
            </Text>
            <Text style={styles.networkRowSub}>
              {item.tokenType}
              {item?.chainId ? ` · Chain ${item.chainId}` : ''}
            </Text>
          </View>
          {isSelected ? (
            <MaterialIcon
              name="check-circle"
              size={22}
              color={Colors.PRIMARY}
            />
          ) : (
            <Icon name="right" size={14} color={Colors.GREY} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.screen, {backgroundColor: theme.background}]}>
      <AppHeader
        name={t('walletTokens.addCustomToken.importTokenButton')}
        leftImage={'back'}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}>
          <Text style={styles.pageSubtitle}>
            {t('walletTokens.addCustomToken.pageSubtitle')}
          </Text>

          {/* Network */}
          <View style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, {color: theme.text}]}>
              {t('walletTokens.addCustomToken.network')}
            </Text>
            <TouchableOpacity
              activeOpacity={canSwitchNetwork ? 0.7 : 1}
              style={styles.networkSelector}
              onPress={() => {
                if (canSwitchNetwork) {
                  refRBSheet.current.open();
                }
              }}>
              <View style={styles.networkSelectorLeft}>
                <View style={styles.networkIconWrap}>
                  {CurrencyImages(
                    imgUrl || selectedNet.imgUrl || '',
                    tokenType,
                    networkIconSymbol,
                    networkCapId,
                  )}
                </View>
                <View style={styles.networkSelectorText}>
                  <Text style={[styles.networkName, {color: theme.text}]}>
                    {netWorkName || t('walletTokens.addCustomToken.selectNetwork')}
                  </Text>
                  <Text style={styles.networkMeta}>
                    {tokenType || t('walletTokens.addCustomToken.fallbackDash')}
                    {selectedNet?.chainId
                      ? t('walletTokens.addCustomToken.chainLabel', {
                          chainId: selectedNet.chainId,
                        })
                      : ''}
                  </Text>
                </View>
              </View>
              {canSwitchNetwork ? (
                <View style={styles.changeChip}>
                  <Text style={styles.changeChipText}>
                    {t('walletTokens.addCustomToken.change')}
                  </Text>
                  <Icon name="right" size={12} color={Colors.PRIMARY} />
                </View>
              ) : null}
            </TouchableOpacity>
          </View>

          {/* Contract */}
          <View style={styles.sectionCard}>
            <LabeledField
              label={t('walletTokens.addCustomToken.contractAddress')}
              hint={t('walletTokens.addCustomToken.contractAddressHint')}
              badge={contractBadge?.text}
              badgeTone={contractBadge?.tone}
              theme={theme}
              styles={styles}
              rightAction={
                <TouchableOpacity
                  style={styles.pasteBtn}
                  activeOpacity={0.7}
                  disabled={isFetchingToken}
                  onPress={fetchCopiedText}>
                  <MaterialIcon
                    name="content-paste"
                    size={14}
                    color={Colors.PRIMARY}
                  />
                  <Text style={styles.pasteBtnText}>
                    {t('walletTokens.addCustomToken.paste')}
                  </Text>
                </TouchableOpacity>
              }>
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                fontColor={theme.text}
                fontSize={13}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t('walletTokens.addCustomToken.contractPlaceholder')}
                value={contractAddress}
                onChangeText={inputChanged}
                borderColor={
                  tokenFetchStatus === 'success'
                    ? Colors.GREEN
                    : inputFieldBorder
                }
                borderRadius={12}
                height={52}
                width={'100%'}
                alignSelf={'center'}
              />
            </LabeledField>

            {isFetchingToken ? (
              <View style={styles.fetchingRow}>
                <ActivityIndicator size="small" color={Colors.PRIMARY} />
                <Text style={styles.fetchingText}>
                  {t('walletTokens.addCustomToken.readingTokenMetadata')}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Token details */}
          <View style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, {color: theme.text}]}>
              {t('walletTokens.addCustomToken.tokenDetails')}
            </Text>

            {tokenFetchStatus === 'success' && !isEmpty(tokenSymbol) ? (
              <View style={styles.tokenPreview}>
                <View style={styles.tokenPreviewIcon}>
                  <Text style={styles.tokenPreviewSymbol}>
                    {String(tokenSymbol).slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.tokenPreviewBody}>
                  <Text style={[styles.tokenPreviewName, {color: theme.text}]}>
                    {tokenName}
                  </Text>
                  <Text style={styles.tokenPreviewSub}>
                    {t('walletTokens.addCustomToken.tokenPreviewSub', {
                      tokenSymbol,
                      decimals,
                    })}
                  </Text>
                  {contractAddress ? (
                    <Text style={styles.tokenPreviewAddr}>
                      {shortenAddress(contractAddress)}
                    </Text>
                  ) : null}
                </View>
                <MaterialIcon
                  name="check-decagram"
                  size={22}
                  color={Colors.GREEN}
                />
              </View>
            ) : null}

            <LabeledField
              label="Name"
              badge={
                !allowManualTokenInput && !isEmpty(tokenName)
                  ? t('walletTokens.addCustomToken.badges.auto')
                  : allowManualTokenInput
                  ? t('walletTokens.addCustomToken.badges.required')
                  : null
              }
              badgeTone={allowManualTokenInput ? 'warning' : 'success'}
              theme={theme}
              styles={styles}>
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                fontColor={theme.text}
                fontSize={13}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t('walletTokens.addCustomToken.tokenNamePlaceholder')}
                value={tokenName}
                onChangeText={setTokenName}
                editable={allowManualTokenInput && !isFetchingToken}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={52}
                width={'100%'}
                alignSelf={'center'}
              />
            </LabeledField>

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <LabeledField
                  label={t('walletTokens.addCustomToken.symbol')}
                  theme={theme}
                  styles={styles}>
                  <AppInput
                    style={premiumInputStyle}
                    backgroundColor={inputFieldBackground}
                    fontColor={theme.text}
                    fontSize={13}
                    placeholderTextColor={inputPlaceholderColor}
                    placeholder={t(
                      'walletTokens.addCustomToken.symbolPlaceholder',
                    )}
                    value={tokenSymbol}
                    onChangeText={setTokenSymbol}
                    editable={allowManualTokenInput && !isFetchingToken}
                    borderColor={inputFieldBorder}
                    borderRadius={12}
                    height={52}
                    width={'100%'}
                    alignSelf={'center'}
                  />
                </LabeledField>
              </View>
              <View style={styles.halfField}>
                <LabeledField
                  label={t('walletTokens.addCustomToken.decimals')}
                  theme={theme}
                  styles={styles}>
                  <AppInput
                    style={premiumInputStyle}
                    backgroundColor={inputFieldBackground}
                    fontColor={theme.text}
                    fontSize={13}
                    placeholderTextColor={inputPlaceholderColor}
                    placeholder={t(
                      'walletTokens.addCustomToken.decimalsPlaceholder',
                    )}
                    value={decimals.toString()}
                    onChangeText={setDecimals}
                    maxLength={6}
                    keyboardType="numeric"
                    editable={allowManualTokenInput && !isFetchingToken}
                    borderColor={inputFieldBorder}
                    borderRadius={12}
                    height={52}
                    width={'100%'}
                    alignSelf={'center'}
                  />
                </LabeledField>
              </View>
            </View>
          </View>

          {/* Security notice */}
          <View style={styles.infoCard}>
            <MaterialIcon
              name="shield-alert-outline"
              size={22}
              color={Colors.Textyellow}
            />
            <Text style={styles.infoText}>
              {t('walletTokens.addCustomToken.securityNotice')}
            </Text>
          </View>
        </ScrollView>

        {/* Sticky import bar */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.background,
              borderTopColor: inputFieldBorder,
            },
          ]}>
          {!isFormComplete ? (
            <Text style={styles.footerHint}>
              {t('walletTokens.addCustomToken.footerHint')}
            </Text>
          ) : null}
          <AppButton
            disabled={!isFormComplete || isBusy}
            borderRadius={14}
            height={52}
            alignSelf={'center'}
            fontSize={15}
            fontColor={Colors.WHITE}
            fontFamily={Fonts.Bold}
            loading={isImporting}
            value={
              isImporting
                ? t('walletTokens.addCustomToken.importing')
                : t('walletTokens.addCustomToken.importTokenButton')
            }
            onPress={importCustomToken}
            width={'100%'}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Network sheet */}
      <RBSheet
        ref={refRBSheet}
        closeOnDragDown
        closeOnPressMask
        height={480}
        customStyles={{
          container: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: theme.background,
          },
          wrapper: {backgroundColor: 'rgba(0,0,0,0.5)'},
          draggableIcon: {backgroundColor: inputFieldBorder, width: 40},
        }}>
        <View style={styles.sheetHeader}>
          <Text style={[styles.sheetTitle, {color: theme.text}]}>
            {t('walletTokens.addCustomToken.selectNetwork')}
          </Text>
          <TouchableOpacity
            style={styles.addNetworkBtn}
            onPress={() => {
              refRBSheet.current.close();
              setShowNetworkModal(true);
            }}>
            <MaterialIcon name="plus" size={16} color={Colors.PRIMARY} />
            <Text style={styles.addNetworkText}>
              {t('walletTokens.addCustomToken.custom')}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.sheetSearch}>
          <Search onChangeText={onChangeSearch} value={searchQuery} />
        </View>
        <FlatList
          data={filterdData}
          renderItem={renderNetworkRow}
          keyExtractor={(item, index) =>
            `${item?.currencyName}_${index}`
          }
          contentContainerStyle={styles.sheetList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyNetworks}>
              <Text style={styles.emptyNetworksText}>
                {t('walletTokens.addCustomToken.noNetworksFound')}
              </Text>
            </View>
          }
        />
      </RBSheet>

      {/* Custom network modal */}
      <Modal
        transparent
        visible={showNetworkModal}
        animationType="slide"
        onRequestClose={() => setShowNetworkModal(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              {backgroundColor: theme.background},
            ]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, {color: theme.text}]}>
              {t('walletTokens.addCustomToken.addCustomNetwork')}
            </Text>
            <Text style={styles.modalSubtitle}>
              {t('walletTokens.addCustomToken.customNetworkSubtitle')}
            </Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalScroll}>
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t(
                  'walletTokens.addCustomToken.networkNamePlaceholder',
                )}
                value={customNetworkName}
                onChangeText={setCustomNetworkName}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t(
                  'walletTokens.addCustomToken.networkSymbolPlaceholder',
                )}
                value={customNetworkSymbol}
                onChangeText={setCustomNetworkSymbol}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t('walletTokens.addCustomToken.rpcUrlPlaceholder')}
                value={customNetworkRpc}
                onChangeText={setCustomNetworkRpc}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t('walletTokens.addCustomToken.chainIdPlaceholder')}
                value={customNetworkChainId}
                onChangeText={setCustomNetworkChainId}
                keyboardType="numeric"
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t(
                  'walletTokens.addCustomToken.explorerUrlOptionalPlaceholder',
                )}
                value={customNetworkExplorer}
                onChangeText={setCustomNetworkExplorer}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t(
                  'walletTokens.addCustomToken.historyApiNativeOptionalPlaceholder',
                )}
                value={customNetworkCurApi}
                onChangeText={setCustomNetworkCurApi}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />
              <AppInput
                style={premiumInputStyle}
                backgroundColor={inputFieldBackground}
                placeholderTextColor={inputPlaceholderColor}
                placeholder={t(
                  'walletTokens.addCustomToken.historyApiTokenOptionalPlaceholder',
                )}
                value={customNetworkTokenApi}
                onChangeText={setCustomNetworkTokenApi}
                borderColor={inputFieldBorder}
                borderRadius={12}
                height={50}
                width={'100%'}
                alignSelf={'center'}
              />

              <Text style={styles.modalFieldLabel}>
                {t('walletTokens.addCustomToken.tokenStandard')}
              </Text>
              <View style={styles.typePills}>
                {['ERC20', 'BEP20'].map(type => {
                  const active = customNetworkType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typePill,
                        active && styles.typePillActive,
                      ]}
                      onPress={() => setCustomNetworkType(type)}>
                      <Text
                        style={[
                          styles.typePillText,
                          active && styles.typePillTextActive,
                        ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <AppButton
                value={t('common.cancel')}
                width="48%"
                height={48}
                borderRadius={12}
                backgroundColor={inputFieldBackground}
                fontColor={theme.text}
                fontFamily={Fonts.semiBold}
                disabled={isSavingNetwork}
                onPress={() => {
                  setShowNetworkModal(false);
                  resetCustomNetworkForm();
                }}
              />
              <AppButton
                value={
                  isSavingNetwork
                    ? t('walletTokens.addCustomToken.saving')
                    : t('walletTokens.addCustomToken.saveNetwork')
                }
                width="48%"
                height={48}
                borderRadius={12}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.semiBold}
                loading={isSavingNetwork}
                disabled={isSavingNetwork}
                onPress={handleAddCustomNetwork}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const createStyles = theme => {
  const isDark = theme.theme === 'dark';
  const cardBg = isDark ? theme.cardBackground : Colors.WHITE;
  const cardBorder = isDark ? Colors.INPUT_BORDER_DARK : Colors.INPUT_BORDER_LIGHT;
  const muted = isDark ? '#8B95A8' : Colors.GREY;

  return StyleSheet.create({
    screen: {flex: 1},
    flex: {flex: 1},
    scrollContent: {
      paddingHorizontal: H_PADDING,
      paddingBottom: 24,
    },
    pageSubtitle: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: muted,
      marginTop: 4,
      marginBottom: 16,
      lineHeight: 20,
    },
    sectionCard: {
      backgroundColor: cardBg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: cardBorder,
      padding: 16,
      marginBottom: 14,
    },
    sectionTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
      marginBottom: 12,
    },
    networkSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark
        ? Colors.INPUT_SURFACE_DARK
        : Colors.INPUT_SURFACE_LIGHT,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: cardBorder,
      padding: 12,
    },
    networkSelectorLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    networkIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? '#1A2230' : Colors.WHITE,
    },
    networkSelectorText: {marginLeft: 12, flex: 1},
    networkName: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
    },
    networkMeta: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      marginTop: 2,
    },
    changeChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: isDark ? '#1A2230' : '#EEF2F7',
      gap: 4,
    },
    changeChipText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    fieldBlock: {marginBottom: 14},
    fieldLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    fieldLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
    },
    fieldHint: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: muted,
      marginBottom: 8,
      lineHeight: 16,
    },
    fieldBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      backgroundColor: isDark ? '#1A2230' : '#EEF2F7',
    },
    fieldBadgeSuccess: {
      backgroundColor: isDark ? '#152929' : Colors.LIGHTGREEN,
    },
    fieldBadgeWarning: {
      backgroundColor: isDark ? '#2A1A27' : Colors.LIGHTRED,
    },
    fieldBadgeLoading: {
      backgroundColor: isDark ? '#1A2230' : '#EEF2F7',
    },
    fieldBadgeText: {
      fontFamily: Fonts.semiBold,
      fontSize: 10,
      color: muted,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    fieldBadgeTextSuccess: {color: Colors.GREEN},
    fieldBadgeTextWarning: {color: Colors.RED},
    pasteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: isDark ? '#1A2230' : '#EEF2F7',
    },
    pasteBtnText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    fetchingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
      paddingVertical: 6,
    },
    fetchingText: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
    },
    tokenPreview: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: isDark ? '#1F3D32' : '#C8EBD8',
      backgroundColor: isDark ? '#0F1F1A' : Colors.LIGHTGREEN,
    },
    tokenPreviewIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: isDark ? '#1A2230' : Colors.WHITE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tokenPreviewSymbol: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: Colors.PRIMARY,
    },
    tokenPreviewBody: {flex: 1, marginHorizontal: 12},
    tokenPreviewName: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
    },
    tokenPreviewSub: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      marginTop: 2,
    },
    tokenPreviewAddr: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: muted,
      marginTop: 4,
    },
    rowFields: {
      flexDirection: 'row',
      gap: 10,
    },
    halfField: {flex: 1},
    infoCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      marginBottom: 8,
      backgroundColor: isDark ? '#1F1A12' : '#FFF9E8',
      borderWidth: 1,
      borderColor: isDark ? '#3D3420' : '#F5E6B8',
    },
    infoText: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      lineHeight: 18,
    },
    footer: {
      paddingHorizontal: H_PADDING,
      paddingTop: 12,
      paddingBottom: Platform.OS === 'ios' ? 28 : 16,
      borderTopWidth: 1,
    },
    footerHint: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      textAlign: 'center',
      marginBottom: 10,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: H_PADDING,
      paddingTop: 4,
      paddingBottom: 12,
    },
    sheetTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 17,
    },
    addNetworkBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: isDark ? '#1A2230' : '#EEF2F7',
    },
    addNetworkText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    sheetSearch: {
      paddingHorizontal: H_PADDING,
      marginBottom: 8,
    },
    sheetList: {
      paddingHorizontal: H_PADDING,
      paddingBottom: 32,
    },
    networkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: cardBorder,
      backgroundColor: isDark
        ? Colors.INPUT_SURFACE_DARK
        : Colors.INPUT_SURFACE_LIGHT,
    },
    networkRowSelected: {
      borderColor: Colors.PRIMARY,
      backgroundColor: isDark ? '#0F1A2E' : '#E8F1FF',
    },
    networkRowIcon: {marginRight: 12},
    networkRowBody: {flex: 1},
    networkRowTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    networkRowSub: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: muted,
      marginTop: 2,
    },
    emptyNetworks: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyNetworksText: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: muted,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalCard: {
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: H_PADDING,
      paddingBottom: Platform.OS === 'ios' ? 32 : 20,
      maxHeight: '88%',
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: Colors.INPUT_BORDER_LIGHT,
      alignSelf: 'center',
      marginTop: 10,
      marginBottom: 16,
    },
    modalTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 18,
      marginBottom: 6,
    },
    modalSubtitle: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: muted,
      marginBottom: 14,
      lineHeight: 18,
    },
    modalScroll: {paddingBottom: 8},
    modalFieldLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      color: muted,
      marginTop: 4,
      marginBottom: 8,
    },
    typePills: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 8,
    },
    typePill: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: cardBorder,
      backgroundColor: isDark
        ? Colors.INPUT_SURFACE_DARK
        : Colors.INPUT_SURFACE_LIGHT,
    },
    typePillActive: {
      borderColor: Colors.PRIMARY,
      backgroundColor: isDark ? '#0F1A2E' : '#E8F1FF',
    },
    typePillText: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      color: muted,
    },
    typePillTextActive: {
      color: Colors.PRIMARY,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 12,
    },
  });
};

export default AddCustomToken;
