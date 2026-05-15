'use strict';
import {Dimensions} from 'react-native';
import isEmpty from './isEmpty';

export function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function compareArrayOrder(mainArray, subArray) {
  if (subArray.length > mainArray.length) {
    return false;
  }

  for (let i = 0; i <= mainArray.length - subArray.length; i++) {
    let isSubset = true;

    for (let j = 0; j < subArray.length; j++) {
      if (mainArray[i + j].id !== subArray[j].id) {
        isSubset = false;
        break;
      }
    }

    if (isSubset) {
      return true;
    }
  }

  return false;
}

export function addValuestoArrofObj(array1, array2) {
  let matchCurrency;
  let resultArray;
  if (!isEmpty(array2[0]?.mnemonic) && array2[0]?.walletType != 'singlecoin') {
    resultArray = array1.map(item1 => {
      matchCurrency =
        item1.contractAddress == ''
          ? array2.find(item2 => item2.currencySymbol === item1.currencySymbol)
          : array2.find(
              item2 => item2.contractAddress === item1.contractAddress,
            );

      if (matchCurrency) {
        return {
          ...item1,
          mnemonic: matchCurrency?.mnemonic,
          privKey: matchCurrency?.privKey,
          walletaddress: matchCurrency?.walletaddress,
          enabledStatus: matchCurrency?.enabledStatus,
          isCustomToken: matchCurrency?.isCustomToken,
          imgUrl: item1?.imgUrl || matchCurrency?.imgUrl,
          capId: item1?.capId ?? matchCurrency?.capId,
        };
      } else {
        return item1;
      }
    });
  } else {
    let filterArr = array2.filter(obj1 =>
      array1.some(
        obj2 =>
          obj2.currencySymbol === obj1.currencySymbol &&
          obj2.contractAddress === obj1.contractAddress,
      ),
    );

    resultArray = filterArr.map(item1 => {
      matchCurrency =
        item1.contractAddress == ''
          ? array2.find(item2 => item2.currency === item1.currencySymbol)
          : array2.find(
              item2 => item2.contractAddress === item1.contractAddress,
            );

      if (matchCurrency) {
        return {
          ...item1,
          mnemonic: matchCurrency?.mnemonic,
          privKey: matchCurrency?.privKey,
          walletaddress: matchCurrency?.walletaddress,
          enabledStatus: matchCurrency?.enabledStatus,
          isCustomToken: matchCurrency?.isCustomToken,
          imgUrl: item1?.imgUrl || matchCurrency?.imgUrl,
          capId: item1?.capId ?? matchCurrency?.capId,
        };
      } else {
        return item1;
      }
    });
  }
  return resultArray;
}
export function addValuestoArrofObjs(array1, array2) {
  let matchCurrency;
  let resultArray;
  if (!isEmpty(array2[0]?.mnemonic) && array2[0]?.walletType != 'singlecoin') {
    resultArray = array1.map(item1 => {
      matchCurrency =
        item1.contractAddress == ''
          ? array2.find(item2 => item2.currencySymbol === item1.currencySymbol)
          : array2.find(
              item2 => item2.contractAddress === item1.contractAddress,
            );

      if (matchCurrency) {
        return {
          ...item1,
          mnemonic: matchCurrency?.mnemonic,
          privKey: matchCurrency?.privKey,
          walletaddress: matchCurrency?.walletaddress,
          enabledStatus: matchCurrency?.enabledStatus,
          isCustomToken: matchCurrency?.isCustomToken,
          imgUrl: item1?.imgUrl || matchCurrency?.imgUrl,
          capId: item1?.capId ?? matchCurrency?.capId,
          fiatVal: matchCurrency?.fiatVal,
          balance: matchCurrency?.balance,
        };
      } else {
        return item1;
      }
    });
  } else {
    let filterArr = array2.filter(obj1 =>
      array1.some(
        obj2 =>
          obj2.currencySymbol === obj1.currencySymbol &&
          obj2.contractAddress === obj1.contractAddress,
      ),
    );

    resultArray = filterArr.map(item1 => {
      matchCurrency =
        item1.contractAddress == ''
          ? array2.find(item2 => item2.currency === item1.currencySymbol)
          : array2.find(
              item2 => item2.contractAddress === item1.contractAddress,
            );

      if (matchCurrency) {
        return {
          ...item1,
          mnemonic: matchCurrency?.mnemonic,
          privKey: matchCurrency?.privKey,
          walletaddress: matchCurrency?.walletaddress,
          enabledStatus: matchCurrency?.enabledStatus,
          isCustomToken: matchCurrency?.isCustomToken,
          imgUrl: item1?.imgUrl || matchCurrency?.imgUrl,
          capId: item1?.capId ?? matchCurrency?.capId,
          fiatVal: matchCurrency?.fiatVal,
          balance: matchCurrency?.balance,
        };
      } else {
        return item1;
      }
    });
  }
  return resultArray;
}

