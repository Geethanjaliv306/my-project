import { useEffect, useRef } from "react";
import { Animated,  RefreshControl, ScrollView, StyleSheet, View } from "react-native";

export const SkeletonLoader = ({ width, height, style }:any) => {
  const opacity = useRef(new Animated.Value(0.3));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity.current, {
          toValue: 1,
          useNativeDriver: true,
          duration: 500,
        }),
        Animated.timing(opacity.current, {
          toValue: 0.3,
          useNativeDriver: true,
          duration: 800,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        {
          opacity: opacity.current,
          height,
          width,
          backgroundColor: '#E1E9EE',
          borderRadius: 4,
        },
        style,
      ]}
    />
  );
};

export const playerCardSkeleton = () => {
  const styles = StyleSheet.create({
    skeletonPlayerContainer: {
        padding: 10,
    },
    skeletonPlayerCard: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
        width: "100%",
        height: 402,
    },
    skeletonBgImage: {
        opacity: 0.1,
        resizeMode: 'cover',
    },
    skeletonBgImageContainer: {
        flex: 1,
    },
    skeletonPlayerImageContainer: {
        width: 120,
        height: 120,
        borderRadius: 100,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    skeletonRow:{
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    skeletonLabel: {
        width: '100%',
        // width: "47%",
        height: 16,
    },
    skeletonCTA_Container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20,
        marginVertical: 10,
    },
    skeletonActionCTA: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        flex: 1,
        justifyContent: 'center',
        height: 40,
    },
  });

  return (
    <ScrollView>
          {[...Array(3)].map((_, index) => (
            <><View style={styles.skeletonPlayerContainer}>
                <View style={styles.skeletonPlayerCard} key={index}>
                  <SkeletonLoader style={styles.skeletonPlayerImageContainer}></SkeletonLoader>
                    {[...Array(7)].map((_,index) => (
                        <View style={styles.skeletonRow} key={index}>
                            <SkeletonLoader style={styles.skeletonLabel}></SkeletonLoader>
                        </View>
                    ))}
                    <View style={styles.skeletonCTA_Container}>
                        <SkeletonLoader style={styles.skeletonActionCTA}></SkeletonLoader>
                        <SkeletonLoader style={styles.skeletonActionCTA}></SkeletonLoader>
                    </View>
                </View>
              </View></>
        ))}
     </ScrollView>
  )
};

export const matchFixtureCardSkeleton = () => {
    const styles = StyleSheet.create({
    skeletonCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      marginBottom: 16,
      padding: 16,
      elevation: 3,
    },
    skeletonDate: {
      width: '40%',
      height: 43,
      backgroundColor: '#E0E0E0',
      marginBottom: 12,
    },
    skeletonTeams: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems:'center',
      marginBottom: 16,
    },
    skeletonTeam: {
      width: '40%',
      height: 100,
      backgroundColor: '#E0E0E0',
    },
    skeletonVs: {
      width: 30,
      height: 30,
      borderRadius: 20,
      backgroundColor: '#E0E0E0',
    },
    skeletonDetails: {
      width: '100%',
      height: 20,
      backgroundColor: '#E0E0E0',
      marginBottom: 16,
    },
    skeletonButton: {
      width: '100%',
      height: 45,
      backgroundColor: '#E0E0E0',
      borderRadius: 8,
    },
  });

  return (
    <View style={styles.skeletonCard}>
      <SkeletonLoader style={ styles.skeletonDate} />
      <View style={styles.skeletonTeams}>
        <SkeletonLoader style={ styles.skeletonTeam} />
        <SkeletonLoader style={ styles.skeletonVs} />
        <SkeletonLoader style={ styles.skeletonTeam} />
      </View>
      <SkeletonLoader style={ styles.skeletonDetails} />
      <SkeletonLoader style={ styles.skeletonButton} />
    </View>
  );
}

const VenueSkeletonLoader = ({ refreshing, onRefresh }:any) => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 16,
    },
    headerSkeleton: {
      height: 30,
      width: '50%',
      alignSelf: 'center',
      marginBottom: 20,
    },
    searchSkeleton: {
      height: 40,
      width: '100%',
      marginBottom: 20,
    },
    cardWrapper: {
      backgroundColor: '#fff',
      borderRadius: 10,
      overflow: 'hidden',
      marginBottom: 15,
    },
    image: {
      width: '100%',
      height: 200,
    },
    infoContainer: {
      paddingVertical: 12,
      paddingHorizontal: 10,
    },
    nameSkeleton: {
      height: 20,
      width: '70%',
      marginBottom: 8,
    },
    locationSkeleton: {
      height: 16,
      width: '50%',
      marginBottom: 20,
    },
    buttonSkeleton: {
      height: 40,
      width: '100%',
      borderRadius: 5,
    },
  });

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <SkeletonLoader style={styles.headerSkeleton} />
      <SkeletonLoader style={styles.searchSkeleton} />
      
      {[...Array(3)].map((_, index) => (
        <View key={index} style={styles.cardWrapper}>
          <SkeletonLoader style={styles.image} />
          <View style={styles.infoContainer}>
            <SkeletonLoader style={styles.nameSkeleton} />
            <SkeletonLoader style={styles.locationSkeleton} />
            <SkeletonLoader style={styles.buttonSkeleton} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export default VenueSkeletonLoader;