import React, { useEffect, useState, useRef, useCallback } from 'react';
import { ScrollView, View, Text, Image, TouchableOpacity, StyleSheet, TextInput, Animated, RefreshControl, Alert , Platform, ActivityIndicator, NativeSyntheticEvent, NativeScrollEvent} from 'react-native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { ScheduledMatches, ASSESTS_URL, getMatchStatus } from '@/app/services/service';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { SkeletonLoader } from '../common/skeletonLoader';
import LottieView from 'lottie-react-native';

const SCROLL_THRESHOLD = 300;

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

const MatchContainer = ({ match, onPress , matchstatus}:any) => {


  const getStatusColor = (status:any) => {
    switch (status.toLowerCase()) {
      case 'active': return '#4CAF50';
      case 'not yet started': return '#2196F3';
      case 'canceled': return '#F44336';
      case 'postponed': return '#FF9800';
      case 'completed' : return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getStatusIcon = (status:any) => {
    switch (status.toLowerCase()) {
      case 'active': return 'square-rounded';
      case 'not yet started': return 'square-rounded';
      case 'canceled': return 'square-rounded';
      case 'postponed': return 'square-rounded';
      default: return 'square-rounded';
    }
  };

  const statusColor = getStatusColor(match.status);
  const statusIcon = getStatusIcon(match.status);
  

  return (
    <>
      <View style={styles.matchContainer}>
      <View style={styles.teamsRow}>
        <View style={styles.teamInfo}>
          <Image source={{ uri: `${ASSESTS_URL}/team_logos/${match.teamAImage}` }} style={styles.teamImage} />
          <Text style={styles.teamName} numberOfLines={1}>{match.teamA}</Text>
        </View>
        <Text style={styles.vsText}>VS</Text>
        <View style={styles.teamInfo}>
          <Image source={{ uri: `${ASSESTS_URL}/team_logos/${match.teamBImage}` }} style={styles.teamImage} />
          <Text style={styles.teamName} numberOfLines={1}>{match.teamB}</Text>
        </View>
      </View>
      
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Ionicons name="location-sharp" size={14} color="#666" />
          <Text style={styles.detailText} numberOfLines={1}>{match.groundName}</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="calendar-clock" size={14} color="#666" />
          <Text style={styles.detailText}>{match.date}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={14} color="#666" />
          <Text style={styles.detailText}>{match.time}</Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <View style={styles.matchStatus}>
          <MaterialCommunityIcons name="cricket" size={14} color="#666" />
          <Text style={styles.matchStatusText}>Match Status</Text>
        </View>
        <View style={styles.statusContainer}>
          <MaterialCommunityIcons name={statusIcon} size={12} color={statusColor} />
          <Text style={[styles.statusText, { color: statusColor }]}>{match.status ? match.status : 'Pending' }</Text>
        </View>
      </View>
      
      
      {/* {match.status === 'Completed' ? null : (
        <TouchableOpacity onPress={() => onPress(match.id)} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <LinearGradient
            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}
          >
            <Text style={styles.startButtonText}>
              {match.status === 'Active' ? 'Continue' : 'Start'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      )}         */}

      {match.status === 'Completed' ? null : (
        match.status === 'Active' ? (
          <TouchableOpacity onPress={() => onPress(match.match_id , 'active')} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <LinearGradient
              colors={['#4CAF50', '#388E3C', '#2E7D32', '#1B5E20']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.startButtonText}>Continue</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => onPress(match.id , 'scheduled')} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <LinearGradient
              colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.startButtonText}>Start</Text>
            </LinearGradient>
          </TouchableOpacity>
        )
      )}


    </View>
    </>
  );
};


