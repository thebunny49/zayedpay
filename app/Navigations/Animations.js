import {CardStyleInterpolators, TransitionSpecs} from '@react-navigation/stack';

export const ScreenTransactions = {
  gestureEnabled: true,
  gestureDirection: 'horizontal',
  headerShown: false,
  transitionSpec: {
    open: TransitionSpecs.TransitionIOSSpec,
    close: TransitionSpecs.TransitionIOSSpec,
  },
  // Use native iOS transition to avoid extra transform work.
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
};