export function updateArrValuePosition(value, oldIndex, updatedIndex) {
  const updatedArr = [...value];
  const movedObject = updatedArr?.splice(oldIndex, 1)[0];
  updatedArr?.splice(updatedIndex, 0, movedObject);
  return updatedArr;
}

export function updateObjectProperty(
  array,
  arrayIndex,
  objectIndex,
  propertyToUpdate,
  newValue,
) {
  return array.map((innerArray, i) => {
    if (i === arrayIndex) {
      return innerArray.map((obj, j) => {
        if (j === objectIndex) {
          return {
            ...obj,
            [propertyToUpdate]: newValue,
          };
        }
        return obj;
      });
    }
    return innerArray;
  });
}

export function updateInnerArray(arrayOfArrays, indexToUpdate, newArray) {
  return arrayOfArrays.map((innerArray, index) => {
    if (index === indexToUpdate) {
      return newArray;
    }
    return innerArray;
  });
}

export function checkArraysEqual(arr1, arr2) {
  if (arr1.length !== arr2.length) {
    return false;
  }
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) {
      return false;
    }
  }
  return true;
}

export function deleteObjectFromArray(arrayOfArrays, objectId) {
  return arrayOfArrays.map(innerArray =>
    innerArray.filter(obj => obj._id !== objectId),
  );
}

export const SIZES = {
  font: 13,
  fontMd: 12,
  fontSm: 12,
  fontXs: 10,
  fontLg: 15,
  radius: 10,
  container: 800,
  inputRadius: 15,

  //Font Sizes
  h1: 40,
  h2: 28,
  h3: 24,
  h4: 20,
  h5: 18,
  h6: 16,

  //App dimensions
  windowWidth,
  windowHeight,
};
export const windowWidth = Dimensions.get('window').width;
export const windowHeight = Dimensions.get('window').height;

export const toFixedDown = (item, type = 2) => {
  try {
    if (!isEmpty(item) && !isNaN(item)) {
      item = parseFloat(item);
      let decReg = new RegExp('(\\d+\\.\\d{' + type + '})(\\d)'),
        m = item.toString().match(decReg);
      return m ? parseFloat(m[1]) : item.valueOf();
    }
    return '';
  } catch (err) {
    return '';
  }
};
export const formatNumber = async (num, defaultFixed) => {
  try {
    if (defaultFixed && parseInt(defaultFixed) > 0) {
      defaultFixed = parseInt(defaultFixed);
    } else {
      defaultFixed = 5;
    }
    var numval = num.toString();
    numval = await convert(numval);

    var chkDeci = numval.split('.');
    var returnNum = num;
    if (chkDeci.length == 2) {
      if (defaultFixed < chkDeci[1].length) {
        returnNum = await toFixedWithoutRound(numval, defaultFixed);
      } else {
        var fix = chkDeci[1].length;
        returnNum = await toFixedWithoutRound(numval, fix);
      }
    }

    return !isNaN(returnNum) ? parseFloat(returnNum) : 0;
  } catch (err) {
    return '';
  }
};
