import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, Platform, AppState } from 'react-native';
import * as Network from 'expo-network';
import AnimatedWifiIcon from './animatedWifi';

interface NetworkCheckerProps {
  onConnectionChange?: (isConnected: boolean) => void;
}

const NetworkChecker: React.FC<NetworkCheckerProps> = ({ onConnectionChange }) => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [showOverlay, setShowOverlay] = useState<boolean>(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const appState = useRef(AppState.currentState);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastKnownConnectionRef = useRef<boolean>(true);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const checkNetwork = useCallback(async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      const newConnectionState = Boolean(networkState?.isConnected);
      const previousState = lastKnownConnectionRef.current;

      if (previousState !== newConnectionState) {
        lastKnownConnectionRef.current = newConnectionState;
        setIsConnected(newConnectionState);
        onConnectionChange?.(newConnectionState);
        setShowOverlay(true);

        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();

        if (newConnectionState) {
          if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
          hideTimeoutRef.current = setTimeout(() => {
            hideTimeoutRef.current = null;
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start(() => {
              if (mountedRef.current) setShowOverlay(false);
            });
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Error checking network:', error);
      lastKnownConnectionRef.current = false;
      setIsConnected(false);
      onConnectionChange?.(false);
      setShowOverlay(true);
    }
  }, [onConnectionChange, fadeAnim]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) && 
        nextAppState === 'active'
      ) {
        checkNetwork();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [checkNetwork]);

  useEffect(() => {
    checkNetwork();

    const setupNetworkCheck = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (AppState.currentState === 'active') {
        timeoutRef.current = setTimeout(() => {
          checkNetwork();
          setupNetworkCheck();
        }, 5000);
      }
    };

    setupNetworkCheck();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [checkNetwork]);

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  if (!showOverlay) return null;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.overlay}>
        <View style={styles.glassCard}>
          <View style={styles.glassContent}>
            <View style={[styles.iconContainer, { 
              backgroundColor: isConnected ? 'rgba(67, 160, 71, 0.1)' : 'rgba(107, 47, 179, 0.1)'
            }]}>
              <AnimatedWifiIcon 
                isConnected={isConnected}
                size={80}
                color={isConnected ? '#43A047' : '#6B2FB3'}
              />
            </View>
            <Text style={[styles.title, { 
              color: isConnected ? '#43A047' : '#6B2FB3'
            }]}>
              {isConnected ? 'Connected' : 'No Internet Connection'}
            </Text>
            <Text style={styles.message}>
              {isConnected 
                ? 'Your internet connection has been restored'
                : 'Please check your internet connection and try again'
              }
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2147483647,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassCard: {
    width: width * 0.85,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
  glassContent: {
    padding: 40,
    alignItems: 'center',
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  title: {
    fontFamily: 'SairaMedium',
    fontSize: 24,
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontFamily: 'SairaMedium',
    fontSize: 16,
    color: 'rgba(0, 0, 0, 0.6)',
    textAlign: 'center',
    maxWidth: width * 0.7,
  },
});

export default NetworkChecker;