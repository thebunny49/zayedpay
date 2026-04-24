'use strict';
export const mobilenoRegex = /^\d{10}$/;

export const detectSpacesRegex = /\s/g;

export const alphaNumericRegex = /^[a-z0-9]+$/i;

export const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

export const emailRegex =
  /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/;

export const emailRegex2 =
  /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;

export const checkNumRegex = /^\d+\.\d+$|^\d+$/;

export const cityTxtRegex = /^[a-zA-Z]+(?:(?:\\s+|-)[a-zA-Z]+)*$/;

export const pincodeRegex = /^(?=[0-9]*$)(?:.{4}|.{6})$/;

export const userNameRegex = /^[A-Za-z0-9\s]{1,}[\.]{0,1}[A-Za-z\s]{0,}$/;
