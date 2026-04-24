import React, { Component } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from "react-native";
import PropTypes from "prop-types";
import Web3 from "web3";
import BigNumber from "bignumber.js";
import _ from "lodash";

import BaseModal from "./base";
import common from "../common";

export default class TransactionModal extends Component {
  onToAddressPressed = (toAddress) => {
    const url = common.getAddressUrl2(toAddress);
    Linking.openURL(url);
  };

  render() {
    const { txData, dappUrl, cancelPress, confirmPress } = this.props;
    const { value, from, to, data, gasLimit, gasPrice } = txData;
    const stringValue = new BigNumber(value).toString();
    const amount = value ? Web3.utils.fromWei(stringValue, "ether") : "0";
    const gasLimitNumber = new BigNumber(gasLimit);
    const gasPriceNumber = new BigNumber(gasPrice);
    const feeWei = gasLimitNumber.multipliedBy(gasPriceNumber).toString();
    const fee = Web3.utils.fromWei(feeWei, "ether");
    return (
      <BaseModal
        title={"page.wallet.walletconnect.approveTransaction"}
        description={
          "page.wallet.walletconnect.approveTransactionDesc" + dappUrl
        }
        content={
          <>
            <View style={styles.line}>
              <Text style={styles.lineTitle}>
                {"page.wallet.walletconnect.amount"}
              </Text>
              <Text style={styles.lineValue}>{`${amount} RBTC`}</Text>
            </View>
            <View style={styles.line}>
              <Text style={styles.lineTitle}>
                {"page.wallet.walletconnect.from"}
              </Text>
              <TouchableOpacity
                style={styles.toAddressLink}
                onPress={() => this.onToAddressPressed(from)}
              >
                <Text style={[styles.lineValue, styles.addressLineValue]}>
                  {from}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.line}>
              <Text style={styles.lineTitle}>
                {"page.wallet.walletconnect.to"}
              </Text>
              <TouchableOpacity
                style={styles.toAddressLink}
                onPress={() => this.onToAddressPressed(to)}
              >
                <Text style={[styles.lineValue, styles.addressLineValue]}>
                  {to}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.line}>
              <Text style={styles.lineTitle}>
                {"page.wallet.walletconnect.minerFee"}
              </Text>
              <Text style={styles.lineValue}>{`${Number(fee).toFixed(
                6
              )} RBTC`}</Text>
            </View>

            {!_.isEmpty(data) && (
              <View style={styles.line}>
                <Text style={styles.lineTitle}>
                  {"page.wallet.walletconnect.data"}
                </Text>
                <Text style={styles.lineValue}>
                  {common.ellipsisString(data, 15)}
                </Text>
              </View>
            )}
          </>
        }
        confirmPress={confirmPress}
        cancelPress={cancelPress}
        modalType={"Confirmation"}
      />
    );
  }
}

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  lineTitle: {
    color: "#000000",
    fontSize: 15,
  },
  lineValue: {
    color: "grey",
    fontSize: 15,
    width: "60%",
    textAlign: "right",
  },
  toAddressLink: {
    width: "60%",
    alignSelf: "flex-end",
  },
  addressLineValue: {
    width: "100%",
    color: "grey",
    fontSize: 13,
  },
});

TransactionModal.propTypes = {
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
  confirmPress: PropTypes.func.isRequired,
  cancelPress: PropTypes.func.isRequired,
};
