import React from 'react';
import { View, Animated, Dimensions, StyleSheet } from "react-native";

const { width, height } = Dimensions.get('window');

const AnimatedBorder = ({ progress }:any) => {
    return (
      <View style={styles.borderContainer}>
        <Animated.View style={[styles.border, { width: progress }]} />
        <Animated.View style={[styles.border, { height: progress }]} />
        <Animated.View style={[styles.border, { width: progress, bottom: 0, right: 0 }]} />
        <Animated.View style={[styles.border, { height: progress, bottom: 0, right: 0 }]} />
      </View>
    );
  };

const styles = StyleSheet.create({
  borderContainer: {
    position: 'absolute',
    top: height * 0.1,
    left: width * 0.1,
    right: width * 0.1,
    bottom: height * 0.1,
    zIndex: 0,
  },
  border: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    width: 0,
    height: 3,
  },
});

export default AnimatedBorder;