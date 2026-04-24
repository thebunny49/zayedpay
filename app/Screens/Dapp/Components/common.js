import Web3 from 'web3';
import BigNumber from 'bignumber.js';

const common = {
  async isContractAddress(address, chainId) {
    return new Promise((resolve, reject) => {
      const testNetBsc = 'https://data-seed-prebsc-1-s3.binance.org:8545';
      const bscRpc = 'https://rpc-bsc.bnb48.club';
      const ethRpc = 'https://eth.llamarpc.com';
      const rpcUrl = global.type == 'BSC' ? bscRpc : ethRpc;
      const web3 = new Web3(rpcUrl);
      web3.eth
        .getCode(address)
        .then(code => {
          if (code !== '0x00' || code !== '0x0' || code !== '0x') {
            resolve(true);
          } else {
            resolve(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  },

  /**
   * uppercase first letter in letters
   * For Example
   * letters = 'onoznxiu123Z', returns 'Onoznxiu123Z'
   * letters = '_onoznxiu123Z', returns 'Onoznxiu123Z'
   * @param {*} letters
   */
  uppercaseFirstLetter(letters) {
    if (letters[0] !== '_') {
      return letters.charAt(0).toUpperCase() + letters.slice(1);
    }
    return letters.charAt(1).toUpperCase() + letters.slice(2);
  },

  /**
   * convertUnitToCoinAmount, if unitNumber is nil, return null
   * @param {*} symbol
   * @param {*} unitNumber
   * @param {*} precision
   */
  convertUnitToCoinAmount(symbol, unitNumber, precision = 18) {
    if (_.isNil(unitNumber)) {
      return null;
    }
    return symbol === 'BTC'
      ? common.satoshiToBtc(unitNumber)
      : common.weiToCoin(unitNumber, precision);
  },

  /**
   * Check the number is positive infinity or not
   * @param {*} number
   */
  isPositiveInfinity(number) {
    const maxNumber = 2 ** 256 - 1;
    let convertNumber = number;
    if (BigNumber.isBigNumber(number)) {
      convertNumber = number.toNumber();
    } else if (typeof number === 'string') {
      convertNumber = Number(number);
    }
    return _.isNumber(convertNumber) && convertNumber >= maxNumber;
  },

  //
  formatContractABIInputData(inputData, symbol) {
    if (!inputData || !inputData.method) {
      return null;
    }
    const {inputs, names, types, method} = inputData;
    const params = {};
    _.forEach(inputs, (inputValue, index) => {
      const key = this.uppercaseFirstLetter(names[index]);
      const type = types[index];
      let value = inputValue;
      // Address display the whole address
      if (type === 'address') {
        value = inputValue.startsWith('0x') ? inputValue : `0x${inputValue}`;
      } else if (type === 'uint256') {
        if (key === 'Value' || key === 'Amount') {
          const unitAmount = new BigNumber(inputValue.toString());
          const isPositiveInfinity = this.isPositiveInfinity(unitAmount);
          const amount = isPositiveInfinity
            ? 'page.dapp.infinitePositiveNumber'
            : this.convertUnitToCoinAmount(symbol, unitAmount);
          value = `${amount} ${symbol}`;
        } else {
          value = inputValue.toString();
        }
      }
      params[key] = {
        type,
        value,
      };
    });

    return {
      method: this.uppercaseFirstLetter(method),
      params,
    };
  },

  /**
   * getAddressUrl, returns transaction url
   * @param {*} symbol, coin symbol
   * @param {*} type, coin network type
   * @param {*} hash, transaction hash
   */
  getAddressUrl(type) {
    console.log('type from getAddressUrl', type);
    let address = 'https://bscscan.com/address'; //need to change
    let url = address[type];
    console.log('url from getaddress', url);
    // BTC has / suffix, RSK does not.
    // For example:
    // BTC, https://live.blockcypher.com/btc-testnet/tx/5c1d076fd99db0313722afdfc4d16221c4f3429cdad2410f6056f5357f569533/
    // RSK, https://explorer.rsk.co/tx/0x1b62fedd34d6d27955997be55703285d004b77d38f345ed0d99f291fcef64358
    url = `${url}/${address}`;
    console.log('url from getaddress2', url);
    return url;
  },

  getAddressUrl2(address) {
    let fullType = 'https://bscscan.com/address'; //need to change
    let url = fullType;
    // BTC has / suffix, RSK does not.
    // For example:
    // BTC, https://live.blockcypher.com/btc-testnet/tx/5c1d076fd99db0313722afdfc4d16221c4f3429cdad2410f6056f5357f569533/
    // RSK, https://explorer.rsk.co/tx/0x1b62fedd34d6d27955997be55703285d004b77d38f345ed0d99f291fcef64358
    url = `${url}/${address}`;
    return url;
  },
  /**
   * Ellipsis a string
   * For Example, string = '12aushd9123niasuhdu123', showLength = 6, return '12aush...hdu123'
   * @param {*} string, a string value
   * @param {*} showLength, the length of shown characters at the start and the end
   */
  ellipsisString(string, showLength) {
    if (!string) {
      return '';
    }
    const {length} = string;
    if (length <= showLength * 2) {
      return string;
    }
    return `${string.slice(0, showLength)}...${string.slice(
      length - showLength,
      length,
    )}`;
  },
};

export default common;
