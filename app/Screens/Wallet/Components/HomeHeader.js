import React, {memo, useRef, useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {Images} from '../../../assets/Images/Images';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {Fonts} from '../../../assets/Fonts/Fonts';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-simple-toast';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import AppButton from '../../../Global/Components/AppButton';
import {Colors} from '../../../Global/Theme/Colors';
import NumberSkeleton from '../../../Global/Components/NumberSkeleton';
import {parseTokenFiatPrice} from '../../../Global/Helper/walletBalanceFetch';

const {width: SCREEN_W, height: SCREEN_H} = Dimensions.get('window');
const DROPDOWN_MAX_H = Math.max(200, Math.min(SCREEN_H * 0.42, 360));
const SCROLL_MAX_H = Math.max(100, DROPDOWN_MAX_H - 130);
const ROW_LTR = {flexDirection: 'row', direction: 'ltr'};

const HomeHeader = props => {
  const {t} = useTranslation();
  const {rowDirection, textAlign, writingDirection, isRtl} = useDirection();
  const {
    walletName,
    defaultCurrency,
    convertBal,
    loader,
    selectedWallet,
    walletList = [],
    selectedWalletIndex = 0,
    onSelectWallet,
  } = props;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({top: 0, left: 0, width: 0});
  const chipRef = useRef(null);

  const displayWallet = walletName?.slice(0, 16) || t('walletHome.header.defaultAccount');
  const accountAddress = selectedWallet?.[0]?.walletaddress || '';
  const shortAddress = accountAddress
    ? `${accountAddress.slice(0, 6)}...${accountAddress.slice(-4)}`
    : t('walletHome.header.defaultAddress');

  const openDropdown = useCallback(() => {
    chipRef.current?.measureInWindow((x, y, w, h) => {
      const pad = 12;
      const measuredW = w > 0 ? w : SCREEN_W - pad * 2;
      const width = Math.min(SCREEN_W - pad * 2, Math.max(measuredW, 200));
      const left = isRtl
        ? Math.max(pad, Math.min(x + measuredW - width, SCREEN_W - width - pad))
        : Math.max(pad, Math.min(x, SCREEN_W - width - pad));
      const menuTop = y + (h > 0 ? h : 54) + 4;
      const maxMenuTop = Math.max(8, SCREEN_H - DROPDOWN_MAX_H - 24);
      setMenuPos({top: Math.min(menuTop, maxMenuTop), left, width});
      setDropdownOpen(true);
    });
  }, [isRtl]);

  const closeDropdown = useCallback(() => setDropdownOpen(false), []);

  const shortAddr = addr => {
    if (!addr || typeof addr !== 'string') {
      return '';
    }
    return addr.length > 12
      ? `${addr.slice(0, 6)}...${addr.slice(-4)}`
      : addr;
  };

  const walletBalanceMeta = useMemo(() => {
    const walletItems = Array.isArray(selectedWallet) ? selectedWallet : [];
    if (walletItems.length === 0) {
      return {
        chipLabel: t('walletHome.header.zeroAssets'),
        subLabel: '≈ 0',
      };
    }

    const toNumber = value => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    };

    const nonZeroAssets = walletItems.filter(item => {
      const tokenBalance = toNumber(item?.accurateBal ?? item?.balance);
      return tokenBalance > 0;
    }).length;

    const topHolding = walletItems.reduce(
      (acc, item) => {
        const tokenBalance = toNumber(item?.accurateBal ?? item?.balance);
        const fiatVal = parseTokenFiatPrice(item?.fiatVal);
        const holdingFiat = tokenBalance * fiatVal;
        if (holdingFiat > acc.holdingFiat) {
          return {
            holdingFiat,
            tokenBalance,
            currencySymbol: item?.currencySymbol || '',
          };
        }
        return acc;
      },
      {holdingFiat: 0, tokenBalance: 0, currencySymbol: ''},
    );

    const chipLabel = t('walletHome.header.assetsCount', {count: nonZeroAssets});
    const subLabel =
      topHolding.tokenBalance > 0 && topHolding.currencySymbol
        ? `≈ ${topHolding.tokenBalance.toFixed(4)} ${topHolding.currencySymbol}`
        : '≈ 0';

    return {chipLabel, subLabel};
  }, [selectedWallet, t]);

  const handleSelectWallet = async index => {
    if (onSelectWallet) {
      try {
        await onSelectWallet(index);
      } finally {
        closeDropdown();
      }
    } else {
      closeDropdown();
    }
  };

  const onAddWallet = () => {
    closeDropdown();
    props.navigation?.navigate('CreateWallet2');
  };

  const openWalletConnectScanner = () => {
    props.navigation?.navigate('AppScanner', {mode: 'walletConnect'});
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.topBar, {flexDirection: rowDirection}]}>
        <Text
          style={[styles.brand, {textAlign, writingDirection}]}
          numberOfLines={1}>
          {t('walletHome.header.appName')}
        </Text>
        <View style={[styles.topActions, {flexDirection: rowDirection}]}>
          <TouchableOpacity
            onPress={() => {
              props.navigation.navigate('WalletList');
            }}
            style={styles.avatarWrap}>
            <Image source={Images.WalletImg} style={styles.avatar} resizeMode="cover" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              props.navigation.navigate('SettingsHome');
            }}
            style={styles.topActionGap}>
            <Icon type={AppIcons.Feather} name={'settings'} size={16} color={'#6B7280'} />
          </TouchableOpacity>
          {/* <View style={styles.topActionGap}>
            <Icon type={AppIcons.Feather} name={'settings'} size={16} color={'#6B7280'} />
          </View> */}
        </View>
      </View>

      <View style={[styles.accountRow, ROW_LTR]}>
        {isRtl ? (
          <>
            <View style={styles.accountActions}>
              <TouchableOpacity
                onPress={() => {
                  if (!accountAddress) {
                    return;
                  }
                  Clipboard.setString(accountAddress);
                  Toast.show(t('walletHome.header.addressCopied'));
                }}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon
                  type={AppIcons.Feather}
                  name={'copy'}
                  size={16}
                  color={'#6B7280'}
                />
              </TouchableOpacity>
            </View>
            <View ref={chipRef} collapsable={false} style={styles.chipMeasureWrap}>
              <TouchableOpacity
                onPress={openDropdown}
                activeOpacity={0.9}
                style={[
                  styles.accountChip,
                  {flexDirection: 'row', direction: 'rtl'},
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('walletHome.header.chooseWallet')}>
                <View style={styles.accountIcon}>
                  <Text style={styles.accountIconText}>
                    {`A${Number(selectedWalletIndex) + 1}`}
                  </Text>
                </View>
                <View style={styles.accountTextWrap}>
                  <Text style={[styles.accountTitle, {textAlign}]} numberOfLines={1}>
                    {displayWallet}
                  </Text>
                  <Text
                    style={[styles.accountSub, {textAlign, writingDirection: 'ltr'}]}
                    numberOfLines={1}>
                    {shortAddress}
                  </Text>
                </View>
                {loader ? (
                  <ActivityIndicator
                    size="small"
                    color="#0459BA"
                    style={styles.chevronOrSpinner}
                  />
                ) : (
                  <Icon
                    type={AppIcons.Feather}
                    name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={'#6B7280'}
                    style={styles.chevronOrSpinner}
                  />
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <View ref={chipRef} collapsable={false} style={styles.chipMeasureWrap}>
              <TouchableOpacity
                onPress={openDropdown}
                activeOpacity={0.9}
                style={[styles.accountChip, ROW_LTR]}
                accessibilityRole="button"
                accessibilityLabel={t('walletHome.header.chooseWallet')}>
                <View style={styles.accountIcon}>
                  <Text style={styles.accountIconText}>
                    {`A${Number(selectedWalletIndex) + 1}`}
                  </Text>
                </View>
                <View style={styles.accountTextWrap}>
                  <Text style={[styles.accountTitle, {textAlign}]} numberOfLines={1}>
                    {displayWallet}
                  </Text>
                  <Text
                    style={[styles.accountSub, {textAlign, writingDirection: 'ltr'}]}
                    numberOfLines={1}>
                    {shortAddress}
                  </Text>
                </View>
                {loader ? (
                  <ActivityIndicator
                    size="small"
                    color="#0459BA"
                    style={styles.chevronOrSpinner}
                  />
                ) : (
                  <Icon
                    type={AppIcons.Feather}
                    name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={'#6B7280'}
                    style={styles.chevronOrSpinner}
                  />
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.accountActions}>
              <TouchableOpacity
                onPress={() => {
                  if (!accountAddress) {
                    return;
                  }
                  Clipboard.setString(accountAddress);
                  Toast.show(t('walletHome.header.addressCopied'));
                }}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon
                  type={AppIcons.Feather}
                  name={'copy'}
                  size={16}
                  color={'#6B7280'}
                />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={closeDropdown}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalOverlay}
            onPress={closeDropdown}
            testID="wallet-dropdown-backdrop"
          />
          <View
            style={[
              styles.dropdownPanel,
              {
                top: menuPos.top,
                left: menuPos.left,
                width: Math.max(menuPos.width, 200),
                maxHeight: DROPDOWN_MAX_H,
                zIndex: 2,
                elevation: 8,
              },
            ]}>
            <Text style={[styles.dropdownTitle, {textAlign: textAlign}]}>
              {t('walletHome.header.walletsTitle')}
            </Text>
            <ScrollView
              bounces={walletList.length > 3}
              showsVerticalScrollIndicator={walletList.length > 3}
              keyboardShouldPersistTaps="handled"
              style={[styles.dropdownScroll, {maxHeight: SCROLL_MAX_H}]}
              contentContainerStyle={styles.dropdownScrollContent}
              nestedScrollEnabled>
              {(!walletList || walletList.length === 0) && (
                <Text style={[styles.dropdownEmpty, {textAlign: textAlign}]}>
                  {t('walletHome.header.noWalletsFound')}
                </Text>
              )}
              {walletList.map((w, index) => {
                const w0 = w?.[0];
                const name =
                  w0?.walletName?.slice(0, 20) ||
                  `${t('walletHome.header.accountPrefix')} ${index + 1}`;
                const addr = w0?.walletaddress;
                const isSelected = index === selectedWalletIndex;
                return (
                  <TouchableOpacity
                    key={`w-${index}`}
                    onPress={() => handleSelectWallet(index)}
                    style={[
                      styles.dropdownRow,
                      {flexDirection: rowDirection},
                      isSelected && styles.dropdownRowActive,
                    ]}
                    activeOpacity={0.85}>
                    <View style={styles.dropdownRowIcon}>
                      <Text style={styles.dropdownRowIconText}>{`A${index + 1}`}</Text>
                    </View>
                    <View
                      style={[
                        styles.dropdownRowText,
                        {marginStart: 10, marginEnd: 8},
                      ]}>
                      <Text
                        style={[styles.dropdownRowTitle, {textAlign: textAlign}]}
                        numberOfLines={1}>
                        {name}
                      </Text>
                      <Text
                        style={[styles.dropdownRowSub, {textAlign: textAlign}]}
                        numberOfLines={1}>
                        {w0?.walletType === 'SingleCoin'
                          ? t('walletHome.header.singleCoin')
                          : t('walletHome.header.multiCoin')}
                        {addr ? ` · ${shortAddr(addr)}` : ''}
                      </Text>
                    </View>
                    {isSelected && (
                      <Icon
                        type={AppIcons.Feather}
                        name="check"
                        size={18}
                        color="#0459BA"
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.dropdownDivider} />
            <TouchableOpacity
              onPress={onAddWallet}
              style={[styles.addWalletBtn, {flexDirection: rowDirection}]}
              activeOpacity={0.9}>
              <View style={styles.addWalletIconWrap}>
                <Icon type={AppIcons.Feather} name="plus" size={18} color="#FFFFFF" />
              </View>
              <Text
                style={[
                  styles.addWalletBtnText,
                  {
                    marginStart: 10,
                    textAlign: textAlign,
                  },
                ]}>
                {t('walletHome.header.addNewWallet')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.balanceCard}>
        <View style={[styles.balanceTop, ROW_LTR]}>
          {isRtl ? (
            <>
              <Text style={[styles.upChip, {writingDirection}]}>
                {walletBalanceMeta.chipLabel}
              </Text>
              <Text style={[styles.balanceLabel, {textAlign, flex: 1}]}>
                {t('walletHome.header.totalBalance')}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.balanceLabel, {textAlign, flex: 1}]}>
                {t('walletHome.header.totalBalance')}
              </Text>
              <Text style={[styles.upChip, {writingDirection}]}>
                {walletBalanceMeta.chipLabel}
              </Text>
            </>
          )}
        </View>
        {loader ? (
          <NumberSkeleton
            size="hero"
            width={180}
            height={22}
            style={styles.balanceSkeleton}
          />
        ) : (
          <Text
            style={[
              styles.balanceValue,
              {
                textAlign,
                writingDirection: 'ltr',
                alignSelf: isRtl ? 'flex-end' : 'flex-start',
              },
            ]}>
            {defaultCurrency}
            {isNaN(convertBal) == false ? convertBal : 0}
          </Text>
        )}
        {loader ? (
          <NumberSkeleton
            size="small"
            width={100}
            style={styles.balanceSubSkeleton}
          />
        ) : (
          <Text
            style={[
              styles.balanceSub,
              {
                textAlign,
                writingDirection: 'ltr',
                alignSelf: isRtl ? 'flex-end' : 'flex-start',
              },
            ]}>
            {walletBalanceMeta.subLabel}
          </Text>
        )}

        {/* <AppButton
          borderRadius={12}
          marginTop={14}
          alignSelf="stretch"
          elevation={4}
          fontSize={14}
          height={44}
          fontColor={Colors.WHITE}
          fontFamily={Fonts.Bold}
          width="100%"
          lefticon
          icontype={AppIcons.Feather}
          icon="link"
          isize={18}
          iconcolor={Colors.WHITE}
          marginStartText={8}
          value={t('walletHome.header.connectWalletButton')}
          onPress={openWalletConnectScanner}
        /> */}

        {/* <View style={styles.statsRow}>
          <View style={styles.statBoxLeft}>
            <Text style={styles.statLabel}>24h Change</Text>
            <Text style={styles.statValueGreen}>+$2,847.23</Text>
          </View>
          <View style={styles.statBoxRight}>
            <Text style={styles.statLabel}>Portfolio Value</Text>
            <Text style={styles.statValueDark}>$24.5K</Text>
          </View>
        </View> */}
      </View>

      <View style={[styles.actionsRow, ROW_LTR, isRtl && styles.actionsRowRtl]}>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('TokenStakingHome');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'trending-up'} size={20} color={'#16A34A'} />
          </View>
          <Text
            style={[styles.actionText, {writingDirection, textAlign: 'center'}]}
            numberOfLines={1}>
            {t('walletHome.header.actions.staking')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('WalletHome', {screen: 'SwapHome'});
            console.log('Swap');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'shuffle'} size={20} color={'#111827'} />
          </View>
          <Text
            style={[styles.actionText, {writingDirection, textAlign: 'center'}]}
            numberOfLines={1}>
            {t('walletHome.header.actions.swap')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('SendList');
            console.log('Send');
          }}>
          <View style={styles.actionIconWrap}>
            <View style={isRtl ? {transform: [{scaleX: -1}]} : null}>
              <Icon type={AppIcons.Feather} name={'send'} size={20} color={'#0EA5E9'} />
            </View>
          </View>
          <Text
            style={[styles.actionText, {writingDirection, textAlign: 'center'}]}
            numberOfLines={1}>
            {t('walletHome.header.actions.send')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('ReceiveList');
            console.log('Receive');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'download'} size={20} color={'#EA580C'} />
          </View>
          <Text
            style={[styles.actionText, {writingDirection, textAlign: 'center'}]}
            numberOfLines={1}>
            {t('walletHome.header.actions.receive')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={openWalletConnectScanner}
          accessibilityRole="button"
          accessibilityLabel={t('walletHome.header.actions.scan')}>
          <View style={styles.actionIconWrap}>
            <Image
              source={Images.scannerConnect}
              style={styles.connectIcon}
              resizeMode="contain"
            />
          </View>
          <Text
            style={[styles.actionText, {writingDirection, textAlign: 'center'}]}
            numberOfLines={1}>
            {t('walletHome.header.actions.scan')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default memo(HomeHeader);

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
  },
  topBar: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.Bold,
    color: '#1D6FB8',
    fontSize: 16,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    marginStart: 8,
  },
  topActionGap: {marginStart: 10},
  avatarWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatar: {width: '100%', height: '100%'},
  accountRow: {
    marginTop: 12,
    alignItems: 'center',
    gap: 10,
  },
  chipMeasureWrap: {
    flex: 1,
    minWidth: 0,
  },
  accountChip: {
    height: 54,
    alignSelf: 'stretch',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0459BA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountIconText: {color: '#FFFFFF', fontFamily: Fonts.Bold, fontSize: 11},
  accountTextWrap: {flex: 1, marginStart: 10, minWidth: 0},
  accountTitle: {fontFamily: Fonts.Bold, fontSize: 16, color: '#111827'},
  accountSub: {fontFamily: Fonts.Medium, fontSize: 12, color: '#6B7280', marginTop: 2},
  accountActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    paddingHorizontal: 4,
  },
  accountActionSecond: {marginStart: 10},
  balanceCard: {
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BEDDDF',
    backgroundColor: '#E8F5FA',
    padding: 12,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  balanceLabel: {fontFamily: Fonts.Medium, color: '#1F2937', fontSize: 15},
  upChip: {
    backgroundColor: '#26C281',
    color: '#FFFFFF',
    fontFamily: Fonts.Bold,
    fontSize: 12,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  balanceValue: {
    marginTop: 6,
    fontFamily: Fonts.Bold,
    fontSize: 40 / 2,
    color: '#124A9E',
  },
  balanceSkeleton: {marginTop: 8},
  balanceSub: {marginTop: 4, color: '#374151', fontFamily: Fonts.Medium, fontSize: 14},
  balanceSubSkeleton: {marginTop: 8},
  statsRow: {marginTop: 12, flexDirection: 'row', gap: 8},
  statBoxLeft: {
    flex: 1,
    backgroundColor: '#D4F0DD',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  statBoxRight: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statLabel: {fontFamily: Fonts.Medium, fontSize: 11, color: '#6B7280'},
  statValueGreen: {fontFamily: Fonts.Bold, fontSize: 20 / 2, color: '#16A34A', marginTop: 2},
  statValueDark: {fontFamily: Fonts.Bold, fontSize: 20 / 2, color: '#111827', marginTop: 2},
  actionsRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    width: '100%',
  },
  actionsRowRtl: {
    flexDirection: 'row-reverse',
  },
  actionItem: {alignItems: 'center', flex: 1, minWidth: 0},
  actionIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#EFF4F7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionText: {
    marginTop: 6,
    fontSize: 11,
    fontFamily: Fonts.Medium,
    color: '#1F2937',
    textAlign: 'center',
  },
  connectIcon: {width: 22, height: 22},

  chevronOrSpinner: {marginStart: 4},
  modalRoot: {flex: 1, width: '100%'},
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
    zIndex: 0,
  },
  dropdownPanel: {
    position: 'absolute',
    zIndex: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingTop: 10,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  dropdownTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#6B7280',
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  dropdownScroll: {},
  dropdownScrollContent: {paddingBottom: 4, paddingHorizontal: 8},
  dropdownEmpty: {
    fontFamily: Fonts.Medium,
    color: '#9CA3AF',
    fontSize: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    minHeight: 50,
  },
  dropdownRowActive: {backgroundColor: '#E8F5FA'},
  dropdownRowIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0459BA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownRowIconText: {color: '#FFFFFF', fontFamily: Fonts.Bold, fontSize: 10},
  dropdownRowText: {flex: 1, marginStart: 10, marginEnd: 8, minWidth: 0},
  dropdownRowTitle: {fontFamily: Fonts.Bold, fontSize: 15, color: '#111827'},
  dropdownRowSub: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  dropdownDivider: {height: 1, backgroundColor: '#E5E7EB', marginVertical: 6, marginHorizontal: 8},
  addWalletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BEDDDF',
    backgroundColor: '#E8F5FA',
  },
  addWalletIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#0459BA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addWalletBtnText: {marginStart: 10, fontFamily: Fonts.Bold, fontSize: 15, color: '#124A9E', flex: 1},
});
