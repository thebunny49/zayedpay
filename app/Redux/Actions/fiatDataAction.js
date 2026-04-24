import { FITA_DATA } from "./types";

//for save
export const fiatData = (item) => ({
  type: FITA_DATA,
  data: item,
});
