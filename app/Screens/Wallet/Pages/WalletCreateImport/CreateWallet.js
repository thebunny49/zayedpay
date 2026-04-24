// import React, {useContext, useState, useEffect} from 'react';
// import {
//   SafeAreaView,
//   View,
//   Text,
//   Dimensions,
//   ImageBackground,
//   TouchableWithoutFeedback,
//   StatusBar,
//   TouchableOpacity,
// } from 'react-native';
// import {Colors} from '../../../../Global/Theme/Colors';
// import {useFocusEffect, useNavigation} from '@react-navigation/native';
// import themeContext from '../../../../Global/Theme/themeContext';
// import AppButton from '../../../../Global/Components/AppButton';
// import {Fonts} from '../../../../assets/Fonts/Fonts';
// import AppHeader from '../../../../Global/Components/AppHeader';
// import {Images} from '../../../../assets/Images/Images';
// import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
// import {
//   windowHeight,
//   windowWidth,
// } from '../../../../Global/Helper/HelperJSFunc';
// import {useSelector} from 'react-redux';
// import {BannerImageApi} from '../../../../api/Actions';
// import isEmpty from '../../../../Global/Helper/isEmpty';

// const CreateWallet = props => {
//   const navigation = useNavigation();
//   const theme = useContext(themeContext);
//   const win = Dimensions.get('window');
//   const [passwordLength, setPassword] = useState(0);
//   // const ratio = win.width / 836;
//   // const [currentIndex, setCurrentIndex] = useState(0);
//   // useEffect(() => {
//   //   const interval = setInterval(() => {
//   //     if (currentIndex == slides?.length - 1) {
//   //       setCurrentIndex(0);
//   //     } else {
//   //       const nextNumber = currentIndex + 1;
//   //       setCurrentIndex(nextNumber);
//   //     }
//   //   }, 4000); // Change interval as needed (in milliseconds)

//   //   return () => {
//   //     clearInterval(interval);
//   //   };
//   // }, [currentIndex]);
//   const [bannerdata, setBannerData] = useState([]);
//   const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
//   const [currentIndex, setCurrentIndex] = useState(0);

//   useFocusEffect(
//     React?.useCallback(() => {
//       getPasscodeStatus();
//     }, []),
//   );

//   //get passcode status
//   const getPasscodeStatus = () => {
//     if (passcodeStatus.length != 0) {
//       setPassword(1);
//     } else {
//       setPassword(0);
//     }
//   };

//   useEffect(() => {
//     const interval = setInterval(() => {
//       if (currentIndex == bannerdata?.length - 1) {
//         setCurrentIndex(0);
//       } else {
//         const nextNumber = currentIndex + 1;
//         setCurrentIndex(nextNumber);
//       }
//     }, 4000); // Change interval as needed (in milliseconds)

//     return () => {
//       clearInterval(interval);
//     };
//   }, [currentIndex]);

//   useEffect(() => {
//     BannerImageCall();
//   }, []);

//   const BannerImageCall = async () => {
//     try {
//       const {status, data} = await BannerImageApi();
//       if (status) {
//         // console.log(data, 'data for BannerImageCall');
//         setBannerData(data);
//       }
//     } catch (e) {
//       console.log(e, 'err on BannerImageCall');
//     }
//   };
//   // const renderText = () => {
//   //   return (
//   //     <View
//   //       style={{
//   //         flexDirection: 'row',
//   //         justifyContent: 'space-between',
//   //         alignItems: 'center',
//   //         marginHorizontal: 15,
//   //       }}>
//   //       <TouchableWithoutFeedback
//   //         onPress={() => {
//   //           navigation.goBack();
//   //         }}>
//   //         <Icon
//   //           type={AppIcons.EvilIcons}
//   //           name={'chevron-left'}
//   //           size={30}
//   //           color={Colors.BLACK}
//   //           style={{
//   //             alignSelf: 'center',
//   //           }}
//   //         />
//   //       </TouchableWithoutFeedback>
//   //       <Text
//   //         style={{
//   //           fontFamily: Fonts.Bold,
//   //           fontSize: 16,
//   //           textAlign: 'center',
//   //           color: Colors.BLACK,
//   //         }}>
//   //         Create Wallet
//   //       </Text>
//   //       <Text
//   //         style={{
//   //           fontFamily: Fonts.Bold,
//   //           fontSize: 16,
//   //           textAlign: 'center',
//   //           color: Colors.BLACK,
//   //         }}>
//   //         {''}
//   //       </Text>
//   //     </View>
//   //   );
//   // };

