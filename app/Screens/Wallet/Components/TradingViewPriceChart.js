import React, {useMemo, useState} from 'react';
import {View, ActivityIndicator, StyleSheet, Text} from 'react-native';
import {WebView} from 'react-native-webview';
import {Colors} from '../../../Global/Theme/Colors';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {
  getTradingViewRangeConfig,
  getTradingViewSymbol,
} from '../../../config/Wallet/tradingViewChartConfig';

const buildChartHtml = ({
  symbol,
  interval,
  tvRange,
  isDark,
  backgroundColor,
  locale = 'en',
}) => {
  const widgetConfig = JSON.stringify({
    autosize: true,
    symbol,
    interval,
    range: tvRange,
    timezone: 'Etc/UTC',
    theme: isDark ? 'dark' : 'light',
    style: '3',
    locale,
    enable_publishing: false,
    allow_symbol_change: false,
    calendar: false,
    hide_side_toolbar: true,
    hide_top_toolbar: true,
    hide_legend: false,
    save_image: false,
    withdateranges: false,
    details: true,
    hotlist: false,
    backgroundColor,
    gridColor: isDark ? 'rgba(42, 46, 57, 0.6)' : 'rgba(226, 232, 240, 0.9)',
    support_host: 'https://www.tradingview.com',
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    html, body { margin: 0; padding: 0; height: 100%; width: 100%; overflow: hidden; background: ${backgroundColor}; }
    .tradingview-widget-container { height: 100%; width: 100%; }
    .tradingview-widget-container__widget { height: 100% !important; width: 100% !important; }
  </style>
</head>
<body>
  <div class="tradingview-widget-container">
    <div class="tradingview-widget-container__widget"></div>
    <script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js" async>
      ${widgetConfig}
    </script>
  </div>
</body>
</html>`;
};

const TradingViewPriceChart = ({
  currencySymbol,
  fiatSymbol = 'usd',
  range = '1D',
  theme,
  height = 220,
  loadingLabel,
  unavailableLabel,
  textAlign = 'center',
}) => {
  const [webLoading, setWebLoading] = useState(true);
  const isDark = theme?.theme === 'dark';
  const backgroundColor =
    theme?.cardBackground || (isDark ? '#0F1115' : '#F3F4F7');
  const tvSymbol = getTradingViewSymbol(currencySymbol, fiatSymbol);
  const {interval, tvRange} = getTradingViewRangeConfig(range);

  const html = useMemo(() => {
    if (!tvSymbol) {
      return null;
    }
    return buildChartHtml({
      symbol: tvSymbol,
      interval,
      tvRange,
      isDark,
      backgroundColor,
    });
  }, [tvSymbol, interval, tvRange, isDark, backgroundColor]);

  if (!tvSymbol || !html) {
    return (
      <View style={[styles.fallback, {height, backgroundColor}]}>
        <Text style={[styles.fallbackText, {textAlign}]}>
          {unavailableLabel || 'Chart not available for this token'}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, {height, backgroundColor}]}>
      {webLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.PRIMARY} size="small" />
          {loadingLabel ? (
            <Text style={[styles.loaderText, {textAlign}]}>{loadingLabel}</Text>
          ) : null}
        </View>
      ) : null}
      <WebView
        key={`${tvSymbol}-${range}-${isDark ? 'dark' : 'light'}`}
        source={{html}}
        originWhitelist={['*']}
        scrollEnabled={false}
        nestedScrollEnabled
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        style={[styles.webview, {backgroundColor}]}
        onLoadEnd={() => setWebLoading(false)}
        onError={() => setWebLoading(false)}
      />
    </View>
  );
};

export default TradingViewPriceChart;

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    opacity: 0.99,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 8,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#7B8696',
  },
  fallback: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  fallbackText: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#7B8696',
  },
});
