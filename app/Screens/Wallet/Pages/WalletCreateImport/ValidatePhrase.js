import React, {useEffect, useMemo, useState} from 'react';
import {ScrollView, StyleSheet, Text, View, Pressable} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {useSelector, useDispatch} from 'react-redux';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {getWalletDetailsWithPhrase} from '../../../../BlockChainActions/Wallet';

const LOCKED_INDEXES = [];
const FALLBACK_WORDS = [
  'candy',
  'maple',
  'cake',
  'sugar',
  'pudding',
  'cream',
  'honey',
  'rich',
  'smooth',
  'crumble',
  'sweet',
  'treat',
];

const normalizeSeedPhrase = phrase =>
  String(phrase || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

const splitSeedPhrase = phrase =>
  normalizeSeedPhrase(phrase)
    .split(' ')
    .filter(Boolean);

const buildSeedChoices = words => {
  const cloned = [...words];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
};

export default function ValidatePhrase() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const phraseParam = route.params?.phrase ?? '';
  const seedDataFromRedux = useSelector(state => state.seedDataReducer.seedData);
  const walletList = useSelector(state => state.walletReducer.walletList);
  const defaultCurrency = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const seedWords = useMemo(() => {
    const wordsFromParam = splitSeedPhrase(phraseParam);
    if (wordsFromParam.length) {
      return wordsFromParam;
    }
    if (!isEmpty(seedDataFromRedux) && seedDataFromRedux?.length) {
      return seedDataFromRedux.map(item => item?.value).filter(Boolean);
    }
    return FALLBACK_WORDS;
  }, [phraseParam, seedDataFromRedux]);
  const choices = useMemo(() => buildSeedChoices(seedWords), [seedWords]);
  const [slots, setSlots] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSlots(
      seedWords.map((word, idx) =>
        LOCKED_INDEXES.includes(idx) ? word : null,
      ),
    );
  }, [seedWords]);

  const usedWords = useMemo(() => slots.filter(Boolean), [slots]);
  const slotRows = useMemo(() => {
    const rows = [];
    for (let i = 0; i < slots.length; i += 3) rows.push(slots.slice(i, i + 3));
    return rows;
  }, [slots]);
  const isComplete = slots.every(Boolean);
  const isCorrect =
    isComplete && slots.every((word, idx) => word === seedWords[idx]);

  const addWordToNextSlot = (word) => {
    if (usedWords.includes(word)) return;
    setSlots((prev) => {
      const next = [...prev];
      const insertIndex = next.findIndex(
        (v, i) => v === null && !LOCKED_INDEXES.includes(i),
      );
      if (insertIndex === -1) return prev;
      next[insertIndex] = word;
      return next;
    });
  };

  const removeWordFromSlot = (idx) => {
    if (LOCKED_INDEXES.includes(idx)) return;
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
  };

  const seedvalidateMultiCoin = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const confirmedPhrase = slots.join(' ');
      const {data, status} = await getWalletDetailsWithPhrase(
        confirmedPhrase,
        '',
        '',
        defaultCurrency?.symbol,
        `Multi Coin Wallet ${walletList?.length + 1}`,
      );
      if (status) {
        if (walletList?.length) {
          dispatch(addWallet([...walletList, data]));
        } else {
          dispatch(addWallet([data]));
        }
        dispatch(setWalletIndex(walletList?.length));
        dispatch(selectedCurrencyList(data));
        dispatch(
          setTransactionStatus({
            msg: 'Wallet Created Successfully.',
          }),
        );
        navigation.navigate('WalletHome');
      }
    } catch (e) {
      alert('Something went wrong!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.back} onPress={() => navigation.goBack()}>
          ←
        </Text>
        <Text style={styles.headerSpacer}> </Text>
        <Text style={styles.info}>i</Text>
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 24 + insets.bottom },
        ]}
      >
        <Text style={styles.title}>Confirm Secret Recovery Word</Text>
        <Text style={styles.helper}>Type your secret recovery word</Text>

        <View style={styles.slotsWrap}>
          {slotRows.map((row, rowIndex) => (
            <View style={styles.row} key={`row-${rowIndex}`}>
              {row.map((word, colIndex) => {
                const absoluteIndex = rowIndex * 3 + colIndex;
                return (
                  <Pressable
                    key={`slot-${absoluteIndex}`}
                    style={[
                      styles.emptyChip,
                      word && styles.selectedChip,
                      LOCKED_INDEXES.includes(absoluteIndex) &&
                        styles.lockedChip,
                    ]}
                    onPress={() => removeWordFromSlot(absoluteIndex)}
                  >
                    {word ? (
                      <Text style={styles.selectedText}>
                        {absoluteIndex + 1}. {word}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <Text
          style={[
            styles.stateText,
            isComplete
              ? isCorrect
                ? styles.good
                : styles.bad
              : styles.pending,
          ]}
        >
          {isComplete
            ? isCorrect
              ? "Perfect order"
              : "Wrong order, tap selected words to fix"
            : "Tap a word below to fill empty slots"}
        </Text>

        <View style={styles.choiceWrap}>
          {choices.map((c) => (
            <Pressable
              key={c}
              style={[
                styles.choiceChip,
                usedWords.includes(c) && styles.choiceChipDisabled,
              ]}
              onPress={() => addWordToNextSlot(c)}
            >
              <Text style={styles.choiceText}>{c}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={styles.bottomDivider} />
      <View style={[styles.btnWrap, {marginBottom: 12 + insets.bottom}]}>
        <Pressable
          style={[
            styles.confirmBtn,
            (!isCorrect || isSubmitting) && styles.disabledButtonWrap,
          ]}
          onPress={seedvalidateMultiCoin}
          disabled={!isCorrect || isSubmitting}>
          <Text style={styles.confirmBtnText}>
            {isSubmitting ? 'Please wait...' : 'Confirmation'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F3F4F6'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 4,
  },
  back: {width: 24, fontSize: 22, color: '#111827'},
  headerSpacer: {flex: 1},
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
    textAlign: 'center',
    marginTop: 20,
  },
  info: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#7B8190',
    textAlign: 'center',
    color: '#7B8190',
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 8,
  },
  content: {paddingHorizontal: 16, paddingBottom: 120},
  helper: {
    color: '#9CA3AF',
    fontSize: 14,
    marginBottom: 20,
    marginTop: 10,
    textAlign: 'center',
  },
  slotsWrap: {minHeight: 238},
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  selectedChip: {
    width: '31.8%',
    height: 36,
    backgroundColor: '#F7F8FA',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedChip: {
    borderColor: '#D8E3FF',
    backgroundColor: '#EEF3FF',
  },
  selectedText: {fontSize: 12, color: '#111827'},
  emptyChip: {
    width: '31.8%',
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F7F8FA',
  },
  choiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  choiceChip: {
    borderWidth: 1,
    borderColor: '#D8DCE4',
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 13,
    marginBottom: 10,
    minWidth: '23%',
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
  },
  choiceChipDisabled: {
    backgroundColor: '#ECEFF4',
    borderColor: '#ECEFF4',
    opacity: 0.65,
  },
  choiceText: {fontSize: 12, color: '#111827'},
  stateText: {
    marginTop: 2,
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  pending: {color: '#6B7280'},
  good: {color: '#0F9D58'},
  bad: {color: '#D14343'},
  bottomDivider: {
    // borderTopWidth: 1,
    // borderTopColor: "#D2D6E0",
  },
  disabledButtonWrap: {opacity: 0.55},
  btnWrap: {
    marginHorizontal: 18,
  },
  confirmBtn: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#0459BA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
