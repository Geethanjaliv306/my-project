import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import NetworkChecker from '../common/networkChecker';

const { width } = Dimensions.get('window');

const ReplaceBatsmanSkeletonLoader = () => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  const renderSkeletonItem = () => (
    <View style={styles.skeletonItem}>
      <View style={styles.shimmerContainer}>
        <View style={styles.avatarSkeleton} />
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateX }],
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
            },
          ]}
        />
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.shimmerContainer}>
          <View style={styles.nameSkeleton} />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [{ translateX }],
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
              },
            ]}
          />
        </View>
        <View style={styles.shimmerContainer}>
          <View style={styles.roleSkeleton} />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [{ translateX }],
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.shimmerContainer}>
        <View style={styles.circleSkeleton} />
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateX }],
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
            },
          ]}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
    <NetworkChecker/>

      <View style={styles.searchBarSkeleton}>
        <View style={styles.shimmerContainer}>
          <View style={styles.searchBarInner} />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [{ translateX }],
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.listContainer}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
          <React.Fragment key={item}>
            {renderSkeletonItem()}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  searchBarSkeleton: {
    padding: 16,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  searchBarInner: {
    height: 40,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
  },
  listContainer: {
    paddingTop: 10,
  },
  skeletonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  shimmerContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  avatarSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 40,
    backgroundColor: '#E0E0E0',
    marginRight: 12,
  },
  contentContainer: {
    flex: 1,
    gap: 8,
  },
  nameSkeleton: {
    width: '60%',
    height: 16,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  roleSkeleton: {
    width: '40%',
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  circleSkeleton: {
    width: 20,
    height: 20,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
  },
});

export default ReplaceBatsmanSkeletonLoader;