//   return (
//     <>
//       <SafeAreaView
//         style={{
//           flex: 0,
//           backgroundColor: Colors.PRIMARY,
//         }}
//       />
//       {/* <StatusBar
//         barStyle={global?.themeData == true ? 'dark-content' : 'light-content'}
//         backgroundColor={theme.cardBackground}
//       /> */}
//       <ImageBackground
//         source={{
//           uri:
//             'https://fxwalletapi.wearedev.team/logo/' +
//             bannerdata[currentIndex]?.bannerlogo,
//         }}
//         style={{
//           height: windowHeight,
//           width: windowWidth,
//         }}
//         resizeMode="cover">
//         <View style={{marginTop: 10}} />
//         <View
//           style={{
//             flexDirection: 'row',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             marginHorizontal: 15,
//           }}>
//           <Icon
//             type={AppIcons.EvilIcons}
//             name={'chevron-left'}
//             size={30}
//             color={Colors.BLACK}
//             style={{
//               alignSelf: 'center',
//             }}
//             onPress={() => {
//               props.navigation.goBack();
//             }}
//           />
//           <Text
//             style={{
//               fontFamily: Fonts.Bold,
//               fontSize: 16,
//               textAlign: 'center',
//               color: Colors.BLACK,
//             }}>
//             Create Wallet
//           </Text>
//           <Text
//             style={{
//               fontFamily: Fonts.Bold,
//               fontSize: 16,
//               textAlign: 'center',
//               color: Colors.BLACK,
//             }}>
//             {''}
//           </Text>
//         </View>
//         <SafeAreaView style={{flex: 1, backgroundColor: 'transparent'}}>
//           <View
//             style={{
//               height: windowHeight * 0.8,
//               width: '100%',
//               justifyContent: 'flex-end',
//             }}>
//             <View
//               style={{
//                 justifyContent: 'center',
//                 alignSelf: 'center',
//                 width: '70%',
//               }}>
//               <Text
//                 style={{
//                   fontFamily: Fonts.Medium,
//                   color: Colors.BLACK,
//                   fontSize: 30,
//                   textAlign: 'center',
//                 }}>
//                 {bannerdata[currentIndex]?.title}
//               </Text>
//             </View>
//             <View style={{backgroundColor: 'transparent'}}>
//               <Text
//                 style={{
//                   fontFamily: Fonts.Regular,
//                   color: Colors?.BLACK, //'#6B7390',
//                   fontSize: 16,
//                   textAlign: 'center',
//                   marginHorizontal: 25,
//                   marginTop: 25,
//                 }}>
//                 {bannerdata[currentIndex]?.description}
//               </Text>
//               <View
//                 style={{
//                   alignSelf: 'center',
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                   marginTop: 25,
//                 }}>
//                 <AppButton
//                   borderRadius={25}
//                   marginBottom={5}
//                   marginTop={10}
//                   alignSelf={'center'}
//                   elevation={5}
//                   fontSize={14}
//                   width={windowWidth * 0.22}
//                   fontColor={Colors?.WHITE}
//                   backgroundColor={Colors.PRIMARY}
//                   fontFamily={Fonts.Medium}
//                   height={45}
//                   marginStartText={20}
//                   righticon={true}
//                   icontype={AppIcons.EvilIcons}
//                   icon={'chevron-right'}
//                   iconcolor={Colors?.WHITE}
//                   isize={35}
//                   rightposition={5}
//                   value={'Next'}
//                   onPress={() => {
//                     navigation.push('CreateWallet2');
//                   }}
//                 />
//                 <TouchableWithoutFeedback
//                   onPress={() => {
//                     if (passwordLength == 0) {
//                       navigation.navigate('SetPasscode', {
//                         page: 'ImportWallet2',
//                       });
//                     } else {
//                       navigation.navigate('ImportWallet2');
//                     }
//                   }}>
//                   <Text
//                     style={{
//                       marginTop: 10,
//                       fontFamily: Fonts.semiBold,
//                       fontSize: 14,
//                       textAlign: 'center',
//                       color: Colors?.PRIMARY,
//                     }}>
//                     Skip
//                   </Text>
//                 </TouchableWithoutFeedback>
//               </View>
//             </View>
//           </View>
//         </SafeAreaView>
//       </ImageBackground>
//     </>
//   );
// };

// export default CreateWallet;
