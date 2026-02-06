import React from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import NetworkChecker from '../common/networkChecker';

const { width } = Dimensions.get('window');

const ReplaceBowlerSkeletonLoader: React.FC = () => {
  // Create animation value for shimmer effect
  const shimmerAnimation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const startShimmerAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(shimmerAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startShimmerAnimation();
  }, []);

  const getAnimatedStyle = () => ({
    opacity: shimmerAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.7],
    }),
  });

  return (
    <View style={styles.container}>
    <NetworkChecker/>

      <View style={styles.header}>
        <Animated.View style={[styles.backButton, getAnimatedStyle()]} />
        <Animated.View style={[styles.headerTitle, getAnimatedStyle()]} />
      </View>

      <Animated.View style={[styles.searchBar, getAnimatedStyle()]} />

      {[1, 2, 3, 4, 5].map((index) => (
        <View key={index} style={styles.playerItem}>
          <Animated.View style={[styles.playerImage, getAnimatedStyle()]} />
          <View style={styles.playerInfo}>
            <Animated.View style={[styles.playerName, getAnimatedStyle()]} />
            <Animated.View style={[styles.playerRole, getAnimatedStyle()]} />
          </View>
        </View>
      ))}

      <View style={styles.footer}>
        <View style={styles.scoreContainer}>
          <Animated.View style={[styles.scoreText, getAnimatedStyle()]} />
          <Animated.View style={[styles.oversText, getAnimatedStyle()]} />
        </View>
        <Animated.View style={[styles.continueButton, getAnimatedStyle()]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    width: width,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    width: 24,
    height: 24,
    backgroundColor: '#333',
    borderRadius: 12,
  },
  headerTitle: {
    width: 200,
    height: 24,
    backgroundColor: '#333',
    borderRadius: 4,
    marginLeft: 16,
  },
  searchBar: {
    height: 40,
    backgroundColor: '#333',
    margin: 16,
    borderRadius: 8,
  },
  playerItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  playerImage: {
    width: 50,
    height: 50,
    backgroundColor: '#333',
    borderRadius: 25,
  },
  playerInfo: {
    marginLeft: 16,
    flex: 1,
    justifyContent: 'center',
  },
  playerName: {
    width: 150,
    height: 16,
    backgroundColor: '#333',
    borderRadius: 4,
    marginBottom: 8,
  },
  playerRole: {
    width: 100,
    height: 14,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  scoreText: {
    width: 100,
    height: 16,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  oversText: {
    width: 100,
    height: 16,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  continueButton: {
    height: 48,
    backgroundColor: '#333',
    borderRadius: 8,
  },
});

export default ReplaceBowlerSkeletonLoader;