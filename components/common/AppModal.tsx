import React, { useEffect, useRef } from 'react';
import {
  Modal as RNModal,
  View,
  Pressable,
  StyleSheet,
  BackHandler,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export interface AppModalProps {
  isVisible: boolean;
  onBackdropPress?: () => void;
  onBackButtonPress?: () => void;
  onSwipeComplete?: () => void;
  swipeDirection?: ('up' | 'down' | 'left' | 'right')[];
  style?: StyleProp<ViewStyle>;
  propagateSwipe?: boolean;
  children: React.ReactNode;
}

/**
 * In-project modal that wraps React Native's Modal with backdrop and correct
 * BackHandler cleanup (subscription.remove()) for SDK 54+.
 * Replaces react-native-modal to avoid BackHandler.removeEventListener.
 */
export default function AppModal({
  isVisible,
  onBackdropPress,
  onBackButtonPress,
  onSwipeComplete,
  swipeDirection = [],
  style,
  children,
}: AppModalProps) {
  const backHandlerSubscription = useRef<{ remove: () => void } | null>(null);

  useEffect(() => {
    if (!isVisible) return;
    if (Platform.OS !== 'android' || !onBackButtonPress) return;
    backHandlerSubscription.current = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onBackButtonPress();
        return true;
      }
    );
    return () => {
      backHandlerSubscription.current?.remove();
      backHandlerSubscription.current = null;
    };
  }, [isVisible, onBackButtonPress]);

  if (!isVisible) return null;

  return (
    <RNModal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onBackButtonPress ?? onBackdropPress}
    >
      <View style={[styles.overlay, style]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onBackdropPress}
          accessibilityLabel="Close modal"
          accessibilityRole="button"
        />
        <View style={styles.content} pointerEvents="box-none">
          {children}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  content: {
    justifyContent: 'flex-end',
  },
});
