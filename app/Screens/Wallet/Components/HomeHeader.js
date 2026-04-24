import React, {memo} from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import {Images} from '../../../assets/Images/Images';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {Fonts} from '../../../assets/Fonts/Fonts';

const HomeHeader = props => {
  const {walletName, defaultCurrency, convertBal, theme, loader, selectedWallet} = props;

  const displayWallet = walletName?.slice(0, 16) || 'Account 1';
  const accountAddress = selectedWallet?.[0]?.walletaddress || '';
  const shortAddress = accountAddress
    ? `${accountAddress.slice(0, 6)}...${accountAddress.slice(-4)}`
    : '0x742d...0EbE2';

  return (
    <View style={styles.wrap}>
      <View style={styles.topBar}>
        <Text style={styles.brand}>Zayedpay</Text>
        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={() => {
              props.navigation.navigate('WalletList');
            }}
            style={styles.avatarWrap}>
            <Image source={Images.WalletImg} style={styles.avatar} resizeMode="cover" />
          </TouchableOpacity>
          <Icon type={AppIcons.Feather} name={'settings'} size={16} color={'#6B7280'} />
        </View>
      </View>

      <View style={styles.accountRow}>
        <TouchableOpacity
          onPress={() => {
            props.navigation.navigate('WalletList');
          }}
          style={styles.accountChip}>
          <View style={styles.accountIcon}>
            <Text style={styles.accountIconText}>A1</Text>
          </View>
          <View style={styles.accountTextWrap}>
            <Text style={styles.accountTitle}>{displayWallet}</Text>
            <Text style={styles.accountSub}>{shortAddress}</Text>
          </View>
          <Icon type={AppIcons.Feather} name={'chevron-down'} size={16} color={'#6B7280'} />
        </TouchableOpacity>
        <View style={styles.accountActions}>
          <Icon type={AppIcons.Feather} name={'copy'} size={16} color={'#6B7280'} />
          <Icon type={AppIcons.Feather} name={'more-vertical'} size={16} color={'#6B7280'} />
        </View>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceTop}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.upChip}>+12.5%</Text>
        </View>
        <Text style={styles.balanceValue}>
          {defaultCurrency}
          {loader ? 0 : isNaN(convertBal) == false ? convertBal : 0}
        </Text>
        <Text style={styles.balanceSub}>≈ 0.8765 ETH</Text>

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

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('TransakPay');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'dollar-sign'} size={20} color={'#16A34A'} />
          </View>
          <Text style={styles.actionText}>Buy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('SwapHome');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'shuffle'} size={20} color={'#111827'} />
          </View>
          <Text style={styles.actionText}>Swap</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('SendList');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'send'} size={20} color={'#0EA5E9'} />
          </View>
          <Text style={styles.actionText}>Send</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => {
            props.navigation.navigate('ReceiveList');
          }}>
          <View style={styles.actionIconWrap}>
            <Icon type={AppIcons.Feather} name={'download'} size={20} color={'#EA580C'} />
          </View>
          <Text style={styles.actionText}>Receive</Text>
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
    fontFamily: Fonts.Bold,
    color: '#1D6FB8',
    fontSize: 16,
  },
  topActions: {flexDirection: 'row', alignItems: 'center', gap: 10},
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountChip: {
    flex: 1,
    height: 54,
    borderRadius: 27,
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
  accountTextWrap: {flex: 1, marginLeft: 10},
  accountTitle: {fontFamily: Fonts.Bold, fontSize: 16, color: '#111827'},
  accountSub: {fontFamily: Fonts.Medium, fontSize: 12, color: '#6B7280', marginTop: 2},
  accountActions: {
    marginLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
  },
  balanceCard: {
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BEDDDF',
    backgroundColor: '#E8F5FA',
    padding: 12,
  },
  balanceTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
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
  balanceSub: {marginTop: 4, color: '#374151', fontFamily: Fonts.Medium, fontSize: 14},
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
  },
  actionItem: {alignItems: 'center', width: '24%'},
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
  actionText: {marginTop: 6, fontSize: 13, fontFamily: Fonts.Medium, color: '#1F2937'},
});
