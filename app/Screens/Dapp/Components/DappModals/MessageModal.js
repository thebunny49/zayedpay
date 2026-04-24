import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import PropTypes from "prop-types";
import BaseModal from "./base";

export default function MessageModal({
  message,
  dappUrl,
  cancelPress,
  confirmPress,
}) {
  return (
    <BaseModal
      title={"Approve Message Signing"}
      description={
        "By clicking on Confirm, you agree to sign the message originated from %" +
        dappUrl
      }
      content={
        <>
          <View style={styles.line}>
            <Text style={styles.lineTitle}>Message</Text>
            <ScrollView style={styles.scroll}>
              <Text style={styles.lineValue}>{message}</Text>
            </ScrollView>
          </View>
        </>
      }
      confirmPress={confirmPress}
      cancelPress={cancelPress}
      modalType={"Confirmation"}
    />
  );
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
    textAlign: "right",
  },
  scroll: {
    width: "60%",
    padding: 5,
    maxHeight: 200,
  },
});

MessageModal.propTypes = {
  dappUrl: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmPress: PropTypes.func.isRequired,
  cancelPress: PropTypes.func.isRequired,
};
