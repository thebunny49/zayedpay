import { StyleSheet } from "react-native";
import { Colors } from "../../utils/Colors";
import { Fonts } from "../../utils/Fonts";

//for alert styles
export const customAlertRecoveryPhrase = {
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: 5,
  },
  title: {
    color: Colors.PRIMARY,
    fontSize: 20,
    fontFamily: Fonts.Bold,
  },
  message: {
    color: Colors.BLACK,
    fontSize: 18,
    fontFamily: Fonts.Regular,
  },
  buttonConfirm: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 5,
  },
  textButtonConfirm: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
};

export const customAlertConfirmPhrase = {
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: 5,
  },
  title: {
    color: "red",
    fontSize: 20,
    fontFamily: Fonts.Bold,
  },
  message: {
    color: Colors.BLACK,
    fontSize: 18,
    fontFamily: Fonts.Regular,
  },
  textButtonConfirm: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  buttonConfirm: {
    backgroundColor: "red",
    borderRadius: 5,
  },
};
export const paymentsuccessAlert = {
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: 5,
  },
  title: {
    color: "green",
    fontSize: 20,
    fontFamily: Fonts.Bold,
  },
  message: {
    color: Colors.BLACK,
    fontSize: 18,
    fontFamily: Fonts.Regular,
  },
  textButtonConfirm: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  buttonConfirm: {
    backgroundColor: "green",
    borderRadius: 5,
  },
};
///////

