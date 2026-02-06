import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Dimensions, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
// import { Trophy, AlertCircle, Crown } from 'lucide-react';
import Icon from 'react-native-vector-icons/Ionicons';
import { ASSESTS_URL, getLeadingBatters, getLeadingBowlers } from '@/app/services/service';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ShareButton from '../common/shareButton';

const PlayerStatsCard = ({category, selectedSeasonId , contentRef, selectedTeam }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [currentCategory, setCurrentCategory] = useState(category);
  const [playerStats, setPlayerStats] = useState(null);
  const [loading, setLoading] = useState(true);

  console.log("playerStats" , playerStats);



  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentCategory(category);
    });
  }, [category]);


  useEffect(() => {
    const fetchPlayerStats = async () => {
      setLoading(true);
      try {
        const teamFilter = selectedTeam !== 'All Teams' ? selectedTeam : null;
        if (currentCategory === 'Batting') {
          const data = await getLeadingBatters(selectedSeasonId, teamFilter);
          setPlayerStats(data);
        } else {
          const data = await getLeadingBowlers(selectedSeasonId, teamFilter);
          setPlayerStats(data);
        }
      } catch (error) {
        console.error("Error fetching player stats:", error);
        setPlayerStats(null);
      } finally {
        setLoading(false);
      }
    };
    
    if (currentCategory) fetchPlayerStats();

  }, [currentCategory, selectedSeasonId, selectedTeam]);

  const renderEmptyState = () => (
    <LinearGradient
      colors={['#4c1d95', '#111827']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Animated.View style={[styles.emptyStateContainer, { opacity: fadeAnim }]}>
        <View style={styles.emptyStateContent}>
          {/* <AlertCircle size={48} color="#9ca3af" style={styles.emptyStateIcon} /> */}
          <Icon name="alert-circle" size={48} color="#9ca3af" style={styles.emptyStateIcon} />
          <Text style={styles.emptyStateTitle}>Just a Moment!</Text>
          <Text style={styles.emptyStateDescription}>
            We're gathering the latest stats for you. Hang tight, it won't be long!
          </Text>
          <View style={styles.emptyStateTrophy}>
            {/* <Trophy size={64} color="#6d28d9" style={styles.trophyIcon} /> */}
            <Icon name="trophy" size={64} color="#6d28d9" style={styles.trophyIcon} />
          </View>
        </View>
      </Animated.View>
    </LinearGradient>
  );
  

  const renderNoDataState = () => (
    <LinearGradient
      colors={['#4c1d95', '#111827']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Animated.View style={[styles.emptyStateContainer, { opacity: fadeAnim }]}>
        <View style={styles.emptyStateContent}>
          {/* <AlertCircle size={48} color="#9ca3af" style={styles.emptyStateIcon} /> */}
          <Icon name="alert-circle" size={48} color="#9ca3af" style={styles.emptyStateIcon} />
          <Text style={styles.emptyStateTitle}>No Leader Board Yet</Text>
          <Text style={styles.emptyStateDescription}>
           Stats will appear here once players start scoring in this season
          </Text>
          <View style={styles.emptyStateTrophy}>
            {/* <Trophy size={64} color="#6d28d9" style={styles.trophyIcon} /> */}
            <Icon name="trophy" size={64} color="#6d28d9" style={styles.trophyIcon} />
          </View>
        </View>
      </Animated.View>
    </LinearGradient>
  );

  const renderLeaderBadge = () => (
    <View style={styles.leaderBadge}>
      {/* <Crown size={20} color="#FFD700" /> */}
      {/* <Icon name="crown" size={20} color="#FFD700" /> */}
      <Text style={[styles.leaderText,{maxWidth:200,textAlign:'center'}]} numberOfLines={2} >
        {/* {currentCategory === 'Batting' ? 'Leading Run Scorer' : 'Leading Wicket Taker'} */}
        {selectedTeam !== 'All Teams' 
          ? `${selectedTeam}'s ${currentCategory === 'Batting' ? 'Best Batter' : 'Best Bowler'}`
          : currentCategory === 'Batting' ? 'Leading Run Scorer' : 'Leading Wicket Taker'}
      </Text>
      <View style={{position:'absolute',right:0,top:0}}>
        <ShareButton viewRef={contentRef} marginLeft={0}/>
      </View>
    </View>
  );

  
  
  const renderStats = () => {
    const isBatting = currentCategory === 'Batting';
  
    return (
      <LinearGradient
        colors={['#4c1d95', '#111827']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {renderLeaderBadge()}
          <View style={styles.profileSection}>
            <View style={[styles.profileImageContainer, styles.leaderImageContainer]}>
              {playerStats?.PlayerImage ? 
              <Image
                source={{ uri: `${ASSESTS_URL}/player_images/${playerStats?.PlayerImage}` }}
                style={styles.profileImage}
              />
                :
              <Image
                source={require('../../assets/images/score-card/batterz.png')}
                style={styles.profileImage}
              />}
              <View style={styles.crownIconContainer}>
                {/* <Crown size={1} color="#FFD700" /> */}
                {/* <Icon name="crown" size={1} color="#FFD700" /> */}
                <MaterialCommunityIcons name="crown" size={16} color="#FFD700" />
              </View>
            </View>
            <View style={styles.playerInfo}>
              <Text style={[styles.playerName,{maxWidth:175}]} numberOfLines={1} ellipsizeMode='tail'>
                {playerStats?.player}
              </Text>
              <View style={styles.teamInfo}>
              <Text style={[styles.teamName,{maxWidth:175}]} ellipsizeMode='tail' numberOfLines={2}>
                  {playerStats?.team}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={styles.statsGrid}>
            {isBatting ? (
              <>
                <StatBox
                  label="Runs"
                  value={playerStats?.total_runs || 0}
                  isHighlighted={true}
                />
                <StatBox label="Matches" value={playerStats?.matches_played || 0} isHighlighted={undefined} />
                <StatBox label="Strike Rate" value={parseFloat(playerStats?.strike_rate || 0).toFixed(2)} isHighlighted={undefined} />
              </>
            ) : (
              <>
                <StatBox
                  label="Wickets"
                  value={playerStats?.total_wickets || 0}
                  isHighlighted={true}
                />
                <StatBox label="Matches" value={playerStats?.matches_played || 0} isHighlighted={undefined} />
                <StatBox label="Economy" value={(playerStats?.economy_rate) || 0.00} isHighlighted={undefined} />
              </>
            )}
          </View>
          
          <View style={styles.additionalStats}>
            {isBatting ? (
              <>
                <StatItem label="Highest Score" value={playerStats?.highest_score || 0} />
                <View style={styles.divider} />
                <StatItem label="50s/100s" value={`${playerStats?.fifties_count || 0}/${playerStats?.hundreds_count || 0}`} />
              </>
            ) : (
              <>
                <StatItem label="Maidens" value={playerStats?.total_maidens || 0} />
                <View style={styles.divider} />
                <StatItem label="3 Wickets" value={playerStats?.three_wicket_hauls || 0} />
                <View style={styles.divider} />
                <StatItem label="5 Wickets" value={playerStats?.five_wicket_hauls || 0} />
              </>
            )}
          </View>
        </Animated.View>
      </LinearGradient>
    );
  };
  

  // return <>{!playerStats ? renderEmptyState() : renderStats()}</>;
  return (
    <>
      {!selectedSeasonId && !playerStats
        ? renderEmptyState()
        : (!playerStats || Object.keys(playerStats).length === 0) 
        ? renderNoDataState() 
        : renderStats()
      }
    </>
  );
};

const StatBox = ({ label, value, isHighlighted }) => (
  <View style={[styles.statBox, isHighlighted && styles.highlightedStatBox]}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const StatItem = ({ label, value }) => (
  <View style={styles.statItem}>
    <Text style={styles.statItemLabel}>{label}</Text>
    <Text style={styles.statItemValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    width: Dimensions.get('window').width,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20
  },
  profileImageContainer: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
  },
  playerInfo: {
    marginTop: 12,
  },
  playerName: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    color: 'white',
  },
  teamInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  teamName: {
    color: '#E5E7EB',
    fontSize: 14,
    marginLeft: 0,
    fontFamily:'SairaRegular',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  statBox: {
    backgroundColor: 'rgba(76, 29, 149, 0.3)',
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    width: '30%',
  },
  statValue: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: '#E5E7EB',
    marginTop: 4,
    fontFamily:'SairaRegular'
  },
  additionalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    backgroundColor: 'rgba(76, 29, 149, 0.3)',
    borderRadius: 12,
    padding: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  statItemLabel: {
    fontSize: 14,
    color: '#E5E7EB',
    fontFamily:'SairaRegular'
  },
  statItemValue: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: 'white',
    marginTop: 4,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyStateContent: {
    alignItems: 'center',
  },
  emptyStateIcon: {
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily:'SairaRegular',
    color: '#f3f4f6',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 24,
    fontFamily:'SairaRegular'
  },
  emptyStateTrophy: {
    marginTop: 16,
    opacity: 0.6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  loadingText: {
    color: '#f3f4f6',
    fontSize: 16,
  },
  leaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingBottom:20,
    // borderRadius: 20,
    // marginBottom: 12,
    justifyContent:'center',
    position:'relative'
  },
  leaderText: {
    color: '#FFD700',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
  },
  leaderImageContainer: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  crownIconContainer: {
    position: 'absolute',
    top: -12,
    right: -12,
    backgroundColor: 'rgba(76, 29, 149, 0.8)',
    borderRadius: 6,
    padding: 4,
    borderWidth: 1,
    borderColor: '#FFD700',
    zIndex:999
  },
  highlightedStatBox: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
 
});

export default PlayerStatsCard;
