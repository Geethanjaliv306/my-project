import React, { useEffect, useRef } from 'react';
import { View, Image, Text, StyleSheet, Animated } from 'react-native';
import AnimatedBorder from './animationBorder';
import CustomStatusBar from './customStatusBar';
import RunningBatsmanAnimation from './runningAnimation';

export default function SplashScreen() {
    const animationProgress = useRef(new Animated.Value(0)).current;
  
    useEffect(() => {
      Animated.timing(animationProgress, {
        toValue: 3,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }, []);
  
    const interpolatedProgress = animationProgress.interpolate({
      inputRange: [0, 3],
      outputRange: ['0%', '3%'],
    });
  
    return (
    <CustomStatusBar>
      <View style={styles.container}>
        {/* <AnimatedBorder progress={interpolatedProgress} /> */}
        <Image
          source={require('../../assets/images/splash_logo.png')} 
          style={styles.logo}
        />
        <Text style={styles.title}>Pitch Burners</Text>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
        {/* <View style={styles.container}>
            <Text style={styles.title}>Pitch Burners</Text>
            <RunningBatsmanAnimation />
            <Text style={styles.loadingText}>Loading...</Text>
        </View> */}
      </CustomStatusBar>
    );
  }


  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#614092',
    },
    logo: {
      width: 150,
      height: 150,
      resizeMode: 'contain',
    },
    title: {
      fontSize: 24,
      fontFamily: 'SairaSemiBold',
      marginTop: 20,
      color:'#fff'
    },
    borderContainer: {
      position: 'absolute',
      top: 20,
      left: 20,
      right: 20,
      bottom: 20,
    },
    border: {
      position: 'absolute',
      backgroundColor: 'white',
      width: 0,
      height: 2,
    },
    loadingText: {
        fontSize: 18,
        color: '#FFFFFF',
        marginTop: 20,
        fontFamily: 'SairaSemiBold',
      },
  });