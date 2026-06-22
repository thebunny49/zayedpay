import React, {useCallback, useContext, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import moment from 'moment';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useDirection} from '../../../../localization/DirectionProvider';
import {useTranslation} from 'react-i18next';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import Clipboard from '@react-native-clipboard/clipboard';
import {setWalletActivityCache} from '../../../../Redux/Actions/appCacheAction';
import {CACHE_TTL, isCacheFresh} from '../../../../Global/Helper/appCacheHelpers';
import {
  clearWalletActivityFetchInFlight,
  enrichContractTokenRows,
  isWalletActivityFetchInFlight,
  markWalletActivityFetchInFlight,
  resolveWalletActivityKey,
  runWalletActivityFetch,
} from '../../../../Global/Helper/walletActivityFetch';

const FILTERS = ['All', 'Send', 'Receive'];

const WalletActivity = props => {
  const {t} = useTranslation();
  const theme = useContext(themeContext);
  const {rowDirection, textAlign, writingDirection, valueTextAlign, isRtl} =
    useDirection();

  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(state => state.walletIndexReducer.index);
  const activityCache = useSelector(
    state => state.appCacheReducer.walletActivity,
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [allActivity, setAllActivity] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  const selectedWallet = walletList?.[selectedWalletIndex] || [];

  const formatTime = timestamp => {
    const millis =
      String(timestamp || '').length === 13
        ? Number(timestamp)
        : Number(timestamp) * 1000;
    if (!Number.isFinite(millis) || millis <= 0) {
      return '-';
    }
    return moment(millis).format('YYYY-MM-DD hh:mm A');
  };

  const formatDetailTime = timestamp => {
    const millis =
      String(timestamp || '').length === 13
        ? Number(timestamp)
        : Number(timestamp) * 1000;
    if (!Number.isFinite(millis) || millis <= 0) {
      return '-';
    }
    return moment(millis).format('DD MMM YYYY h:mm a');
  };

  const formatDayHeader = timestamp => {
    const millis =
      String(timestamp || '').length === 13
        ? Number(timestamp)
        : Number(timestamp) * 1000;
    if (!Number.isFinite(millis) || millis <= 0) {
      return t('walletHistory.today');
    }
    const now = moment();
    const dt = moment(millis);
    if (dt.isSame(now, 'day')) {
      return t('walletHistory.today');
    }
    if (dt.isSame(now.clone().subtract(1, 'day'), 'day')) {
      return t('walletHistory.yesterdayLabel', 'Yesterday');
    }
    return dt.format('DD MMM YYYY');
  };

  const shortAddress = value => {
    const v = String(value || '');
    if (v.length <= 12) {
      return v;
    }
    return `${v.slice(0, 6)}...${v.slice(-6)}`;
  };

  const resolveWalletKey = useCallback(
    () => resolveWalletActivityKey(walletList, selectedWalletIndex),
    [selectedWalletIndex, walletList],
  );

  const fetchWalletActivity = useCallback(
    async ({background = false} = {}) => {
      if (!Array.isArray(selectedWallet) || selectedWallet.length === 0) {
        setAllActivity([]);
        return;
      }

      const walletKey = resolveWalletKey();
      if (background && isWalletActivityFetchInFlight(walletKey)) {
        return;
      }
      markWalletActivityFetchInFlight(walletKey);

      if (!background) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      let published = false;
      try {
        const normalized = await runWalletActivityFetch(selectedWallet, {
          enrich: false,
          onPartial: partial => {
            published = true;
            setAllActivity(partial);
            setIsLoading(false);
            dispatch(setWalletActivityCache({walletKey, activity: partial}));
          },
        });

        setAllActivity(normalized);
        dispatch(setWalletActivityCache({walletKey, activity: normalized}));
        setIsLoading(false);
        setIsRefreshing(false);

        enrichContractTokenRows(normalized, selectedWallet)
          .then(enriched => {
            setAllActivity(enriched);
            dispatch(setWalletActivityCache({walletKey, activity: enriched}));
          })
          .catch(() => {});
      } catch (e) {
        if (!background && !published) {
          setAllActivity([]);
        }
      } finally {
        clearWalletActivityFetchInFlight(walletKey);
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [dispatch, resolveWalletKey, selectedWallet],
  );

  useFocusEffect(
    useCallback(() => {
      const walletKey = resolveWalletKey();
      const cached = activityCache.activity;
      const cacheHit =
        activityCache.walletKey === walletKey && Array.isArray(cached);

      if (cacheHit && cached.length > 0) {
        setAllActivity(cached);
        if (isCacheFresh(activityCache.fetchedAt, CACHE_TTL.WALLET_ACTIVITY)) {
          return () => {};
        }
        fetchWalletActivity({background: true});
        return () => {};
      }

      if (cacheHit) {
        fetchWalletActivity({background: true});
        return () => {};
      }

      fetchWalletActivity({background: false});
      return () => {};
    }, [
      activityCache.activity,
      activityCache.fetchedAt,
      activityCache.walletKey,
      fetchWalletActivity,
      resolveWalletKey,
    ]),
  );

  const filteredActivity = useMemo(() => {
    if (selectedFilter === 'All') {
      return allActivity;
    }
    return allActivity.filter(item => item?.procesType === selectedFilter);
  }, [allActivity, selectedFilter]);

  const sectionedActivity = useMemo(() => {
    const sorted = [...filteredActivity].sort(
      (a, b) => Number(b?.timeStamp || 0) - Number(a?.timeStamp || 0),
    );
    const sections = [];
    let lastKey = '';
    sorted.forEach(item => {
      const dayLabel = formatDayHeader(item?.timeStamp);
      if (dayLabel !== lastKey) {
        sections.push({type: 'header', key: `h-${dayLabel}`, label: dayLabel});
        lastKey = dayLabel;
      }
      sections.push({
        type: 'tx',
        key: `t-${item?.hash || ''}-${item?.symbol || ''}-${item?.timeStamp || 0}`,
        item,
      });
    });
    return sections;
  }, [filteredActivity]);

  const keyExtractor = useCallback(
    item => item?.key || 'row',
    [],
  );

  const openTxInExplorer = item => {
    if (isEmpty(item?.hash)) {
      return;
    }
    props.navigation.navigate('WalletHistoryWebView', {
      url: `${item?.explorerURL || ''}${item.hash}`,
    });
  };

  const openTxDetail = item => {
    setSelectedTx(item);
    setIsDetailVisible(true);
  };

  const closeTxDetail = () => {
    setIsDetailVisible(false);
    setSelectedTx(null);
  };

  const copyText = value => {
    if (!isEmpty(value)) {
      Clipboard.setString(String(value));
    }
  };

  const getTxStatusMeta = tx => {
    const statusRaw = tx?.txreceipt_status ?? tx?.receiptsStatus ?? tx?.status;
    const statusNum = Number(statusRaw);
    if (statusNum === 0) {
      return {label: 'Failed', color: '#EF4444', bg: '#FEE2E2'};
    }
    if (statusNum === 1 || isEmpty(statusRaw)) {
      return {label: 'Confirmed', color: '#16A34A', bg: '#DCFCE7'};
    }
    return {label: 'Pending', color: '#D97706', bg: '#FEF3C7'};
  };

  const parseBigIntValue = value => {
    if (value == null) {
      return null;
    }
    const raw = String(value);
    try {
      if (raw.startsWith('0x')) {
        return BigInt(raw);
      }
      if (raw.includes('.')) {
        return null;
      }
      return BigInt(raw);
    } catch (e) {
      return null;
    }
  };

  const calculateFee = tx => {
    const gasUsed = parseBigIntValue(tx?.gasUsed);
    const gasPrice = parseBigIntValue(tx?.gasPrice);
    if (gasUsed == null || gasPrice == null) {
      return '-';
    }
    try {
      const wei = gasUsed * gasPrice;
      const fee = Number(wei) / 1e18;
      if (!Number.isFinite(fee)) {
        return '-';
      }
      return `${fee.toFixed(8)} ${tx?.symbol || ''}`;
    } catch (e) {
      return '-';
    }
  };

  const estimateFiat = tx => {
    const value = Number(tx?.value || 0);
    const unitPrice = Number(tx?.fiatVal || 0);
    if (!Number.isFinite(value) || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      return '-';
    }
    return `$${Math.abs(value * unitPrice).toFixed(4)}`;
  };

  const renderFilter = filter => (
    <TouchableOpacity
      key={filter}
      onPress={() => setSelectedFilter(filter)}
      style={[
        styles.filterChip,
        selectedFilter === filter && {
          backgroundColor: Colors.PRIMARY,
          borderColor: Colors.PRIMARY,
        },
      ]}>
      <Text
        style={[
          styles.filterText,
          {color: selectedFilter === filter ? Colors.WHITE : '#64748B'},
        ]}>
        {filter}
      </Text>
    </TouchableOpacity>
  );

  const renderTxRow = tx => {
    const rowType = tx?.rowType || tx?.procesType || 'Transaction';
    const isReceive = rowType === 'Receive';
    const isApproved = rowType === 'Approved';
    const isSend = rowType === 'Send';
    const amountColor = isReceive ? Colors.GREEN : Colors.RED;
    const amountPrefix = isReceive ? '+' : '-';
    const toLine = isReceive
      ? `From: ${shortAddress(tx?.from)}`
      : `To: ${shortAddress(tx?.to)}`;
    const iconMeta = isApproved
      ? {
          name: 'check',
          bg: '#EFF6FF',
          iconColor: '#2563EB',
          border: '#BFDBFE',
        }
      : isReceive
      ? {
          name: 'arrow-down',
          bg: '#ECFDF3',
          iconColor: '#16A34A',
          border: '#BBF7D0',
        }
      : {
          name: 'arrow-up',
          bg: '#FEF2F2',
          iconColor: '#DC2626',
          border: '#FECACA',
        };
    if (!isSend && !isReceive && !isApproved) {
      iconMeta.name = 'activity';
      iconMeta.bg = '#F3F4F6';
      iconMeta.iconColor = '#6B7280';
      iconMeta.border = '#E5E7EB';
    }

    return (
      <TouchableOpacity
        onPress={() => openTxDetail(tx)}
        style={[
          styles.txRowCard,
          {
            borderColor: theme.theme === 'dark' ? '#2D3440' : '#E6E9F0',
            backgroundColor: theme.cardBackground,
          },
        ]}>
        <View style={[styles.txRow, {flexDirection: rowDirection, alignItems: 'center'}]}>
          <View
            style={[
              styles.txIconWrap,
              {
                backgroundColor: iconMeta.bg,
                borderColor: iconMeta.border,
              },
            ]}>
            <Icon
              type={AppIcons.Feather}
              name={iconMeta.name}
              size={16}
              color={iconMeta.iconColor}
            />
          </View>
          <View
            style={[
              styles.txColumnsWrap,
              {flexDirection: rowDirection, marginStart: 10},
            ]}>
            <View style={styles.txDetailsCol}>
              <Text
                style={[styles.txType, {color: theme.text, textAlign}]}
                numberOfLines={1}
                ellipsizeMode="tail">
                {rowType}
              </Text>
              <Text
                style={[styles.txSub, {textAlign, writingDirection: 'ltr'}]}
                numberOfLines={1}
                ellipsizeMode="middle">
                {toLine}
              </Text>
            </View>
            {!isApproved ? (
              <View
                style={[
                  styles.txAmountCol,
                  {alignItems: isRtl ? 'flex-start' : 'flex-end'},
                ]}>
                <Text
                  style={[
                    styles.txAmount,
                    {
                      color: amountColor,
                      textAlign: valueTextAlign,
                      writingDirection: 'ltr',
                    },
                  ]}
                  numberOfLines={2}
                  ellipsizeMode="tail">
                  {amountPrefix}
                  {Number(tx?.value || 0).toFixed(8)} {tx?.symbol}
                </Text>
              </View>
            ) : (
              <View style={styles.txAmountCol} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderRow = ({item}) => {
    if (item?.type === 'header') {
      return (
        <Text style={[styles.dayHeader, {color: theme.text, textAlign, writingDirection}]}>
          {item?.label}
        </Text>
      );
    }
    return renderTxRow(item?.item);
  };

  return (
    <>
    <AppMainHeader
        name={t('walletHistory.activityScreenTitle')}
        leftImage="backMain"
      />
      <View
        style={{
          flex: 1,
          backgroundColor: theme.theme === 'dark' ? '#0F1115' : '#F6F8FC',
        }}>
      

        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
          </View>
        ) : (
          <FlatList
            data={sectionedActivity}
            keyExtractor={keyExtractor}
            renderItem={renderRow}
            contentContainerStyle={{paddingBottom: 20}}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={[styles.emptyText, {textAlign, writingDirection}]}>
                  {t('walletHistory.noTransactions')}
                </Text>
              </View>
            }
          />
        )}
      </View>

      <Modal
        transparent
        animationType="slide"
        visible={isDetailVisible}
        onRequestClose={closeTxDetail}>
        <TouchableWithoutFeedback onPress={closeTxDetail}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.theme === 'dark' ? '#2D3440' : '#E8ECF2',
            },
          ]}>
          <View style={styles.sheetHandle} />
          <View style={[styles.modalHead, {flexDirection: rowDirection}]}>
            <View style={styles.modalHeadIconWrap}>
              <Icon
                type={AppIcons.Feather}
                name={selectedTx?.procesType === 'Receive' ? 'arrow-down-left' : 'arrow-up-right'}
                size={16}
                color={'#6B7280'}
              />
            </View>
            <Text style={[styles.modalTitle, {color: theme.text, textAlign}]}>
              {selectedTx?.rowType || selectedTx?.procesType || 'Transaction'}
            </Text>
            <TouchableOpacity style={styles.modalHeadClose} onPress={closeTxDetail}>
              <Icon type={AppIcons.Feather} name="x" size={22} color={'#6B7280'} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.amountWrap}>
              <Text style={[styles.amountFiat, {color: theme.text}]}>
                {estimateFiat(selectedTx || {}) === '-' ? '~ $0.0000' : `~ ${estimateFiat(selectedTx || {})}`}
              </Text>
              <Text style={[styles.amountToken, {color: '#6B7280'}]}>
                {(selectedTx?.rowType || selectedTx?.procesType) === 'Receive'
                  ? '+'
                  : '-'}
                {Math.abs(Number(selectedTx?.value || 0)).toFixed(7)} {selectedTx?.symbol || ''}
              </Text>
            </View>

            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: theme.theme === 'dark' ? '#1C212B' : '#F3F5F8',
                },
              ]}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date</Text>
                <Text style={[styles.infoValue, {color: theme.text}]}>
                  {formatDetailTime(selectedTx?.timeStamp)}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.labelWithIcon}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Icon type={AppIcons.Feather} name="info" size={12} color={'#9CA3AF'} />
                </View>
                <Text
                  style={[
                    styles.infoValue,
                    {color: getTxStatusMeta(selectedTx || {}).color},
                  ]}>
                  {getTxStatusMeta(selectedTx || {}).label}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  {(selectedTx?.rowType || selectedTx?.procesType) === 'Receive'
                    ? 'Sender'
                    : 'Recipient'}
                </Text>
                <Text style={[styles.infoValue, {color: theme.text}]}>
                  {shortAddress(
                    (selectedTx?.rowType || selectedTx?.procesType) === 'Receive'
                      ? selectedTx?.from
                      : selectedTx?.to,
                  ) || '-'}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.infoCard,
                {
                  marginTop: 10,
                  backgroundColor: theme.theme === 'dark' ? '#1C212B' : '#F3F5F8',
                },
              ]}>
              <View style={styles.infoRow}>
                <View style={styles.labelWithIcon}>
                  <Text style={styles.infoLabel}>Network fee</Text>
                  <Icon type={AppIcons.Feather} name="info" size={12} color={'#9CA3AF'} />
                </View>
                <View style={{alignItems: 'flex-end'}}>
                  <Text style={[styles.infoValue, {color: theme.text}]}>
                    {calculateFee(selectedTx || {})}
                  </Text>
                  <Text style={styles.infoSubValue}>
                    {estimateFiat(selectedTx || {}) === '-' ? '~ $0.0000' : `~ ${estimateFiat(selectedTx || {})}`}
                  </Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nonce</Text>
                <Text style={[styles.infoValue, {color: theme.text}]}>
                  {!isEmpty(selectedTx?.nonce) ? String(selectedTx?.nonce) : '-'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => copyText(selectedTx?.hash)}
              style={styles.hashCopyWrap}>
              <Text style={styles.hashCopyText}>Copy transaction hash</Text>
              <Icon type={AppIcons.Feather} name="copy" size={14} color={'#5B5FC7'} />
            </TouchableOpacity>
          </ScrollView>

          <TouchableOpacity
            onPress={() => openTxInExplorer(selectedTx || {})}
            style={styles.explorerBtn}>
            <Text style={styles.explorerBtnText}>View on block explorer</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

