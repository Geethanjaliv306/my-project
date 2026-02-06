import React from 'react';
import { View, StyleSheet, Animated, Easing, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const LayoutLoader = () => {
  const spinValue = new Animated.Value(0);

  React.useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [spinValue]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.loaderContainer,
          {
            transform: [
              {
                rotate: spinValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      >
        <MaterialIcons name="swap-vert" size={32} color="#fff" />
      </Animated.View>
      <Text style={styles.text}>Fetching Data</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    width:'100%'
  },
  loaderContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#673ab7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 16,
    color: '#ccc',
    fontSize: 18,
    fontFamily:'SairaSemiBold',
  },
});

export default LayoutLoader;