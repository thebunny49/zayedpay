import React, {Component} from 'react';
import {View, Text, TouchableOpacity, Linking, StyleSheet} from 'react-native';
import PropTypes from 'prop-types';
import Web3 from 'web3';
import BigNumber from 'bignumber.js';
import _ from 'lodash';

import BaseModal from './base';
import common from '../common';
import {Fonts} from '../../../../assets/Fonts/Fonts';

export default class Contract extends Component {
  onToAddressPressed = toAddress => {
    console.log('onToAddressPressed');
    const {txData} = this.props;
    const {network} = txData;
    const url = common.getAddressUrl2(network, toAddress);
    Linking.openURL(url);
  };

  getParamsView = params => {
    const paramsView = [];
    _.forEach(params, (param, key) => {
      const {type, value} = param;
      paramsView.push(
        <View style={styles.line} key={key}>
          <Text style={styles.lineTitle}>{`page.wallet.walletconnect.${
            key && key.toLocaleLowerCase()
          }`}</Text>
          {type === 'address' ? (
            <TouchableOpacity
              style={styles.toAddressLink}
              onPress={() => this.onToAddressPressed(value)}>
              <Text style={[styles.lineValue, styles.addressLineValue]}>
                {value}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.lineValue}>{value}</Text>
          )}
        </View>,
      );
    });

    return paramsView;
  };

  render() {
    const {txData, dappUrl, cancelPress, confirmPress, abiInputData} =
      this.props;
    const {from, to, gasLimit, gasPrice, data} = txData;
    const gasLimitNumber = new BigNumber(gasLimit);
    const gasPriceNumber = new BigNumber(gasPrice);
    const feeWei = gasLimitNumber.multipliedBy(gasPriceNumber).toString();
    const fee = Web3.utils.fromWei(feeWei, 'ether');
    return (
      <BaseModal
        title={'Approve Smart Contract Call'}
        description={
          'By clicking on Confirm, you agree to sign the smart contract call originated from ' +
          dappUrl
        }
        content={
          <>
            {_.isEmpty(abiInputData) ? (
              <>
                <View style={styles.line}>
                  <Text style={styles.lineTitle}>Contract</Text>
                  <TouchableOpacity
                    style={styles.toAddressLink}
                    onPress={() => this.onToAddressPressed(to)}>
                    <Text style={[styles.lineValue, styles.addressLineValue]}>
                      {to}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.line}>
                  <Text style={styles.lineTitle}>From</Text>
                  <TouchableOpacity
                    style={styles.toAddressLink}
                    onPress={() => this.onToAddressPressed(from)}>
                    <Text style={[styles.lineValue, styles.addressLineValue]}>
                      {from}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.line}>
                  <Text style={styles.lineTitle}>To</Text>
                  <TouchableOpacity
                    style={styles.toAddressLink}
                    onPress={() => this.onToAddressPressed(to)}>
                    <Text style={[styles.lineValue, styles.addressLineValue]}>
                      {to}
                    </Text>
                  </TouchableOpacity>
                </View>
                {/* <View style={styles.line}>
                  <Text style={styles.lineTitle}>Data</Text>
                  <Text style={styles.lineValue}>
                    {common.ellipsisString(data, 15)}
                  </Text>
                </View> */}
              </>
            ) : (
              <>
                {_.isEmpty(abiInputData.params.Contract) && (
                  <View style={styles.line}>
                    <Text style={styles.lineTitle}>Contract</Text>
                    <TouchableOpacity
                      style={styles.toAddressLink}
                      onPress={() => this.onToAddressPressed(to)}>
                      <Text style={[styles.lineValue, styles.addressLineValue]}>
                        {to}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                {abiInputData.method !== null && (
                  <View style={styles.line}>
                    <Text style={styles.lineTitle}>Method</Text>
                    <Text style={styles.lineValue}>{abiInputData.method}</Text>
                  </View>
                )}
                {_.isEmpty(abiInputData.params.From) && (
                  <View style={styles.line}>
                    <Text style={styles.lineTitle}>From</Text>
                    <TouchableOpacity
                      style={styles.toAddressLink}
                      onPress={() => this.onToAddressPressed(from)}>
                      <Text style={[styles.lineValue, styles.addressLineValue]}>
                        {from}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                {this.getParamsView(abiInputData.params)}
              </>
            )}

            {/* <View style={styles.line}>
              <Text style={styles.lineTitle}>MinerFee</Text>
              <Text style={styles.lineValue}>{`${Number(fee).toFixed(
                6
              )} RBTC`}</Text>
            </View> */}
          </>
        }
        confirmPress={confirmPress}
        cancelPress={cancelPress}
        modalType={'Confirmation'}
      />
    );
  }
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  lineTitle: {
    color: '#000000',
    fontSize: 15,
    fontFamily: Fonts.Bold,
  },
  lineValue: {
    color: 'grey',
    fontSize: 15,
    width: '60%',
    textAlign: 'right',
    fontFamily: Fonts.Bold,
  },
  toAddressLink: {
    width: '60%',
    alignSelf: 'flex-end',
  },
  addressLineValue: {
    width: '100%',
    color: 'grey',
    fontSize: 13,
  },
});

Contract.propTypes = {
  dappUrl: PropTypes.string.isRequired,
  txData: PropTypes.shape({
    value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    data: PropTypes.string,
    from: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
    gasLimit: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    gasPrice: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    network: PropTypes.string,
  }).isRequired,
  abiInputData: PropTypes.shape({
    method: PropTypes.string,
    params: {
      From: PropTypes.string,
      Contract: PropTypes.string,
    },
  }),
  confirmPress: PropTypes.func.isRequired,
  cancelPress: PropTypes.func.isRequired,
};

Contract.defaultProps = {
  abiInputData: null,
};
