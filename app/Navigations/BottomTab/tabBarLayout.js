/** Shared floating bottom tab bar dimensions for consistent layout across devices. */
export const TAB_BAR_HEIGHT = 76;
export const TAB_BAR_BOTTOM_MARGIN = 10;
export const TAB_BAR_HORIZONTAL_MARGIN = 12;
/** Center swap button sits above the pill (see BottomTab centerWrap marginTop). */
export const TAB_BAR_CENTER_LIFT = 26;
/** Space for primary CTAs (Confirm Swap, etc.) above the tab bar. */
export const TAB_BAR_ACTION_EXTRA = 24;

export const getTabBarBottomOffset = (insets = {bottom: 0}) =>
  TAB_BAR_BOTTOM_MARGIN + (insets.bottom || 0);

export const getTabBarClearance = (insets = {bottom: 0}) =>
  TAB_BAR_HEIGHT +
  TAB_BAR_CENTER_LIFT +
  TAB_BAR_ACTION_EXTRA +
  getTabBarBottomOffset(insets);

/** Scroll padding for standard tab screens (settings, lists) without swap CTA overlap. */
export const getTabBarScrollClearance = (insets = {bottom: 0}) =>
  TAB_BAR_HEIGHT + getTabBarBottomOffset(insets) + 16;
