import React from 'react';
import {StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

/**
 * Standard screen wrapper — keeps content below the status bar on all devices.
 */
export default function AppScreen({children, style, edges = ['top', 'left', 'right']}) {
  return (
    <SafeAreaView style={[styles.root, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
