import React from 'react';

const Dapp = React.lazy(() => import('./Pages/Dapp'));
const ShowCatagory = React.lazy(() => import('./Pages/ShowCatagory'));
const Web3Browser = React.lazy(() => import('./Pages/Web3Browser'));

export {Dapp, ShowCatagory, Web3Browser};