export default WalletActivity;

const styles = StyleSheet.create({
  filterRow: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'flex-start',
    gap: 8,
  },
  dayHeader: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 10,
    fontFamily: Fonts.semiBold,
    fontSize: 22 / 2,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txRowCard: {
    borderWidth: 0.8,
    borderRadius: 16,
    marginHorizontal: 12,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  txRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txColumnsWrap: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  txDetailsCol: {
    flex: 1,
    width: '50%',
    maxWidth: '50%',
    minWidth: 0,
    paddingEnd: 6,
  },
  txAmountCol: {
    flex: 1,
    width: '50%',
    maxWidth: '50%',
    minWidth: 0,
    paddingStart: 6,
    justifyContent: 'center',
  },
  txIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF0F4',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txType: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
  },
  txSub: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#6B7280',
  },
  txAmount: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    flexShrink: 1,
  },
  txMeta: {
    marginTop: 5,
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#64748B',
  },
  txHash: {
    marginTop: 4,
    fontFamily: Fonts.semiBold,
    color: Colors.GREY,
    fontSize: 11,
    flex: 1,
  },
  txDate: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    color: Colors.GREY,
    fontSize: 11,
    marginStart: 10,
  },
  emptyWrap: {
    marginTop: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.GREY,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  modalCard: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 18,
    maxHeight: '78%',
  },
  sheetHandle: {
    width: 46,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C5CBD5',
    alignSelf: 'center',
    marginBottom: 10,
  },
  modalHead: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalHeadIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF0F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeadClose: {
    width: 28,
    alignItems: 'flex-end',
  },
  modalTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  modalBody: {
    marginTop: 4,
    flexGrow: 0,
    maxHeight: 420,
  },
  modalBodyContent: {
    paddingBottom: 6,
  },
  amountWrap: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  amountFiat: {
    fontFamily: Fonts.Bold,
    fontSize: 38 / 2,
  },
  amountToken: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
    marginTop: 3,
  },
  detailLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    marginTop: 10,
  },
  detailValue: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    marginTop: 3,
  },
  statusChip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  statusChipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
  },
  infoCard: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  infoLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#6B7280',
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  infoValue: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
  },
  infoSubValue: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#6B7280',
  },
  hashCopyWrap: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#D8DDE6',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  hashCopyText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: '#5B5FC7',
  },
  explorerBtn: {
    marginTop: 12,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D8DDE6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  explorerBtnText: {
    color: '#3131A5',
    fontFamily: Fonts.semiBold,
    fontSize: 16,
  },
});
