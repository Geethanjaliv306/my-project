import React, { Fragment } from 'react';
import { Dimensions, Platform, StatusBar as RNStatusBar, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return Dimensions.get('window').height >= 812 ? 44 : 20;
  }
  return RNStatusBar.currentHeight ?? 20;
};

export default function CustomStatusBar({
  children,
  statusBgColor = '#614092',
  barStyle = 'light-content',
  bgColor = '#fff',
}: {
  children?: React.ReactNode;
  statusBgColor?: string;
  barStyle?: 'light-content' | 'dark-content';
  bgColor?: string;
}) {
  const insets = useSafeAreaInsets();
  const statusBarHeight = getStatusBarHeight();
  const statusBarStyle = barStyle === 'light-content' ? 'light' : 'dark';
  // Top strip = status bar + any extra safe area (e.g. notch)
  const topStripHeight = Math.max(statusBarHeight, insets.top);

  return (
    <Fragment>
      <StatusBar style={statusBarStyle} />
      <View style={{ height: topStripHeight, backgroundColor: statusBgColor }} />
      <View
        style={{
          flex: 1,
          backgroundColor: bgColor,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
        collapsable={false}
        pointerEvents="box-none"
      >
        {children}
      </View>
    </Fragment>
  );
}
