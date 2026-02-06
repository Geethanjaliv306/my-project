import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const SkeletonLoader = () => {
  const shimmerValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startShimmerAnimation = () => {
      Animated.loop(
        Animated.timing(shimmerValue, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        })
      ).start();
    };

    startShimmerAnimation();
  }, []);

  const shimmerTranslate = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  const ShimmerEffect = ({ style }) => (
    <View style={[style, styles.shimmerBackground]}>
      <Animated.View
        style={[
          styles.shimmerOverlay,
          { transform: [{ translateX: shimmerTranslate }] },
        ]}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      {/* Header */}
      <LinearGradient colors={['#5c2d91', '#4a1f78']} style={styles.header}>
        {/* League Title */}
        <ShimmerEffect style={styles.leagueTitle} />

        {/* Scores Section */}
        <View style={styles.scoreSection}>
          <View style={styles.teamScore}>
            <ShimmerEffect style={[styles.scoreText, styles.smallImageWidth]} />
            <ShimmerEffect style={styles.scoreText} />
            <ShimmerEffect style={[styles.scoreText, styles.smallWidth]} />
          </View>
          
          <ShimmerEffect style={styles.vsText} />
          
          <View style={styles.teamScore}>
            <ShimmerEffect style={[styles.scoreText, styles.smallImageWidth]} />
            <ShimmerEffect style={styles.scoreText} />
            <ShimmerEffect style={[styles.scoreText, styles.smallWidth]} />
          </View>
        </View>
      </LinearGradient>

      {/* Content Area */}
      <View style={styles.content}>
        {/* Loading Text */}
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Please wait...</Text>
          <Text style={styles.loadingSubtext}>Loading match information</Text>
        </View>
      </View>

      {/* Bottom Alert */}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  shimmerBackground: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  shimmerOverlay: {
    height: '100%',
    width: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  statusBar: {
    height: 40,
    backgroundColor: '#5c2d91',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  timeText: {
    width: 40,
    height: 16,
    borderRadius: 4,
  },
  statusBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  batteryIcon: {
    width: 24,
    height: 12,
    borderRadius: 2,
  },
  header: {
    padding: 15,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  appTitle: {
    width: 120,
    height: 20,
    borderRadius: 4,
  },
  menuButton: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  leagueTitle: {
    width: '100%',
    height: 20,
    borderRadius: 4,
    marginBottom: 20,
  },
  scoreSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  teamScore: {
    gap: 8,
  },
  scoreText: {
    height: 16,
    width: 100,
    borderRadius: 4,
  },
  smallWidth: {
    width: 60,
  },
  smallImageWidth: {
    width: 80,
    height:80,
    borderRadius:100
  },
  vsText: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 10,
  },
  tabIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    fontFamily:'SairaSemiBold'
  },
  loadingSubtext: {
    fontSize: 14,
    fontFamily:"SairaSemiBold",
    color: '#999',

  },
  bottomAlert: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 12,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD700',
    marginRight: 10,
  },
  alertText: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
    fontFamily:"SairaSemiBold",
  },
  closeIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default SkeletonLoader;