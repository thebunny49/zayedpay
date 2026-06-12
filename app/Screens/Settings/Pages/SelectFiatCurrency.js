import React, {useCallback, useContext, useMemo, useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {RadioButton} from 'react-native-paper';
import Search from '../../../Global/Components/Search';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {useSelector, useDispatch} from 'react-redux';
import {setDefaultCurrency} from '../../../Redux/Actions/walletDetailsAction';
import {fiatDataList} from '../../../BlockChainActions/WalletDatas';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';

const SelectFiatCurrency = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, writingDirection} = useDirection();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const isDark = theme.theme === 'dark';

  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [defaultCode, setDefaultCode] = useState('');
  const [fiatData, setFiatData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const screenBg = isDark ? theme.background : '#F5F7FA';
  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderColor = isDark ? '#1F2937' : '#E2E8F0';
  const subtitleColor = isDark ? theme.greenText : '#64748B';

  useEffect(() => {
    setFiatData(fiatDataList);
    setDefaultCode(defaultCurrencyRedux?.Code || '');
    setLoading(false);
  }, [defaultCurrencyRedux]);

  const filteredData = useMemo(() => {
    const query = searchQuery.trim().toUpperCase();
    if (!query) {
      return fiatData;
    }
    return fiatData.filter(item => {
      const symbol = String(item?.symbol || '').toUpperCase();
      const code = String(item?.Code || '').toUpperCase();
      const name = String(item?.Name || '').toUpperCase();
      return (
        symbol.includes(query) ||
        code.includes(query) ||
        name.includes(query)
      );
    });
  }, [fiatData, searchQuery]);

  const saveDefaultCurrency = useCallback(
    item => {
      dispatch(setDefaultCurrency(item));
      setDefaultCode(item?.Code);
    },
    [dispatch],
  );

  const renderRow = useCallback(
    (item, index) => {
      const isSelected = defaultCode === item?.Code;
      const isLast = index === filteredData.length - 1;

      return (
        <AppTouchable
          key={String(item?.Code || item?.symbol || index)}
          onPress={() => saveDefaultCurrency(item)}
          activeOpacity={0.7}>
          <View
            style={[
              styles.row,
              {flexDirection: rowDirection, backgroundColor: cardBg},
              !isLast && {borderBottomWidth: 1, borderBottomColor: '#F1F5F9'},
              isSelected && styles.rowSelected,
            ]}>
            <View style={styles.codeBadge}>
              <Text style={styles.codeBadgeText}>{item?.Code}</Text>
            </View>

            <View style={styles.textBlock}>
              <Text
                style={[styles.symbol, {color: theme.text, textAlign}]}
                numberOfLines={1}>
                {item?.symbol}
              </Text>
              <Text
                style={[styles.name, {color: subtitleColor, textAlign}]}
                numberOfLines={1}>
                {item?.Name}
              </Text>
            </View>

            <View style={styles.radioWrap}>
              <RadioButton
                value={item?.Code}
                status={isSelected ? 'checked' : 'unchecked'}
                uncheckedColor="#94A3B8"
                color={Colors.PRIMARY}
                onPress={() => saveDefaultCurrency(item)}
              />
            </View>
          </View>
        </AppTouchable>
      );
    },
    [
      cardBg,
      defaultCode,
      filteredData.length,
      rowDirection,
      saveDefaultCurrency,
      subtitleColor,
      textAlign,
      theme.text,
    ],
  );

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <AppMainHeader name={t('fiat.title')} leftImage={'backMain'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{paddingBottom: insets.bottom + 24}}>
        <View style={styles.searchWrap}>
          <Search
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('fiat.searchPlaceholder')}
          />
        </View>

        <Text
          style={[
            styles.meta,
            {color: subtitleColor, textAlign, writingDirection},
          ]}>
          {t('fiat.currencyCount', {count: filteredData.length})}
        </Text>

        {loading ? (
          <View style={styles.stateWrap}>
            <ActivityIndicator color={Colors.PRIMARY} size="large" />
          </View>
        ) : filteredData.length === 0 ? (
          <View style={styles.stateWrap}>
            <Text
              style={[
                styles.emptyText,
                {color: subtitleColor, textAlign, writingDirection},
              ]}>
              {t('fiat.noCurrenciesFound')}
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.listCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            {filteredData.map(renderRow)}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default SelectFiatCurrency;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchWrap: {
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  meta: {
    marginHorizontal: 16,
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
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowSelected: {
    backgroundColor: '#F0F7FF',
  },
  codeBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 12,
    flexShrink: 0,
  },
  codeBadgeText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#15803D',
    writingDirection: 'ltr',
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  symbol: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 18,
    includeFontPadding: false,
  },
  name: {
    marginTop: 1,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
  radioWrap: {
    marginStart: 4,
    flexShrink: 0,
  },
  stateWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
  },
});
