import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
  Dimensions,
  Platform,
  TextInput,
  TouchableOpacity,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { fetchTeams } from '@/app/services/service';
import { Image } from 'expo-image';
import HeaderLayout from '../header';
import { ASSESTS_URL, API_URL,} from '@/app/services/service';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { MaterialIcons } from '@expo/vector-icons';
import ShareButton from '../common/shareButton';

const { width } = Dimensions.get('window');
const cardWidth = width - 30;
const SCROLL_THRESHOLD = 300;

const ShimmerEffect = () => {
  const shimmerAnimated = new Animated.Value(0);

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimated, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnimated, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmerAnimated]);


  const shimmerTranslate = shimmerAnimated.interpolate({
    inputRange: [0, 1],
    outputRange: [-cardWidth, cardWidth],
  });

  return (
    <View style={styles.shimmerContainer}>
      <Animated.View
        style={[
          styles.shimmerGradient,
          {
            transform: [{ translateX: shimmerTranslate }],
          },
        ]}
      />
    </View>
  );
};

const CustomSkeletonLoader = () => {
  return Array(3).fill(0).map((_, index) => (
    <View key={index} style={styles.skeletonCard}>
      <View style={styles.skeletonLogoContainer}>
        <ShimmerEffect />
      </View>
      <View style={styles.skeletonText}>
        <ShimmerEffect />
      </View>
    </View>
  ));
};

const TeamCard = ({ team, onPress }:any) => {
  const scale = new Animated.Value(1);

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    //<Link
      //href={{
        //pathname: `/teams/${team.name.toLowerCase().replace(/\s+/g, '-')}`,
        //params: { teamSlug: team.name, teamId: team.id }
      //}}
      //asChild
      //key={team.id}
    //>
      <Pressable
        onPress={() => {
          animatePress();
          onPress?.();
        }}
      >
        <Animated.View style={[
          styles.card,
          { transform: [{ scale }] }
        ]}>
          <LinearGradient
            colors={['#614092', '#614092']}
            style={styles.cardGradient}
          >
            <View style={styles.logoContainer}>
              <Image
                source={{ uri: `${ASSESTS_URL}/team_logos/${team.logo}` }}
                style={styles.cardLogo}
                contentFit="contain"
                transition={1000}
              />
            </View>
            <Text style={styles.cardText}>{team.name}</Text>
          </LinearGradient>
        </Animated.View>
      </Pressable>
    //</Link>
  );
};

const NoTeamsFound = ({ message }:any) => (
  <View style={styles.noTeamsContainer}>
    <Text style={styles.noTeamsText}>{message}</Text>
  </View>
);

const ScrollTopButton = ({ onPress, visible }:any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  return (
    <Animated.View 
      style={[
        styles.scrollTopButton,
        {
          opacity: fadeAnim,
          transform: [{
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          }],
        }
      ]}
    >
      <TouchableOpacity 
        onPress={onPress}
        style={styles.scrollTopButtonTouchable}
        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
      >
        <MaterialIcons name="keyboard-arrow-up" size={24} color="#ffffff" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [error, setError] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollViewRef = useRef(null);
  const contentRef = useRef<View>(null);
  

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.y;
    setShowScrollTop(scrollOffset > SCROLL_THRESHOLD);
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const loadTeams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchTeams();

      if (data && data.Teams) {
        setTeams(data.Teams);
      } else {
        setError('No teams available');
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      setError('Failed to load teams');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const filteredTeams = React.useMemo(() => {
    let filtered = [...teams];
    
    if (searchQuery.trim()) {
      filtered = filtered.filter(team => 
        team.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
      );
    }
    
    return filtered.sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      return sortOrder === 'asc' 
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA);
    });
  }, [teams, searchQuery, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder(current => current === 'asc' ? 'desc' : 'asc');
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTeams();
    setRefreshing(false);
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return <CustomSkeletonLoader />;
    }

    if (error) {
      return <NoTeamsFound message={error} />;
    }

    if (filteredTeams.length === 0) {
      return <NoTeamsFound message="No teams found matching your search" />;
    }

    return filteredTeams.map((team) => (
      <TeamCard
        key={team.id}
        team={team}
        onPress={() => {}}
      />
    ));
  };

  return (
    <View style={styles.teamsBodyWrapper} ref={contentRef} collapsable={false}>
      <HeaderLayout contentRef={contentRef}/>
      <View style={styles.headerContainer}>
          <Text style={styles.text}>Teams</Text>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search teams..."
              placeholderTextColor="rgba(255, 255, 255, 0.7)"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity
              style={styles.sortButton}
              onPress={toggleSortOrder}
            >
              <MaterialCommunityIcons 
                name={sortOrder === 'asc' ? 'sort-alphabetical-ascending' : 'sort-alphabetical-descending'} 
                size={24} color="#ffffff" 
              />
            </TouchableOpacity>
            <ShareButton viewRef={contentRef} marginLeft={6} marginRight={0}/>
          </View>
      </View>
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        onScroll={handleScroll}
        scrollEventThrottle={16}

        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4a0072"
            colors={['#4a0072']}
          />
        }
      >
        {renderContent()}
      </ScrollView>
      <ScrollTopButton 
      visible={showScrollTop} 
      onPress={scrollToTop}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  teamsBodyWrapper: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    position:'relative'
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8542D8',
    padding: 16,
    paddingVertical:10
  },
  gradientBackground: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding:16,
    alignItems:'center'
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
    letterSpacing: 0.5,
    textAlign: 'left',
    marginRight:10,
  },
  scrollContainer: {
    padding: 15,
    position:'relative'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 15,
    color: '#fff',
    fontFamily: 'SairaRegular',
    marginRight: 10,
    alignContent:'center'
  },
  sortButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noTeamsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noTeamsText: {
    fontFamily: 'SairaRegular',
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    width: '100%',
    overflow: 'hidden',
  },
  cardGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: '100%',
    height: 150,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cardLogo: {
    width: '100%',
    height: '100%',
  },
  cardText: {
    fontSize: 20,
    color: '#fff',
    fontFamily: 'SairaRegular',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  skeletonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 20,
    width: cardWidth,
    height: 280,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  skeletonLogoContainer: {
    width: 175,
    height: 175,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
  },
  skeletonText: {
    width: 150,
    height: 30,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  shimmerContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  shimmerGradient: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ skewX: '-20deg' }],
  },
  scrollTopButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#8542D8',
    borderRadius: 30,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 1000,
  },
  scrollTopButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
