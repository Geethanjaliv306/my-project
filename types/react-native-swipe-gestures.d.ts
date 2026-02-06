declare module 'react-native-swipe-gestures' {
    import { Component } from 'react';
    import { GestureResponderEvent, PanResponderGestureState } from 'react-native';
  
    interface GestureRecognizerProps {
      onSwipe?: (gestureName: string, gestureState: PanResponderGestureState) => void;
      onSwipeUp?: (gestureState: PanResponderGestureState) => void;
      onSwipeDown?: (gestureState: PanResponderGestureState) => void;
      onSwipeLeft?: (gestureState: PanResponderGestureState) => void;
      onSwipeRight?: (gestureState: PanResponderGestureState) => void;
      config?: {
        velocityThreshold?: number;
        directionalOffsetThreshold?: number;
        gestureIsClickThreshold?: number;
      };
      style?: any;
      children?: React.ReactNode;
    }
  
    export default class GestureRecognizer extends Component<GestureRecognizerProps> {}
  }