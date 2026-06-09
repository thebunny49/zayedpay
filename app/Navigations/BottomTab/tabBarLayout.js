/** Shared floating bottom tab bar dimensions for consistent layout across devices. */
export const TAB_BAR_HEIGHT = 60;
export const TAB_BAR_BOTTOM_MARGIN = 8;
export const TAB_BAR_HORIZONTAL_MARGIN = 14;
/** Center swap button sits above the pill (see BottomTab centerWrap marginTop). */
export const TAB_BAR_CENTER_LIFT = 30;
/** Space for primary CTAs (Confirm Swap, etc.) above the tab bar. */
export const TAB_BAR_ACTION_EXTRA = 24;

export const getTabBarBottomOffset = (insets = {bottom: 0}) =>
  TAB_BAR_BOTTOM_MARGIN + (insets.bottom || 0);

export const getTabBarClearance = (insets = {bottom: 0}) =>
  TAB_BAR_HEIGHT +
  TAB_BAR_CENTER_LIFT +
  TAB_BAR_ACTION_EXTRA +
  getTabBarBottomOffset(insets);
