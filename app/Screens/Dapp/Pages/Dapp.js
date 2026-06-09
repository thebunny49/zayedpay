import React, {useContext, useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  AppState,
  BackHandler,
  StatusBar,
  Animated,
  ActivityIndicator,
  FlatList,
  Dimensions,
  StyleSheet,
  ScrollView,
  Image,
  ImageBackground,
} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {DappLists, DappTabLists} from '../../../BlockChainActions/WalletDatas';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {Colors} from '../../../Global/Theme/Colors';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {SvgUri} from 'react-native-svg';
import {useDispatch, useSelector} from 'react-redux';
import {
  BNBContent,
  ETHContent,
  dappWeb,
} from '../../../Redux/Actions/dappWebAction';
import {Images} from '../../../assets/Images/Images';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {DappListApi, DappcategoryApi} from '../../../api/Actions';
import {useFocusEffect} from '@react-navigation/native';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import isEmpty from '../../../Global/Helper/isEmpty';
import Toast from 'react-native-simple-toast';
import {loadDappScripts} from '../../../Global/Helper/loadDappScripts';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {Searchbar} from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  setDappCategoriesCache,
  setDappListCache,
} from '../../../Redux/Actions/appCacheAction';
import {
  CACHE_TTL,
  isCacheFresh,
} from '../../../Global/Helper/appCacheHelpers';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getTabBarClearance} from '../../../Navigations/BottomTab/tabBarLayout';

const CATEGORY_LABEL_KEYS = {
  Defi: 'dapps.categories.defi',
  DeFi: 'dapps.categories.defi',
  'Smart Chain': 'dapps.categories.smartChain',
  Marketplaces: 'dapps.categories.marketplaces',
  All: 'dapps.categories.all',
};

const DAPP_DESC_KEYS = {
  powerpool: 'dapps.cards.powerpoolDesc',
  pancakeswap: 'dapps.cards.pancakeswapDesc',
  venus: 'dapps.cards.venusDesc',
  surntf: 'dapps.cards.surntfDesc',
};

const normalizeDappTitleKey = title =>
  String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const translateCategoryName = (name, t) => {
  const trimmed = name?.trim?.();
  const key = CATEGORY_LABEL_KEYS[trimmed];
  return key ? t(key) : trimmed || '';
};

const translateDappDescription = (title, description, t) => {
  const mapKey = DAPP_DESC_KEYS[normalizeDappTitleKey(title)];
  return mapKey ? t(mapKey) : description;
};

/** Backend id for the "All" DApp category tab */
const ALL_CATEGORY_ID = '65fbbdb17a697dd0f7d4efc5';

const findAllCategoryIndex = categories => {
  if (!Array.isArray(categories) || categories.length === 0) {
    return 0;
  }
  const idx = categories.findIndex(
    c =>
      c?._id === ALL_CATEGORY_ID ||
      String(c?.categoryName || '').trim().toLowerCase() === 'all',
  );
  return idx >= 0 ? idx : 0;
};

