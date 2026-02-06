import React, { useEffect, useRef } from 'react';
import { Text, Animated, StyleSheet, Dimensions } from 'react-native';
import {BaseToast, ErrorToast} from 'react-native-toast-message';

interface CustomToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
}

export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{borderLeftWidth: 0, backgroundColor:'#00a359'}}
      contentContainerStyle={{ paddingHorizontal: 15}}
      text1Style={{
        fontSize: 13,
        color: '#fff',
        ...props.text1Style,
      }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      // style= {{borderLeftWidth: 0, backgroundColor: '#fb4143'}}
      style= {{borderLeftWidth: 0, backgroundColor: '#D9534F'}}
      contentContainerStyle={{ paddingHorizontal: 15}}
      text1Style={{
        fontSize: 13,
        color: '#fff',
        ...props.text1Style,
      }}
      text2Style={{
        fontSize: 12,
        // color: '#fff4f0',
        color: '#f5f5f5',
        ...props.text2Style,
      }}
    />
  ),
};
const CustomToast = ({ message, visible, onHide,backgroundColor = '#00a359',textColor = '#fff',borderColor='#00a359' }: CustomToastProps) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 100,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(3000),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -100,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        onHide();
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
          backgroundColor:backgroundColor,
          borderColor:borderColor
        },
      ]}
    >
      <Text style={[styles.message, { color: textColor }]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    width: 'auto',
    borderRadius: 4,
    margin: 20,
    borderWidth: 2,
    
  },
  message: {
    fontSize: 16,
  },
});

export default CustomToast;
