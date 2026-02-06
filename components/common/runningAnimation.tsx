import React, { useRef, useEffect } from 'react';
import { View, Image, StyleSheet, Animated, Easing } from 'react-native';

const frames = [
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
    'https://w7.pngwing.com/pngs/800/396/png-transparent-cricket-ball-red-circle-cricket-ball-free-sphere-sports-magenta.png',
  ];

const RunningBatsmanAnimation = () => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(animation, {
        toValue: frames.length - 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const frameIndex = animation.interpolate({
    inputRange: frames.map((_, index) => index),
    outputRange: frames.map((_, index) => index),
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <Animated.View>
        {frames.map((source, index) => (
          <Animated.Image
            key={index}
            source={source}
            style={[
              styles.batsmanImage,
              {
                opacity: frameIndex.interpolate({
                  inputRange: [index - 1, index, index + 1],
                  outputRange: [0, 1, 0],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          />
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  batsmanImage: {
    width: 100, // Adjust based on your image size
    height: 100, // Adjust based on your image size
    position: 'absolute',
  },
});

export default RunningBatsmanAnimation;