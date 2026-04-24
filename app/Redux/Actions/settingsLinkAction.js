import { SETTINGS_LINK } from "./types";

//for save
export const settingsLink = (item) => ({
  type: SETTINGS_LINK,
  data: item,
});