const Dapp = props => {
  const insets = useSafeAreaInsets();
  const isInBottomTab =
    props.navigation.getParent()?.getState?.()?.type === 'tab';
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const style = styles(theme);
  const dispatch = useDispatch();
  const [category, setCategries] = useState([]);
  const [curencyID, setCurrencyID] = useState('All');
  const [Dapplist, setDappList] = useState([]);
  const [tabIndex, setTabIndex] = useState({
    index: 0,
    label: 'All',
  });
  const [listLoading, setListLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [redirecturl, setUrl] = useState('');
  const [web3JsContent, setWeb3JsContent] = useState('');
  const [ethersJsContent, setEtherJsContent] = useState('');
  const scriptsReadyRef = useRef(false);
  const dappCache = useSelector(state => state.appCacheReducer.dapp);

  useEffect(() => {
    loadWeb3ScriptInBackground();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      const categoryKey = String(curencyID ?? 'All');
      const cachedListEntry = dappCache.listsByCategory[categoryKey];
      const hasFreshCategories = isCacheFresh(
        dappCache.categoriesFetchedAt,
        CACHE_TTL.DAPP_CATEGORIES,
      );
      const hasFreshList = isCacheFresh(
        cachedListEntry?.fetchedAt,
        CACHE_TTL.DAPP_LIST,
      );

      if (hasFreshCategories && dappCache.categories.length > 0) {
        setCategries(dappCache.categories);
      }
      if (hasFreshList && cachedListEntry?.data) {
        setDappList([cachedListEntry.data]);
        setListLoading(false);
      } else if (!cachedListEntry?.data) {
        setListLoading(true);
      }

      const needsCategoryFetch = !hasFreshCategories;
      const needsListFetch = !hasFreshList;

      if (!needsCategoryFetch && !needsListFetch) {
        return () => {
          cancelled = true;
        };
      }

      const loadDappData = async () => {
        try {
          const listParams = {categoryId: curencyID};
          const [categoryRes, listRes] = await Promise.all([
            needsCategoryFetch ? DappcategoryApi() : Promise.resolve(null),
            needsListFetch ? DappListApi(listParams) : Promise.resolve(null),
          ]);

          if (cancelled) {
            return;
          }

          if (categoryRes?.status && Array.isArray(categoryRes.data)) {
            dispatch(setDappCategoriesCache(categoryRes.data));
            setCategries(categoryRes.data);
            if (curencyID === 'All') {
              selectAllTab(categoryRes.data);
            }
          }

          if (listRes?.status) {
            dispatch(setDappListCache(categoryKey, listRes.data));
            setDappList([listRes.data]);
          }
        } catch (e) {
          console.log(e, 'err on loadDappData');
        } finally {
          if (!cancelled) {
            setListLoading(false);
          }
        }
      };

      loadDappData();
      return () => {
        cancelled = true;
      };
    }, [curencyID, dappCache, dispatch]),
  );

  const selectAllTab = categories => {
    const allIndex = findAllCategoryIndex(categories);
    const allCategory = categories[allIndex];
    setTabIndex({
      index: allIndex,
      label: allCategory?.categoryName || 'All',
    });
    setCurrencyID(
      allCategory?._id === ALL_CATEGORY_ID ? 'All' : allCategory?._id,
    );
  };

  async function loadWeb3ScriptInBackground() {
    if (scriptsReadyRef.current) {
      return;
    }
    try {
      const loaded = await loadDappScripts();
      setWeb3JsContent(loaded.web3JsContent);
      setEtherJsContent(loaded.ethersJsContent);
      scriptsReadyRef.current = true;
    } catch (error) {
      console.error('Error reading DApp scripts: ', error);
    }
  }

  const openDappInBrowser = item => {
    if (isEmpty(web3JsContent) || isEmpty(ethersJsContent)) {
      Toast.show('Loading DApp browser, please wait...');
      return;
    }
    if (isEmpty(item?.url)) {
      Toast.show('This DApp has no URL configured');
      return;
    }
    dispatch(
      dappWeb({
        status: 'true',
        item,
      }),
    );
    props.navigation.navigate('Web3Browser', {
      web3JsContent,
      ethersJsContent,
    });
  };
  const formSvgUrl = (urls, item) => {
    const baseUrl = urls || WalletConstants?.apiURl || '';
    const url = baseUrl + '/images/' + item;
    return item?.appimage?.includes('.svg') ? (
      <>
        <SvgUri width="24" height="24" uri={url} />
      </>
    ) : (
      <Image
        resizeMode="stretch"
        style={{width: 40, height: 40, borderRadius: 30}}
        source={{
          uri: url,
        }}
      />
    );
  };

  const redirecttoBrowser = () => {
    let saveUrl = '';
    if (
      new RegExp(
        '([a-zA-Z0-9]+://)?([a-zA-Z0-9_]+:[a-zA-Z0-9_]+@)?([a-zA-Z0-9.-]+\\.[A-Za-z]{2,4})(:[0-9]+)?(/.*)?',
      ).test(redirecturl)
    ) {
      saveUrl = redirecturl;
    } else {
      saveUrl = 'https://www.google.com/search?q=' + redirecturl;
    }
    const url = {name: 'name', url: saveUrl};
    openDappInBrowser(url);
  };

  const renderFooter = () => {
    return <View style={{marginBottom: 150}}></View>;
  };

  const renderTabs = ({item, index}) => {
    const isActive = tabIndex?.index == index;
    return (
      <AppTouchable
        onPress={() => {
          setTabIndex({
            index: index,
            label: item?.categoryName,
          });
          setCurrencyID(
            item?._id === ALL_CATEGORY_ID ? 'All' : item?._id,
          );
        }}
        style={{marginHorizontal: 6, borderRadius: 20, overflow: 'hidden'}}>
        {isActive ? (
          <LinearGradient
            colors={['#0133A0', '#0459BA', '#0774CC']}
            start={{x: 0, y: 0.5}}
            end={{x: 1, y: 0.5}}
            style={style.tabPillActive}>
            <Text style={style.tabTextActive}>{translateCategoryName(item.categoryName, t)}</Text>
          </LinearGradient>
        ) : (
          <View style={style.tabPill}>
            <Text style={style.tabText}>{translateCategoryName(item.categoryName, t)}</Text>
          </View>
        )}
      </AppTouchable>
    );
  };

  const renderItem = ({item, index}) => {
    return (
      <AppTouchable
        onPress={() => openDappInBrowser(item)}
        style={[style.dappCard, {flexDirection: rowDirection, overflow: 'hidden'}]}>
        <View style={style.dappIconWrap}>
          {formSvgUrl(WalletConstants.apiURl, item?.appimage)}
        </View>
        <View
          style={[
            style.dappTextWrap,
            {marginLeft: isRtl ? 0 : 10, marginRight: isRtl ? 10 : 0},
          ]}>
          <Text style={[style.dappTitle, {textAlign}]}>{item.title}</Text>
          <Text style={[style.dappDesc, {textAlign}]}>
            {translateDappDescription(item.title, item.description, t)}
          </Text>
        </View>
      </AppTouchable>
    );
  };

  const renderItemWithCategory = ({item}) => (
    <View style={style.sectionWrap}>
      <View style={[style.sectionHeader, {flexDirection: rowDirection}]}>
        <Text style={[style.categorys, {textAlign}]}>{translateCategoryName(item?.categoryName, t)}</Text>
        <Icon
          type={AppIcons.Feather}
          name={isRtl ? 'chevron-down' : 'chevron-up'}
          size={18}
          color={'#111827'}
        />
      </View>
      <FlatList
        data={item?.dapps}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        scrollEnabled={false}
      />
    </View>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      {/* <StatusBar
        barStyle={theme?.theme == 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      /> */}

      {/* <AppMainHeader name={'DApps'} leftImage={'backMain'} /> */}

      <View
        style={{
          flex: 1,
          backgroundColor: '#F5F7FA',
        }}>
        <KeyboardAwareScrollView
          style={{flex: 1}}
          scrollEnabled={true}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: isInBottomTab
              ? getTabBarClearance(insets)
              : insets.bottom + 24,
          }}>
      <AppMainHeader name={t('dapps.title')} leftImage={'backMain'} />

          <View style={{marginHorizontal: 12, marginTop: 10}}>
            <Searchbar
              placeholder={t('dapps.searchUrlPlaceholder')}
              style={{
                backgroundColor: '#FFFFFF',
                alignSelf: 'flex-start',
                fontSize: 14,
                elevation: 0,
                height: 45,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
              iconColor={'#6B7280'}
              placeholderTextColor={'#6B7280'}
              inputStyle={{
                color: '#111827',
                fontSize: 14,
                fontFamily: Fonts.Medium,
                textAlign,
              }}
              selectionColor={'#111827'}
              onChangeText={redirecturl => setUrl(redirecturl)}
              onSubmitEditing={redirecttoBrowser}
            />
          </View>
          <View
            style={{
              marginTop: 10,
              paddingVertical: 5,
              backgroundColor: '#EAF6FF',
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              marginHorizontal: 12,
            }}>
            <FlatList
              data={category}
              keyExtractor={(item, index) =>
                String(item?._id || item?.id || index)
              }
              horizontal={true}
              renderItem={renderTabs}
              showsHorizontalScrollIndicator={false}
            />
          </View>

          {listLoading ? (
            <View style={{marginHorizontal: 10, minHeight: 200, paddingTop: 24}}>
              <ActivityIndicator size="large" color={Colors.PRIMARY} />
            </View>
          ) : (
            <View>
              <FlatList
                data={Dapplist}
                renderItem={renderItemWithCategory}
                keyExtractor={(item, index) => index.toString()}
                ListFooterComponent={renderFooter}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                ListEmptyComponent={
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 24,
                      fontFamily: Fonts.Medium,
                      color: Colors.GREY,
                    }}>
                    {t('dapps.emptyList', {defaultValue: 'No DApps found'})}
                  </Text>
                }
              />
            </View>
          )}
        </KeyboardAwareScrollView>
      </View>
    </View>
  );
};

