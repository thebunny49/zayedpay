import Toast from 'react-native-simple-toast';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {checkNumRegex} from '../../../../Global/Helper/regex';
import {
  isValidAddress,
  isValidQueryAddress,
} from '../../../../BlockChainActions/Wallet';
const Regix = /\S+@\S+\.\S+/;

export async function transferValidate(
  amount,
  balance,
  fromAddress,
  toAddress,
  tokenType,
  fee_amount,
) {
  const finalAmt = parseFloat(amount) + parseFloat(fee_amount);
  console.log(finalAmt, 'finalAmt', amount, 'amount', fee_amount, 'fee_amount');
  // console.log(
  //   'finalAmt',
  //   fee_amount,
  //   'balance',
  //   balance,
  //   finalAmt,
  //   'finalAmt+++',
  // );

  let isValid = true;

  const isAddressValid = await isValidAddress(toAddress, tokenType);
  if (isEmpty(toAddress)) {
    Toast.show('Enter To Address', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (
    (!isEmpty(fromAddress) &&
      !isEmpty(toAddress) &&
      fromAddress?.toLowerCase() == toAddress?.toLowerCase()) ||
    !isAddressValid
  ) {
    Toast.show('Invalid To Address', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (isEmpty(parseFloat(amount))) {
    Toast.show('Please Enter amount', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (parseFloat(amount) <= 0) {
    Toast.show('Please Enter a valid amount.', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (!checkNumRegex.test(amount)) {
    Toast.show('Amount must be a number', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (amount == 0 || amount == '0') {
    Toast.show('Please Enter a valid amount.', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else if (!isEmpty(amount) && finalAmt > balance) {
    Toast.show('Check your balance', Toast.SHORT, Toast.TOP);
    isValid = false;
  } else {
    isValid = true;
  }

  return {isValid};
}
