import {Colors} from './Colors';

const theme = {
  light: {
    theme: 'light',
    bottomBar: Colors.PRIMARY,
    primary: Colors.PRIMARY,
    background: Colors.LIGHT_BACKGROUND,
    cardBackground: Colors.WHITE,
    text: Colors.BLACK,
    greenText: '#6B7390',
    redBg: Colors.LIGHTRED,
    greenBg: Colors.LIGHTGREEN,
    PrimaryCardColor: Colors.CARDCOLOR,
    SwapCardColor: Colors.CARDCOLOR,
  },
  dark: {
    theme: 'dark',
    bottomBar: Colors.PRIMARY,
    primary: '#0459BA',
    background: '#030806', //Colors.BLACK
    cardBackground: '#0a1637',
    text: Colors.WHITE,
    greenText: '#9CA3AF',
    redBg: Colors.LIGHTRED2,
    greenBg: Colors.LIGHTGREEN2,
    PrimaryCardColor: '#0B2447',
    SwapCardColor: '#0B2447',
  },
};
export default theme;
