import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { View } from 'react-native';

const AnimatedScore = ({ visible, run, style }) => {
  console.warn("run",run)
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const getRunStyle = (run) => {
    const styles = {
      '4': { color: '#FFC75F' },
      'WD+4': { color: '#FFC75F' },
      'NB+4': { color: '#FFC75F' },
      'B+4': { color: '#FFC75F' },
      'LB+4': { color: '#FFC75F' },
      '6': { color: '#845EC2' },
      'WD+6': { color: '#845EC2' },
      'NB+6': { color: '#845EC2' },
      'B+6': { color: '#845EC2' },
      'LB+6': { color: '#845EC2' },
      'W': { color: '#FF0000' },
      'WD+W': { color: '#FF0000' },
      'NB+W': { color: '#FF0000' },
      'B+W': { color: '#FF0000' },
      'LB+W': { color: '#FF0000' },
      'RO+W': { color: '#FF0000' },
      default: { color: '#e0e1e1' }
    };
    return styles[run] || styles.default;
  };

  const getDisplayRun = (run) => {
    if (!run) return '';

    const displayMap = {
      '6': '6',
      'NB+6': '6',
      'WD+6': '6',
      'B+6': '6',
      'LB+6': '6',
      '4': '4',
      'NB+4': '4',
      'WD+4': '4',
      'B+4': '4',
      'LB+4': '4',
      'W': 'OUT',
      'WD+W': 'OUT',
      'NB+W': 'OUT',
      'B+W': 'OUT',
      'LB+W': 'OUT',
      'RO+W': 'OUT'
    };
    return displayMap[run] || '';
  };

  const getFontSize = (run) => {
    const longTextRuns = ['WD+W', 'NB+W', 'B+W'];
    if (longTextRuns.includes(run)) {
      return 60;
    }
    return run === 'W' ? 60 : 60;
  };

  useEffect(() => {
    if (visible && getDisplayRun(run)) {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);

      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1.2,
            tension: 40,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(1000),
        Animated.parallel([
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [visible, run]);

  const styles = StyleSheet.create({
    container: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 999,
      ...style,
    },
    text: {
      fontSize: getFontSize(run),
      fontFamily: 'SairaSemiBold',
      textAlign: 'center',
      ...getRunStyle(run),
    },
  });

  const displayText = getDisplayRun(run);
  if (!visible || !displayText) return null;

  return (
    <View style={styles.container}>
      <Animated.Text
        style={[
          styles.text,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {displayText}
      </Animated.Text>
    </View>
  );
};

export default AnimatedScore;