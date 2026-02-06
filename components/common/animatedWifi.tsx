import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Easing } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface AnimatedWifiIconProps {
  isConnected: boolean;
  size?: number;
  color?: string;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

const AnimatedWifiIcon: React.FC<AnimatedWifiIconProps> = ({
  isConnected,
  size = 80,
  color = '#FFFFFF'
}) => {
  const animation = useRef(new Animated.Value(0)).current;
  const waveAnimation1 = useRef(new Animated.Value(0)).current;
  const waveAnimation2 = useRef(new Animated.Value(0)).current;
  const waveAnimation3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isConnected) {
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.cubic),
        }),
        Animated.stagger(100, [
          Animated.timing(waveAnimation1, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(waveAnimation2, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(waveAnimation3, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(animation, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.cubic),
        }),
        Animated.timing(waveAnimation1, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnimation2, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnimation3, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isConnected]);

  return (
    <View style={styles.iconContainer}>
      <Animated.View style={[styles.iconBase, { opacity: animation }]}>
        <MaterialCommunityIcons 
          name="wifi" 
          size={size} 
          color={color} 
        />
      </Animated.View>
      <Animated.View style={[styles.iconOverlay, { opacity: Animated.subtract(1, animation) }]}>
        <MaterialCommunityIcons 
          name="wifi-off" 
          size={size} 
          color={color} 
        />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.waveContainer,
          {
            opacity: waveAnimation1,
            transform: [{
              scale: waveAnimation1.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1],
              }),
            }],
          },
        ]}
      >
        <View style={[styles.wave, { borderRadius: size * 0.8 }]} />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.waveContainer,
          {
            opacity: waveAnimation2,
            transform: [{
              scale: waveAnimation2.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 0.7],
              }),
            }],
          },
        ]}
      >
        <View style={[styles.wave, { borderRadius: size * 0.6 }]} />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.waveContainer,
          {
            opacity: waveAnimation3,
            transform: [{
              scale: waveAnimation3.interpolate({
                inputRange: [0, 1],
                outputRange: [0.1, 0.4],
              }),
            }],
          },
        ]}
      >
        <View style={[styles.wave, { borderRadius: size * 0.4 }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  iconBase: {
    position: 'absolute',
  },
  iconOverlay: {
    position: 'absolute',
  },
  waveContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wave: {
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    position: 'absolute',
  },
});

export default AnimatedWifiIcon;