const StartMatchScreen = () => {
    const [matches, setMatches] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [matchstatus, setMatchStatus] = useState('');
    const [showOverlay, setShowOverlay] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const scrollViewRef = useRef(null);
    const router = useRouter();

        const loadMatches = async () => {
            setLoading(true);
            try {
                const data = await ScheduledMatches();
                const formattedMatches = data
                .filter((match: { status: any }) => match.status === 'Scheduled' || 'Active')
                .map((match: {
                  match_id: any;
                  schedule_match_status: any;
                  match_status: any;
                  ground_name: any; match_date_time: string | number | Date; id: any; ground: any; teamA_name: any; teamB_name: any; teamA_image: any; teamB_image: any; }) => {
                  const matchDate = new Date(match.match_date_time);
                  return {
                    id: match.id,
                    groundName: match.ground_name,
                    teamA: match.teamA_name,
                    teamB: match.teamB_name,
                    teamAImage: match.teamA_image,
                    teamBImage: match.teamB_image,
                    date: format(matchDate, 'MMMM-d, yyyy'),
                    time: format(matchDate, 'h:mm a'),
                    status: match.schedule_match_status,
                    matchDate,
                    match_id : match.match_id ,
                  };
                })
                .sort((a, b) => a.matchDate - b.matchDate);
                setMatches(formattedMatches);
                setLoading(false);
                setRefreshing(false);
                setMatchStatus(formattedMatches.status)
            } catch (error) {
                console.error('Error fetching matches:', error);
                setLoading(false);
                setRefreshing(false);

            }
        };

  
    // const handlePress = async (id: any) => {
    //     try {
    //         const data = await getMatchStatus(id);
    //         alert(data.MatchStatus)
    //         if (data.MatchStatus === 'Active') {
    //             router.push(`/score/${id}`);
    //         } else {
    //             router.push(`/dashboard?id=${id}&openmodal=true`);
    //         }
    //     } catch (error) {
    //         console.error("Error handling press:", error);
    //     }
    // };


    // useEffect([])


    const handlePress = async (id : any , status : any) => {

      setShowOverlay(true); 
      try {
        const data = await getMatchStatus(id , status);
        setMatchStatus(data.MatchStatus)
        if (data.MatchStatus === 'Active') {
          const timeout = setTimeout(() => {
            setShowOverlay(false);
            Alert.alert(
              'Match Already Started',
              'Scoring has already started for this match. Do you want to continue?',
              [
                {
                  text: 'Exit',
                  style: 'cancel',
                  onPress: () => {
                    setShowOverlay(false);
                  },
                },
                {
                  text: 'Yes',
                  onPress: () => {
                    setShowOverlay(false);
                    router.push(`/score/${id}`);
                  },
                },
              ],
              { cancelable: false }
            );
          }, 2500);
        } else {
          setTimeout(() => {
            setShowOverlay(false);
            router.push(`/dashboard?id=${id}&openmodal=true`);
          }, 2500); 
        }
      } catch (error) {
        console.error("Error handling press:", error);
        setShowOverlay(false);
      }
    };
    

    const filteredTeams = matches.filter(match =>
        match.teamA.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.teamB.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.groundName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.time.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.status.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderSkeleton = () => (
        <ScrollView style={styles.container}>
            {[...Array(3)].map((_, index) => (
                <View key={index} style={styles.skeletonMatchContainer}>
                    <View style={styles.skeletonHeaderContainer}>
                        <SkeletonLoader width={80} height={80} style={styles.skeletonTeamImage} />
                        <View>
                            <SkeletonLoader width={100} height={20} style={styles.skeletonTeamName} />
                            <SkeletonLoader width={30} height={20} style={styles.skeletonVS} />
                        </View>
                        <SkeletonLoader width={80} height={80} style={styles.skeletonTeamImage} />
                    </View>
                    <SkeletonLoader width="100%" height={20} style={styles.skeletonDetails} />
                    <SkeletonLoader width="100%" height={20} style={styles.skeletonDetails} />
                    <SkeletonLoader width="100%" height={20} style={styles.skeletonDetails} />
                </View>
            ))}
        </ScrollView>
    );

    useEffect(() => {
        loadMatches();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadMatches();
    }, [loadMatches]);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const scrollOffset = event.nativeEvent.contentOffset.y;
      setShowScrollTop(scrollOffset > SCROLL_THRESHOLD);
  };

  const scrollToTop = () => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

    return (
        <>
            <View style={styles.searchContainer}>
              <View style={styles.searchInputWrap}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search Team"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="black"
                />
                <TouchableOpacity style={styles.searchIcon} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <Ionicons name="search" size={24} color="#614092" />
                </TouchableOpacity>
              </View>
            </View>
            {loading ? (
                renderSkeleton()
            ) : filteredTeams.length > 0 ? (
                <ScrollView  ref={scrollViewRef}  onScroll={handleScroll} scrollEventThrottle={16} style={styles.container}  refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }>
                    {filteredTeams.map((match, index) => (
                        <MatchContainer 
                        key={index} 
                        match={match}
                        onPress={handlePress}
                        matchstatus = {matchstatus}
                        />
                    ))}
                </ScrollView>
            ) : (
                <View style={styles.teamListContainer}>
                    <Text style={styles.noTeamsText}>No matches found</Text>
                </View>
            )}

            <ScrollTopButton 
              visible={showScrollTop} 
              onPress={scrollToTop}
            />

            {showOverlay && (
              <View style={styles.overlay}>
                <LottieView
                  source={require('../../assets/images/tap-ball-with-bat-1.json')}
                  autoPlay
                  loop
                  style={styles.lottieAnimation}
                />
              </View>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f6f6f6',
        paddingHorizontal: 15,
        paddingTop: 15,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#dee2e6',
      paddingVertical:10
  },
  searchInputWrap:{
    flex: 1,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingLeft: 40,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
    fontFamily: 'SairaRegular',
    position: 'relative',
  },
  searchInput: {
      fontFamily: 'SairaRegular',
      height:40,
  },
  searchIcon: {
      position: 'absolute',
      left: 10,
      top: '50%',
      transform: [{ translateY: -12 }],
  },
    teamListContainer: {
        flexGrow: 1,
        padding: 16,
        backgroundColor: 'white',
    },
    teamsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
      },
      teamInfo: {
        alignItems: 'center',
        flex: 1,
      },
    noTeamsText: {
        textAlign: 'center',
        fontSize: 16,
        fontFamily: 'SairaRegular',
        color: '#666',
        marginTop: 20,
    },
    matchContainer: {
        borderRadius: 12,
        marginBottom: 20,
        padding: 15,
        backgroundColor:'#fff',
        height:'auto',
        width:'100%'
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 15,
    },
    teamContainer: {
        alignItems: 'center',
        flex: 1,
    },
    teamImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginBottom: 5,
        borderWidth:1,
        borderColor:'rgba(204, 204, 204, 0.5)',
        objectFit:'contain',
    },
    teamName: {
        fontSize: 14,
        fontFamily:'SairaBold',
        textAlign: 'center',
    },
    vsContainer: {
        backgroundColor: '#f0f0f0',
        borderRadius: 15,
        paddingHorizontal: 10,
        paddingVertical: 5,
        margin:'auto',
    },
    vsText: {
        fontSize: 14,
        fontFamily:'SairaSemiBold',
        color: '#FFF',
        backgroundColor: '#614092',
        borderRadius: 50,
        padding: 5,
        width:32,
        height:32,
        textAlign:'center'
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        justifyContent:'space-between',
        borderTopColor: '#e9e9e9',
        borderTopWidth: 0.4,
        paddingBottom: 5,
        paddingTop: 5
      },
    detailsContainer: {
        marginBottom: 5,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopColor: '#e9e9e9',
        borderTopWidth: 0.4,
        paddingBottom: 5,
        paddingTop: 5
    },
    detailText: {
        marginLeft: 10,
        fontSize: 14,
        color: '#666',
        flex: 1,
        fontFamily:'SairaRegular'
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent:'space-between'
    },
    statusText: {
        color: '#666',
        fontFamily:'SairaBold',
        marginLeft: 5,
        fontSize: 12,
        textTransform: 'uppercase',
    },
    matchStatus:{
      flexDirection: 'row',
    },
    matchStatusText:{
      color: '#666',
      marginLeft: 10,
      fontSize: 12,
      flexDirection:'row',
      fontFamily:'SairaRegular'
    },
    gradientButton: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        alignItems: 'center',
        borderRadius:20
      },
    startButton: {
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
        width:'100%',

    },
    startButtonText: {
        color: 'white',
        fontFamily:'SairaBold',
        fontSize: 14,
        textAlign:'center',
        alignContent:'center'
    },
    skeletonMatchContainer: {
        backgroundColor: '#fff',
        borderRadius: 15,
        marginBottom: 20,
        padding: 15,
    },
    skeletonHeaderContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    skeletonTeamImage: {
        borderRadius: 30,
    },
    skeletonTeamName: {
        marginBottom: 5,
    },
    skeletonVS: {
        alignSelf: 'center',
    },
    skeletonDetails: {
        marginBottom: 10,
    },
    skeletonStatus: {
        alignSelf: 'flex-start',
        borderRadius: 15,
        marginBottom: 15,
    },
    skeletonButton: {
        alignSelf: 'center',
        borderRadius: 20,
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    lottieAnimation: {
      width: 300,
      height: 300,
    },
    overlayText: {
      color: 'white',
      marginTop: 10,
      fontSize: 18,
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
      shadowColor: '#000',
      shadowOffset: {
          width: 0,
          height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
  },
  scrollTopButtonTouchable: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
  },
});

export default StartMatchScreen;