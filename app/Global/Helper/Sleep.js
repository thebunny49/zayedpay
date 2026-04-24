'use strict';
export const sleep = ms => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