export default Dapp;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      marginTop: 20,
    },
    item: {
      backgroundColor: '#f9c2ff',
      padding: 30,
      marginVertical: 8,
      marginHorizontal: 16,
    },
    category: {
      fontSize: 16,
      fontFamily: Fonts.Bold,
      marginLeft: 16,
      color: theme.text,
    },
    categorys: {
      fontSize: 30 / 2,
      fontFamily: Fonts.Bold,
      color: '#1F2937',
    },
    customTopBar: {
      height: 52,
      backgroundColor: '#FFFFFF',
      marginHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#E5E7EB',
      paddingHorizontal: 12,
      marginTop: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    screenTitle: {
      fontFamily: Fonts.Bold,
      color: '#1D6FB8',
      fontSize: 18,
    },
    tabPill: {
      height: 36,
      paddingHorizontal: 20,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tabPillActive: {
      height: 36,
      paddingHorizontal: 20,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tabText: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: '#6B7280',
    },
    tabTextActive: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: '#FFFFFF',
    },
    sectionWrap: {
      marginHorizontal: 12,
      marginTop: 12,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
      paddingHorizontal: 4,
    },
    dappCard: {
      backgroundColor: '#F8FAFC',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#E2E8F0',
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: {width: 0, height: 3},
      elevation: 2,
    },
    dappIconWrap: {
      width: 58,
      height: 58,
      borderRadius: 14,
      backgroundColor: '#E8EDF3',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#DCE3EC',
    },
    dappTextWrap: {flex: 1, marginLeft: 10},
    dappTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 18,
      color: '#111827',
    },
    dappDesc: {
      marginTop: 2,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      lineHeight: 22,
      color: '#667085',
    },
  });
