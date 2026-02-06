import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SkeletonTabLoaderProps {
  type: 'info' | 'live' | 'scorecard' | 'squad';
}

const SkeletonTabLoader: React.FC<SkeletonTabLoaderProps> = ({ type }) => {
  const animatedValue = new Animated.Value(0);

  React.useEffect(() => {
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

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const renderInfoSkeleton = () => (
    <View style={styles.container}>
      <Animated.View style={[styles.header, { opacity }]} />
      <View style={styles.content}>
        <Animated.View style={[styles.row, { opacity }]} />
        <Animated.View style={[styles.row, { opacity, width: '90%' }]} />
        <Animated.View style={[styles.row, { opacity, width: '80%' }]} />
      </View>
    </View>
  );

  const renderLiveSkeleton = () => (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[styles.scoreBox, { opacity }]} />
        <View style={styles.battingSection}>
          <Animated.View style={[styles.row, { opacity }]} />
          <Animated.View style={[styles.row, { opacity }]} />
          <Animated.View style={[styles.row, { opacity }]} />
        </View>
      </View>
    </View>
  );

  const renderScorecardSkeleton = () => (
    <View style={styles.container}>
      <Animated.View style={[styles.table, { opacity }]}>
        <View style={styles.tableHeader}>
          <Animated.View style={[styles.headerCell, { flex: 2, opacity }]} />
          <Animated.View style={[styles.headerCell, { flex: 1, opacity }]} />
          <Animated.View style={[styles.headerCell, { flex: 1, opacity }]} />
          <Animated.View style={[styles.headerCell, { flex: 1, opacity }]} />
          <Animated.View style={[styles.headerCell, { flex: 1, opacity }]} />
        </View>
        {[1, 2, 3, 4].map((_, index) => (
          <View key={index} style={styles.tableRow}>
            <Animated.View style={[styles.cell, { flex: 2, opacity }]} />
            <Animated.View style={[styles.cell, { flex: 1, opacity }]} />
            <Animated.View style={[styles.cell, { flex: 1, opacity }]} />
            <Animated.View style={[styles.cell, { flex: 1, opacity }]} />
            <Animated.View style={[styles.cell, { flex: 1, opacity }]} />
          </View>
        ))}
      </Animated.View>
    </View>
  );

  const renderSquadSkeleton = () => (
    <View style={styles.container}>
      <View style={styles.teamSection}>
        <Animated.View style={[styles.teamHeader, { opacity }]} />
        {[1, 2, 3, 4].map((_, index) => (
          <Animated.View key={index} style={[styles.playerRow, { opacity }]} />
        ))}
      </View>
      <View style={[styles.teamSection, styles.marginTop]}>
        <Animated.View style={[styles.teamHeader, { opacity }]} />
        {[1, 2, 3, 4].map((_, index) => (
          <Animated.View key={index} style={[styles.playerRow, { opacity }]} />
        ))}
      </View>
    </View>
  );

  const renderContent = () => {
    switch (type) {
      case 'info':
        return renderInfoSkeleton();
      case 'live':
        return renderLiveSkeleton();
      case 'scorecard':
        return renderScorecardSkeleton();
      case 'squad':
        return renderSquadSkeleton();
      default:
        return null;
    }
  };

  return renderContent();
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  header: {
    height: 40,
    backgroundColor: '#E1E9EE',
    borderRadius: 4,
    marginBottom: 20,
  },
  content: {
    flex: 1,
  },
  row: {
    height: 20,
    backgroundColor: '#E1E9EE',
    borderRadius: 4,
    marginBottom: 12,
  },
  scoreBox: {
    height: 100,
    backgroundColor: '#E1E9EE',
    borderRadius: 8,
    marginBottom: 20,
  },
  battingSection: {
    marginTop: 20,
  },
  table: {
    flex: 1,
    backgroundColor: '#E1E9EE',
    borderRadius: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#D0D0D0',
  },
  headerCell: {
    height: 20,
    backgroundColor: '#E1E9EE',
    marginHorizontal: 4,
    borderRadius: 4,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cell: {
    height: 20,
    backgroundColor: '#E1E9EE',
    marginHorizontal: 4,
    borderRadius: 4,
  },
  teamSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
  },
  teamHeader: {
    height: 30,
    backgroundColor: '#E1E9EE',
    borderRadius: 4,
    marginBottom: 16,
  },
  playerRow: {
    height: 24,
    backgroundColor: '#E1E9EE',
    borderRadius: 4,
    marginBottom: 12,
  },
  marginTop: {
    marginTop: 20,
  },
});

export default SkeletonTabLoader;