export const Styles = StyleSheet.create({
  smallFont: {
    fontSize: 12,
    fontFamily: Fonts.Regular,
  },
  mediumFont: {
    fontSize: 14,
    fontFamily: Fonts.Medium,
  },
  largeFont: {
    fontSize: 16,
    fontFamily: Fonts.Bold,
  },
  amountFont: {
    fontSize: 30,
    fontFamily: Fonts.Medium,
    color: Colors.WHITE,
    alignSelf: "center",
  },
  walletName: {
    fontSize: 18,
    fontFamily: Fonts.Regular,
    color: Colors.WHITE,
    alignSelf: "center",
    marginTop: 10,
  },
  noAssets: {
    fontSize: 16,
    fontFamily: Fonts.Regular,
    color: "grey",
  },
  buyTxt: {
    fontSize: 12,
    fontFamily: Fonts.Bold,
    color: Colors.PRIMARY,
    marginTop: "40%",
  },
  availableCoinsView: {
    width: "100%",
    height: "100%",
    alignItems: "center",
  },
  availableCoinCol: {
    alignItems: "center",
    marginTop: "60%",
  },
  search_send_input: {
    fontSize: 18,
    padding: 5,
    alignSelf: "center",
    padding: 10,
  },
  MainContainer: {
    justifyContent: "center",
    margin: 5,
    marginTop: 18,
    height: 800,
  },
  imgCol: {
    width: 80,
    marginTop: 5,
  },
  imgColName: {
    width: 100,
    marginTop: 5,
  },
  search_send_container: {
    height: 50,
    width: "100%",
    alignSelf: "center",
  },
  nocoinImg: {
    width: 80,
    height: 80,
  },
  homeIcons: {
    padding: 15,
    paddingLeft: "14%",
  },
  typeAmountFont: {
    fontSize: 18,
    fontFamily: Fonts.Regular,
    color: Colors.WHITE,
  },
  amountContainer: {
    padding: "6%",
    //marginTop: "5%",
    justifyContent: "center",
  },
  walletType: {
    fontSize: 16,
    width: "100%",
    textAlign: "right",
    fontFamily: Fonts.Bold,
  },
  currencyType: {
    fontSize: 18,
    width: "100%",
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  typeName: {
    fontSize: 16,
    fontFamily: Fonts.Bold,
    right: 30,
  },
  totalTxt: {
    fontSize: 13,
    color: "grey",
    fontFamily: Fonts.Regular,
    right: 30,
  },
  totalAmountTxt: {
    fontSize: 13,
    color: "grey",
    textAlign: "right",
    fontFamily: Fonts.Bold,
  },
  enableTxtStyle: {
    fontFamily: Fonts.Bold,
    marginTop: 10,
    fontSize: 15,
    paddingLeft: 10,
    color: Colors.BLACK,
  },
  homeRow: {
    padding: "3%",
  },
  homeView: {
    padding: "2%",
  },
  discountTxt: {
    fontSize: 13,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
    marginTop: "30%",
    right: 30,
  },
  walletListsContainer: {
    justifyContent: "space-between",
    padding: 10,
    flex: 1,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  headerStyle: {
    backgroundColor: Colors.WHITE,
    justifyContent: "space-around",
    flexDirection: "row",
    alignItems: "center",
    borderColor: "white",
    borderWidth: 0.2,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  darkTxt: {
    alignSelf: "center",
    fontSize: 10,
    fontFamily: Fonts.Regular,
  },
  lightTxt: {
    alignSelf: "center",
    fontSize: 10,
    fontFamily: Fonts.Regular,
  },
  addressHeaderStyle: {
    backgroundColor: Colors.WHITE,
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  addressHeadertxt: {
    fontSize: 18,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
    marginTop: 15,
    marginRight: 30,
  },
  addressHeader: {
    alignSelf: "center",
  },
  addressButton: {
    borderRadius: 20,
    height: 45,
    width: "50%",
    backgroundColor: "#4F99F0",
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  importButton: {
    borderRadius: 20,
    height: 45,
    width: "80%",
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  bussinessCard: {
    width: "100%",
    height: "120%",
    alignSelf: "center",
    padding: 10,
    marginTop: "10%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  saveBtn: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
  },
  addressContent: {
    width: "100%",
    height: 530,
    backgroundColor: Colors.WHITE,
    padding: 10,
    marginTop: "10%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  width_20: {
    width: 20,
  },
  width_30: {
    width: 30,
  },
  width_50: {
    width: "50%",
  },
  fontSize_16: {
    fontSize: 16,
    fontFamily: Fonts.Regular,
  },
  addAddressDescription: {
    fontSize: 16,
    color: "grey",
    fontFamily: Fonts.Regular,
  },
  addressLists: {
    padding: "2%",
    marginTop: "5%",
  },
  padding_3: {
    padding: "3%",
  },
  padding_20: {
    padding: 20,
  },
  width_15: {
    width: "20%",
  },
  width_80: {
    width: "80%",
  },
  marginTop_12: {
    marginTop: "12%",
  },
  marginTop_10: {
    marginTop: 10,
  },
  marginTop_20: {
    marginTop: 20,
  },
  marginTop_30: {
    marginTop: 30,
  },
  addressHistoryTxt: {
    fontFamily: Fonts.Bold,
    marginTop: 10,
    fontSize: 15,
    paddingLeft: 10,
  },
  confirmSendBtn: {
    borderRadius: 20,
    height: 45,
    width: "50%",
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  transferBtn: {
    borderRadius: 20,
    height: 45,
    width: "80%",
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  rotateImg2: {
    transform: [{ rotate: "270deg" }],
  },
  transferInput: {
    fontFamily: Fonts.Bold,
  },
  walletLab: {
    fontFamily: Fonts.Bold,
    fontSize: 17,
    color: Colors.PRIMARY,
  },
  walletLabdes: {
    fontFamily: Fonts.Regular,
    fontSize: 17,
    color: Colors.PRIMARY,
  },
  walletLabdes2: {
    fontFamily: Fonts.Regular,
    fontSize: 17,
    color: "grey",
  },
  walletLabdes3: {
    fontFamily: Fonts.Regular,
    fontSize: 14,
    color: "grey",
  },
  exportText: {
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  skipNow: {
    borderRadius: 20,
    height: 45,
    marginTop: 10,
    width: "50%",
    backgroundColor: Colors.WHITE,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  skipNowTitle: {
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  confirmSendTitle: {
    fontFamily: Fonts.Bold,
  },
  finalAmountLabel: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: Fonts.Regular,
  },
  finalAmount: {
    fontSize: 28,
    color: Colors.WHITE,
    fontFamily: Fonts.Regular,
  },
  receiverAddressLabel: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: Fonts.Regular,
  },
  confirmScrView: {
    padding: "10%",
    marginTop: "10%",
  },
  sendBnbScrView: {
    padding: "10%",
  },
  maxTxt: {
    color: Colors.WHITE,
    marginTop: 10,
    paddingLeft: "15%",
    fontFamily: Fonts.Bold,
  },
  sendBnbamountLabel: {
    color: Colors.WHITE,
    paddingLeft: 13,
    fontFamily: Fonts.Bold,
  },
  sendBnbImg: {
    padding: 10,
    marginTop: "5%",
  },
  sendBnbTextInputView: {
    left: 60,
    width: "88%",
  },
  bnbDropDown: {
    width: 80,
    marginTop: 10,
    left: 10,
    backgroundColor: "transparent",
  },
  sendBnbTextInput: {
    height: 50,
    width: "75%",
    marginTop: 10,
    alignSelf: "center",
    borderWidth: 1,
    color: Colors.WHITE,
    borderColor: Colors.WHITE,
    fontSize: 18,
    textAlign: "left",
    borderRadius: 10,
  },
  availableBalanceContainer: {
    width: "100%",
    height: "80%",
    justifyContent: "space-between",
    padding: 10,
    marginTop: 20,
  },
  availableBalanceLabel: {
    marginTop: "10%",
    fontSize: 15,
    alignSelf: "center",
    fontFamily: Fonts.Regular,
  },
  availableBalance: {
    fontSize: 26,
    alignSelf: "center",
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  addAddressInputLabel: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  addAddressInputStl: {
    color: Colors.WHITE,
    fontFamily: Fonts.Regular,
  },
  bottom_19: {
    bottom: "19%",
  },
  sendBnbInputLabel: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  importEthereumLabel: {
    color: "grey",
    fontFamily: Fonts.Bold,
  },
  importEthereumLabel2: {
    color: "grey",
    fontFamily: Fonts.Bold,
    textAlign: "center",
  },
  sendBnbInputStl: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  pastePhrase: {
    color: Colors.PRIMARY,
  },
  importEthereumInput: {
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  sendBnbContainer: {
    width: "100%",
    height: "80%",
    justifyContent: "space-between",
    backgroundColor: Colors.WHITE,
    padding: 10,
    marginTop: 15,
  },
  sendBnbLabel: {
    marginTop: "10%",
    fontSize: 15,
    alignSelf: "center",
    color: Colors.PRIMARY,
    fontFamily: Fonts.Regular,
  },
  sendBnbImgTxt: {
    fontSize: 15,
    color: Colors.WHITE,
    fontFamily: Fonts.Regular,
  },
  BNBImgTxt: {
    marginTop: "10%",
    fontSize: 15,
    alignSelf: "center",
    color: Colors.PRIMARY,
    fontFamily: Fonts.Regular,
  },
  sendBnb: {
    fontSize: 26,
    alignSelf: "center",
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  notificationTxtStyle: {
    fontSize: 17,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  settingsPageTxt: {
    fontSize: 17,
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  settingsContent: {
    marginTop: "10%",
    height: 500,
  },
  settingsCol: {
    width: "30%",
    paddingLeft: 70,
  },
  settingsCard: {
    borderRadius: 10,
  },
  settingsCardItem: {
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  dropDownItem: {
    fontSize: 16,
    color: "grey",
  },
  helpContentTitle: {
    fontFamily: Fonts.Regular,
    fontSize: 18,
  },
  helpContent: {
    fontFamily: Fonts.Regular,
    fontSize: 14,
    color: "grey",
  },
  helpCard: {
    width: "100%",
    height: 720,
    alignSelf: "center",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 20,
  },
  helpCardhistory: {
    width: "100%",
    height: 600,
    alignSelf: "center",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 20,
  },
  importWalletCard: {
    padding: 20,
    width: "100%",
    height: "100%",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 20,
  },
  helpScrollView: {
    alignSelf: "stretch",
    padding: "5%",
  },
  enableTxt: {
    fontFamily: Fonts.Regular,
    color: "grey",
    fontSize: 16,
    marginTop: 10,
  },
  height_6: {
    height: "6%",
  },
  height_10: {
    height: "10%",
  },
  height_30: {
    height: "30%",
  },
  notificationCard: {
    width: "100%",
    height: "100%",
    alignSelf: "center",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 20,
    padding: 30,
  },
  biometricImg: {
    alignSelf: "center",
  },
  fingerPrintRow: {
    height: "6%",
    marginTop: "10%",
  },
  please_wait: {
    color: Colors.WHITE,
    fontSize: 20,
    fontFamily: Fonts.Bold,
  },
  fingerDataTxt: {
    fontFamily: Fonts.Bold,
    color: Colors.PRIMARY,
    fontSize: 16,
  },
  fingerDatades: {
    fontFamily: Fonts.Bold,
    color: "grey",
    fontSize: 14,
  },
  notificationDataTxt: {
    fontFamily: Fonts.Bold,
    color: Colors.PRIMARY,
    fontSize: 20,
  },
  noNotificationTxt: {
    fontFamily: Fonts.Bold,
    color: Colors.PRIMARY,
    fontSize: 16,
    alignSelf: "center",
    marginTop: "20%",
  },
  notificationRowStyle: {
    height: "5%",
    marginTop: "5%",
  },
  notificationDateTxt: {
    color: "grey",
    fontFamily: Fonts.Regular,
    fontSize: 16,
    padding: 5,
  },
  notificationDescription: {
    color: Colors.PRIMARY,
    fontFamily: Fonts.Regular,
    fontSize: 18,
    padding: 5,
  },
  generalTxtLabel: {
    marginTop: 10,
    fontSize: 20,
    fontFamily: Fonts.Bold,
  },
  preferenceCard: {
    width: "100%",
    height: "100%",
    alignSelf: "center",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 20,
    padding: 30,
  },
  preferenceRow: {
    height: 200,
    marginTop: 10,
  },
  pickerStyle: {
    height: 70,
    width: "100%",
    fontFamily: Fonts.Bold,
    justifyContent: "center",
  },
  preferenceDiv: {
    backgroundColor: Colors.PRIMARY,
    height: 2,
  },
  centerText: {
    flex: 1,
    fontSize: 18,
    padding: 32,
    color: "#777",
  },
  textBold: {
    fontWeight: "500",
    color: "#000",
  },
  buttonText: {
    fontSize: 21,
    color: "rgb(0,122,255)",
  },
  buttonTouchable: {
    padding: 16,
  },
  bnbAddressLabel: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  bnbAddressdes: {
    fontSize: 18,
    textAlign: "center",
    color: Colors.WHITE,
  },
  bnbWalletdes: {
    textAlign: "center",
    fontSize: 18,
    color: Colors.WHITE,
  },
  bnbWalletdes2: {
    fontSize: 16,
    textAlign: "center",
    color: Colors.WHITE,
  },
  bnbHistory: {
    fontSize: 18,
    fontFamily: Fonts.Bold,
  },
  bnbWalletDate: {
    color: "grey",
    fontSize: 14,
    fontFamily: Fonts.Regular,
  },
  bnbWallet: {
    color: Colors.BLACK,
    fontSize: 14,
    fontFamily: Fonts.Bold,
  },
  bnbWalletAdd: {
    color: Colors.PRIMARY,
    fontSize: 14,
    fontFamily: Fonts.Bold,
  },
  bnbWalletLabel: {
    fontSize: 28,
    textAlign: "center",
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  receiveBnbContent: {
    padding: "10%",
    backgroundColor: Colors.PRIMARY,
  },
  receiveBnbView: {
    backgroundColor: Colors.PRIMARY,
  },
  receiveBnbContent2: {
    width: "100%",
    height: "80%",
    justifyContent: "space-between",
    backgroundColor: Colors.PRIMARY,
    padding: 5,
  },
  bnbWalletContent: {
    width: "100%",
    height: "80%",
    justifyContent: "space-between",
    backgroundColor: Colors.PRIMARY,
    padding: 10,
    marginTop: 20,
  },
  copyImg: {
    alignSelf: "center",
  },
  copyShareTxt: {
    color: Colors.WHITE,
    alignSelf: "center",
  },
  receiveBnbRow: {
    alignItems: "center",
    paddingBottom: "40%",
  },
  receiveBnbCard: {
    justifyContent: "space-between",
    backgroundColor: Colors.WHITE,
    paddingBottom: "100%",
    padding: 10,
    elevation: 30,
    borderColor: Colors.WHITE,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  importWalletPaste: {
    textAlign: "right",
    right: 20,
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
  },
  importWalletPaste2: {
    textAlign: "right",
    right: 20,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  importWalletPastetext: {
    marginTop: "10%",
    textAlign: "right",
    right: 20,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  importWalletPastetext3: {
    marginTop: "10%",
    textAlign: "right",
    left: 10,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  importWalletPastetext2: {
    marginTop: "10%",
    textAlign: "right",
    left: 130,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  newReceiveBnbCard: {
    justifyContent: "space-between",
    backgroundColor: Colors.WHITE,
    paddingBottom: "100%",
    padding: 10,
    elevation: 20,
    width: "110%",
    alignSelf: "center",
    borderColor: Colors.WHITE,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  scanqrTxt: {
    color: "grey",
    alignSelf: "center",
  },
  securityTxt: {
    fontSize: 33,
    color: Colors.PRIMARY,
    alignSelf: "center",
    fontFamily: Fonts.Regular,
  },
  securityTxt2: {
    fontSize: 16,
    color: Colors.PRIMARY,
    alignSelf: "center",
    fontFamily: Fonts.Regular,
  },
  confirmKeyPhraseTxt2: {
    marginTop: 10,
    fontSize: 14,
    color: "red",
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  confirmKeyPhraseTxt3: {
    marginTop: 10,
    fontSize: 14,
    color: "green",
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  keyPhraseLabel: {
    fontSize: 30,
    color: Colors.PRIMARY,
    alignSelf: "center",
    fontFamily: Fonts.Regular,
  },
  keyPhraseLabel2: {
    fontSize: 14,
    color: "grey",
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  confirmKeyPhraseTxt: {
    marginTop: 10,
    fontSize: 14,
    color: "grey",
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  checkTxt: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Regular,
  },
  createWalletBtn: {
    borderRadius: 20,
    height: 45,
    width: "70%",
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  padding_5: {
    padding: "5%",
    marginTop: 10,
  },
  width_10: {
    width: "10%",
  },
  confirmDelList: {
    fontFamily: Fonts.Bold,
    color: Colors.PRIMARY,
    fontSize: 16,
    padding: 10,
  },
  keyContinuebtn: {
    borderRadius: 20,
    height: 45,
    width: "50%",
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.WHITE,
    alignSelf: "center",
  },
  securityImgView: {
    padding: 20,
    marginTop: "10%",
  },
  dappListsContainer: {
    justifyContent: "space-between",
    backgroundColor: Colors.WHITE,
    padding: 10,
    flex: 1,
  },
  home_div: {
    backgroundColor: Colors.BLACK,
    width: "300%",
    right: 60,
  },
  KeyPhraseView: {
    padding: 20,
  },
  rotateImg: {
    transform: [{ rotate: "180deg" }],
  },
  passcodeTxt: {
    alignSelf: "center",
    marginTop: "30%",
    color: Colors.WHITE,
    fontSize: 20,
    fontFamily: Fonts.Regular,
  },
  importWallettxt: {
    fontSize: 16,
    color: "grey",
    fontFamily: Fonts.Regular,
  },
  importWalletinput: {
    fontSize: 16,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  pharseTxt: {
    fontSize: 13,
    color: "grey",
    fontFamily: Fonts.Regular,
  },
  cusTokenTxt2: {
    fontSize: 18,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
  },
  ScanImg: {
    paddingLeft: "180%",
    color: Colors.PRIMARY,
  },
  confirmTokenTxt: {
    fontSize: 16,
    color: Colors.PRIMARY,
    fontFamily: Fonts.Bold,
    alignSelf: "center",
  },
  confirmDelTxt2: {
    fontSize: 16,
    color: "grey",
    fontFamily: Fonts.Bold,
  },
  rowBack: {
    flexDirection: "row",
    paddingLeft: 20,
    alignItems: "center",
    marginTop: 10,
  },
  passCodeBtn: {
    width: 62,
    height: 62,
    justifyContent: "center",
    borderRadius: 100,
    backgroundColor: Colors.WHITE,
    marginEnd: 4,
    marginBottom: 8,
    marginTop: 20,
    color: "white",
    borderRadius: 100,
  },
});
