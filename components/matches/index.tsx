import React, { useEffect, useState, useCallback, useRef, useMemo, RefObject } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList, RefreshControl, Modal, TextInput, Animated, AppState, Dimensions, Keyboard, TouchableWithoutFeedback, NativeScrollEvent, NativeSyntheticEvent, PressableAndroidRippleConfig, StyleProp, TextStyle, ViewStyle, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {FontAwesome, FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MatchFixtures, ASSESTS_URL, SOCKET_URL, getCurrentTeamScore, initiateSocket } from '@/app/services/service';
import { format } from 'date-fns';
import { matchFixtureCardSkeleton } from '../common/skeletonLoader';
import io from "socket.io-client";
import { Socket } from 'dgram';
import { TabView, SceneMap, TabBar, NavigationState, Route, SceneRendererProps, TabBarIndicatorProps, TabBarItemProps } from 'react-native-tab-view';
import AppModal from '../common/AppModal';
import { ScrollView } from 'react-native';
import NoResults from './noResults';
import LiveStatusBadge from './liveStatusBadge';
import { Scene, Event } from 'react-native-tab-view/lib/typescript/src/types';
import ShareButton from '../common/shareButton';


interface Match {
  year: any;
  status: string;
  id: string;
  groundName: string;
  teamA: string;
  teamB: string;
  teamAImage: string;
  teamBImage: string;
  day: string;
  date: string;
  month: string;
  time: string;
  groupName: string;
  round: string;
}

const getRealTimeUserCount = () => Math.floor(Math.random() * 1000) + 500;
const initialLayout = { width: Dimensions.get('window').width };
const SCROLL_THRESHOLD = 300;

interface MatchFixtureProps {
  contentRef: RefObject<View>;
}


const MatchFixture: React.FC<MatchFixtureProps> = ({ contentRef }) => {
  const router = useRouter();

  const [matches, setMatches] = useState<Match[]>([]); 
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userCounts, setUserCounts] = useState<any>({});
  const [socket, setSocket] = useState<Socket|any>(null);
  const [allMatches, setAllMatches] = useState<Match[]>([]); // Store all matches
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]); 
  const [seasonOptions, setSeasonOptions] = useState([]);
  const [teamOptions, setTeamOptions] = useState([]);
  const [venueOptions, setVenueOptions] = useState([]);
  const [groupOptions, setGroupOptions] = useState([]);
  const [roundOptions, setRoundOptions] = useState([]);
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [selectedVenue, setSelectedVenue] = useState('all');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [selectedRound, setSelectedRound] = useState('all');
  const [activeFilterCount, setActiveFilterCount] = useState(0);
  const [tempFilters, setTempFilters] = useState({
    season: 'all',
    team: 'all',
    venue: 'all',
    group: 'all',
    round: 'all',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState('season');
  const [recentSelections, setRecentSelections] = useState({
    season: [],
    team: [],
    venue: []
  });
  const [routes] = useState([
    { key: 'live', title: 'Live' },
    { key: 'upcoming', title: 'Upcoming' },
    { key: 'completed', title: 'Completed' },
  ]);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [showLiveScrollTop, setShowLiveScrollTop] = useState(false);
  const [showUpcomingScrollTop, setShowUpcomingScrollTop] = useState(false);
  const [showCompletedScrollTop, setShowCompletedScrollTop] = useState(false);

  const liveScrollViewRef = useRef(null);
  const upcomingScrollViewRef = useRef(null);
  const completedScrollViewRef = useRef(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>, tabType: string) => {
    const scrollOffset = event.nativeEvent.contentOffset.y;
    switch (tabType) {
      case 'live':
        if (scrollOffset > SCROLL_THRESHOLD) {
          setShowLiveScrollTop(true);
        } else {
          setShowLiveScrollTop(false);
        }
        break;
      case 'upcoming':
        if (scrollOffset > SCROLL_THRESHOLD) {
          setShowUpcomingScrollTop(true);
        } else {
          setShowUpcomingScrollTop(false);
        }
        break;
      case 'completed':
        if (scrollOffset > SCROLL_THRESHOLD) {
          setShowCompletedScrollTop(true);
        } else {
          setShowCompletedScrollTop(false);
        }
        break;
    }
  };

  const handleScrollToTop = (tabType: string) => {
    switch (tabType) {
      case 'live':
        if (liveScrollViewRef.current) {
          liveScrollViewRef.current.scrollToOffset({ offset: 0, animated: true });
        }
        break;
      case 'upcoming':
        if (upcomingScrollViewRef.current) {
          upcomingScrollViewRef.current.scrollToOffset({ offset: 0, animated: true });
        }
        break;
      case 'completed':
        if (completedScrollViewRef.current) {
          completedScrollViewRef.current.scrollToOffset({ offset: 0, animated: true });
        }
        break;
    }
  };
  const connectSocket = (matches:any) => {
    const webSocket = initiateSocket();
    setSocket((prev:any) => {
      if(prev != null){
        prev.ofAny();
        prev.disconnect();
        return webSocket;
      }
    });
    webSocket.on('connect', () => {
      console.warn('Match Fixtures socket connected...');
      webSocket.on('set-live-user', (data) => {
        console.warn('live-user-count triggered');
        webSocket.off('get-live-user')
        let obj:any = {}
        data.forEach((v:any) => {
          obj[v.scheduleMatchId] = v.userCount;
        });
        setUserCounts((prev:any) => {
          return {
            ...prev,
            ...obj,
          }
        });
        webSocket.disconnect();
      })
      const matchIds = matches.filter((e:any) => {
        if(e.status == 'Live') return true;
        return;
      }).map((e:any) => e ? e.id : -1);
      webSocket.emit('get-live-user', matchIds);
    })

    return webSocket;
  }
  const loadMatches = async () => {
    try {
      setLoading(true);
      const data = await MatchFixtures();
      
      const normalizeMatches = (matchesData: any[], status: string) => {
        const matchArray = Array.isArray(matchesData) 
          ? matchesData 
          : Object.values(matchesData);
        
        return matchArray.map((match:any) => ({
          ...match,
          status: status
        }));
      };
  
      const combinedMatches = [
        ...(normalizeMatches(data.live || [], 'Live')),
        ...(normalizeMatches(data.upcoming || [], 'Not Yet Started')),
        ...(normalizeMatches(data.completed || [], 'Completed')),
        ...(normalizeMatches(data.cancelled || [], 'Cancelled')),
        ...(normalizeMatches(data.canceled || [], 'Cancelled'))
      ];
  
      const formattedMatches = combinedMatches.map((match:any) => ({
        id: match.id,
        groundName: match.ground || 'Venue Not Specified',
        groupName: match?.group_name || "Group Not Specified",
        roundName: match?.round_name || 'Round Not Specified',
        teamA: match.teamA_name || `Team ${match.team1}`,
        teamB: match.teamB_name || `Team ${match.team2}`,
        teamAImage: match.teamA_image,
        teamBImage: match.teamB_image,
        day: match.match_date_time 
          ? format(new Date(match.match_date_time), 'd')
          : '',
        date: match.match_date_time 
          ? format(new Date(match.match_date_time), 'EEEE').toUpperCase()
          : '',
        month: match.match_date_time 
          ? format(new Date(match.match_date_time), 'MMMM').toUpperCase()
          : '',
        time: match.match_date_time 
          ? format(new Date(match.match_date_time), 'h:mm a')
          : '',
        teamAId: match.team1,
        teamBId: match.team2,
        year: match.match_date_time 
          ? format(new Date(match.match_date_time), 'yyyy')
          : '',
        formattedDate: match.match_date_time 
          ? format(new Date(match.match_date_time),'MMMM d, yyy')
          : '',
        status: match.status,
        teamAScore: match.teamA_score || '0/0',
        teamBScore: match.teamB_score || '0/0',
        category: match.category,
        type: match.type,
        numberOfOvers: match.number_of_overs,
        tournamentId: match.tournament_id,
        seasonId: match.tournament_id,
        tournamentName: match.tournament_name,
        matchResult: match.result,
        matchId: match.matchId,
        matchDateTime: match.match_date_time 
          ? new Date(match.match_date_time)
          : new Date(),
        teamAovers:match.teamAovers,
        teamBovers:match.teamBovers,
        isTeamAWon: match.is_teamA_won,
        isTeamBWon: match.is_teamB_won,
      }));
  
      const seasonOptions = [
        { label: 'All Seasons', value: 'all' },
        ...(data.getSeasons || []).map((season: any) => ({ 
          label: season.name,
          value: season.id.toString()
        }))
      ];
  
      const uniqueTeams = [...new Set([
        ...combinedMatches.map(match => ({ 
          id: match.team1, 
          name: match.teamA_name || `Team ${match.team1}` 
        })),
        ...combinedMatches.map(match => ({ 
          id: match.team2, 
          name: match.teamB_name || `Team ${match.team2}` 
        }))
      ].map(JSON.stringify))].map(JSON.parse);

      const uniqueGroups = [...new Set(
        combinedMatches
          .map(match => match.group_name)
          .filter(group => group)
      )];

      const uniqueRounds = [...new Set(
        combinedMatches
          .map(match => match?.round_name)
          .filter(round => round)
      )];

      const groupOptions = [
        { label: 'All Groups', value: 'all' },
        ...uniqueGroups.map(group => ({
          label: group || 'Ungrouped',
          value: group || 'ungrouped'
        }))
      ];

      const roundOptions = [
        { label: 'All Rounds', value: 'all' },
        ...uniqueRounds.map(round => ({
          label: round || 'No Round',
          value: round || 'no-round'
        }))
      ];
  
      const teamOptions = [
        { label: 'All Teams', value: 'all' },
        ...uniqueTeams.map(team => ({ 
          label: team.name, 
          value: team.id.toString()
        }))
      ];
  
      const uniqueVenues = [...new Set(
        combinedMatches
          .map(match => match.ground)
          .filter(venue => venue)
      )];
  
      const venueOptions = [
        { label: 'All Venues', value: 'all' },
        ...uniqueVenues.map(venue => ({ 
          label: venue, 
          value: venue 
        }))
      ];
  
      setSeasonOptions(seasonOptions);
      setTeamOptions(teamOptions);
      setVenueOptions(venueOptions);
      setGroupOptions(groupOptions);
      setRoundOptions(roundOptions);
      
      setAllMatches(formattedMatches);
      setFilteredMatches(formattedMatches);
      setMatches(formattedMatches);
      
      return formattedMatches;
    } catch (error) {
      console.error("Error loading matches:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };
  
  const getMatchCounts = (matches:any) => {
    return {
      live: matches.filter((match: { status: string; }) => match?.status === 'Live').length,
      upcoming: matches.filter((match: { status: string; }) => match?.status === 'Not Yet Started').length,
      completed: matches.filter((match: { status: string; }) => 
        match?.status === 'Completed' || 
        match?.status === 'Cancelled' ||
        match?.status === 'Canceled'
      ).length
    };
  };
  
  const getFilteredOptions = (options: any[], query: string) => {
    if (!query) return options;
    return options.filter((option: { label: string; }) => 
      option.label.toLowerCase().includes(query.toLowerCase())
    ).sort((a: { label: string; }, b: { label: string; }) => {
      // Sort exact matches first
      const aExact = a.label.toLowerCase() === query.toLowerCase();
      const bExact = b.label.toLowerCase() === query.toLowerCase();
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      
      // Then sort by starts with
      const aStartsWith = a.label.toLowerCase().startsWith(query.toLowerCase());
      const bStartsWith = b.label.toLowerCase().startsWith(query.toLowerCase());
      if (aStartsWith && !bStartsWith) return -1;
      if (!aStartsWith && bStartsWith) return 1;
      
      // Finally sort alphabetically
      return a.label.localeCompare(b.label);
    });
  };

    // Add a function to handle recent selections
    const addToRecentSelections = (type: string | number, value: any) => {
      setRecentSelections(prev => {
        const currentSelections = prev[type] || [];
        const newSelections = [value, ...currentSelections.filter((v: any) => v !== value)].slice(0, 5);
        return {
          ...prev,
          [type]: newSelections
        };
      });
    };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadMatches().then((res:any) => {
      //It's just for safety
      socket?.offAny();
      socket?.disconnect();
      setSocket(null);
      connectSocket(res);
      setRefreshing(false)
    });
  }, []);

  useEffect(() => {
    let socket:any = null;
    loadMatches().then((res: any) => {
     socket = connectSocket(res);
    })
    return () => {
      if(socket){
        socket.offAny();
        socket.disconnect();
      }
    }
  }, []);

  useEffect(() => {
    const count = [
      selectedSeason !== 'all',
      selectedTeam !== 'all',
      selectedVenue !== 'all',
      selectedGroup !== 'all',
      selectedRound !== 'all'
    ].filter(Boolean).length;
    setActiveFilterCount(count);
  }, [selectedSeason, selectedTeam, selectedVenue, selectedGroup, selectedRound]);

  useEffect(() => {
    console.warn("📌 contentRef received in MatchFixture:", contentRef?.current);
  }, [contentRef]);

  const renderMatchCard = ({ item }:any) => (
    <MatchCard
      item={item}
      onPress={() => router.push({pathname: 'MatchCenter',params: {matchId: `${JSON.stringify(item)}`} })}
      userCount={userCounts[item.id] || 0}
    />
  );

  const getMatchStatus = (match:any) => {
    const status = match.status;
    if(status == 'scheduled'){
      return "Not Yet Started";
    }else if(status == 'active') {
      return "Live";
    }else if(status == 'completed'){
      return "Completed";
    }
  };


  const toggleFilterModal = () => {
    setFilterModalVisible(!isFilterModalVisible);
  };

  const applyFilters = () => {
    setSelectedSeason(tempFilters.season);
    setSelectedTeam(tempFilters.team);
    setSelectedVenue(tempFilters.venue);
    setSelectedGroup(tempFilters.group);
    setSelectedRound(tempFilters.round);
    
    const filtered = allMatches.filter(match => {
      const seasonMatch = tempFilters.season === 'all' || 
        match.seasonId.toString() === tempFilters.season.toString();
      const teamMatch = tempFilters.team === 'all' || 
        match.teamAId.toString() === tempFilters.team || 
        match.teamBId.toString() === tempFilters.team;
      const venueMatch = tempFilters.venue === 'all' || 
        match.groundName === tempFilters.venue;
      const groupMatch = tempFilters.group === 'all' ||
        match.groupName === tempFilters.group;
      const roundMatch = tempFilters.round === 'all' ||
        match.roundName === tempFilters.round;
      
      return seasonMatch && teamMatch && venueMatch && groupMatch && roundMatch;
    });
    
    setFilteredMatches(filtered);
    setMatches(filtered);
    setFilterModalVisible(false);
    setSearchQuery('');
  };

  const getStatusStyle = (status: any) => {
    switch (status) {
      case 'Live':
        return styles.statusLive;
      case 'Pending':
        return styles.statusPending;
      case 'Canceled':
        return styles.statusCanceled;
      case 'Completed':
        return styles.statusLive;
      case 'Not Yet Started':
          return styles.statusDefault;
      default:
        return styles.statusDefault;
    }
  };

  const resetFilters = () => {
    setTempFilters({
      season: 'all',
      team: 'all',
      venue: 'all',
      group: 'all',
      round: 'all'
    });
  };

  const ScrollTopButton = ({ onPress, visible }) => {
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
          {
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
          style={{
            width: '100%',
            height: '100%',
            justifyContent: 'center',
            alignItems: 'center',
          }}
          hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
        >
          <MaterialIcons name="keyboard-arrow-up" size={24} color="#ffffff" />
        </TouchableOpacity>
      </Animated.View>
    );
  };
  
  const MatchCard = ({ item, onPress, userCount}: any) => {
    const liveDotPulse = useRef(new Animated.Value(1)).current;
    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(liveDotPulse, {
            toValue: 1.6,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(liveDotPulse, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, [liveDotPulse]);
  
    const capitalize = (str: string) => {
      if (typeof str !== 'string') return str; // ensure it's a string
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    const TeamContainer = ({ team, image, score, isHomeTeam, overs, isWon }:any) => (
      <View style={styles.teamContainer}>
        <View
          style={[
            styles.logoContainer,
          ]}
        >
          <Image 
            style={styles.logo} 
            source={{ uri: `${ASSESTS_URL}/team_logos/${image}` }} 
          />
        {isWon && <Text style={{position:'absolute',top:-12,right:-12}}><FontAwesome name="trophy" size={24} color="#FFAA00" /></Text>}
        </View>
        <Text style={styles.teamName} numberOfLines={1} ellipsizeMode="tail">
          {team}
        </Text>
        {(item.status === "Live" || item.status == 'Completed' || item.status === "Cancelled") && (
          <View style={styles.scoreTextContainer}>
            <View style={styles.scoreTextWrapper}>
              <Text style={styles.scoreText}>{score}</Text>
            </View>
            <Text style={{fontSize:12,fontFamily:'SairaSemiBold'}}>Over: {overs}</Text>
          </View>
        )}
      </View>
    );
    return (
      <TouchableOpacity style={styles.matchCard} onPress={onPress} activeOpacity={1}>
        <View style={styles.topContainer}>
          <View style={styles.dateContainer}>
            <Text style={styles.day}>{item.day}</Text>
            <View style={styles.dateMonthContainer}>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.month}>{item.month}</Text>
            </View>
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
          </View>
           {item.status === "Live" && (
            <View style={styles.liveIndicatorContainer}>
              <Animated.View
                style={[styles.liveDot, { transform: [{ scale: liveDotPulse }] }]}
              />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}
          <View >
            <LiveStatusBadge status={item.status} userCount={userCount} />
          </View>
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.timeVenueContainer}>
            <Ionicons name="location-outline" size={14} color="#666" />
            <Text style={styles.detailText} numberOfLines={1} ellipsizeMode='tail'>{item.groundName}</Text>
          </View>

          <View style={styles.groupContainer}>
                <Ionicons name="people-outline" size={14} color="#666" />
                <Text numberOfLines={1} ellipsizeMode='tail' style={styles.groupText}>{item.groupName}</Text>
          </View>
        </View>
        <View style={[styles.matchInfoContainer]}>
         {item.teamAScore != 'Yet To Bat' && item.status.toLowerCase() == 'live' && <View style={styles.triangleLeftIndicator} />}
         {item.teamBScore != 'Yet To Bat' && item.status.toLowerCase() == 'live' && <View style={styles.triangleRightIndicator} />}
          <TeamContainer 
            team={item.teamA} 
            image={item.teamAImage} 
            score={item.teamAScore}
            isHomeTeam={item.teamAScore != '0/0'}
            overs={item.teamAovers}
            isWon={item.isTeamAWon}
          />
          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>
          <TeamContainer 
            team={item.teamB} 
            image={item.teamBImage} 
            score={item.teamBScore}
            isHomeTeam={item.teamAscore != '0/0'}
            overs={item.teamBovers}
            isWon={item.isTeamBWon}
          />
        </View>
        {(item.status === "Completed" || item.status === "Cancelled" || item.status === "Canceled") && item.matchResult && !item.matchResult.toLowerCase().includes('tied') && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
            {(item.status === "Cancelled" || item.status === "Canceled") ? (
              <Text 
                style={{ 
                  color: '#8542D8', 
                  fontFamily: 'SairaSemiBold', 
                  fontSize: 16,
                  textAlign: 'center',
                  maxWidth: '90%',
                  numberOfLines: 2,
                  ellipsizeMode: 'tail'
                }}
              >
                {item.matchResult}
              </Text>
            ) : (
              !item.matchResult.toLowerCase().includes('tied') && (
                <>
                {item.matchResult.toLowerCase().includes('won by') || 
                  item.matchResult.toLowerCase().includes('won the match by') || 
                  item.matchResult.toLowerCase().includes('won') ? (
                   <Text 
                     style={{ 
                       color: '#8542D8', 
                       fontFamily: 'SairaSemiBold', 
                       fontSize: 16, 
                       textAlign: 'center',
                       width: '100%' 
                     }} 
                     numberOfLines={2} 
                     ellipsizeMode='tail'
                   >
                     {item.matchResult}
                   </Text>
                 ) : item.matchResult.toLowerCase().includes('stopped') ? (
                   <Text 
                     style={{ 
                       color: '#8542D8', 
                       fontFamily: 'SairaSemiBold', 
                       fontSize: 16, 
                       textAlign: 'center',
                       width: '100%' 
                     }} 
                     numberOfLines={2} 
                     ellipsizeMode='tail'
                   >
                     {item.matchResult}
                   </Text>
                 ) : (
                   <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                     <Text 
                       style={{ 
                         color: '#8542D8', 
                         fontFamily: 'SairaSemiBold', 
                         fontSize: 16 
                       }} 
                       numberOfLines={2} 
                       ellipsizeMode='tail'
                     >
                       {capitalize(item.matchResult.toLowerCase().split('won by').shift())}
                     </Text>
                     <Text 
                       style={{ 
                         marginHorizontal: 5, 
                         fontFamily: 'SairaRegular', 
                         fontSize: 16 
                       }} 
                       numberOfLines={2} 
                       ellipsizeMode='tail'
                     >
                       Won by
                     </Text>
                     <Text 
                       style={{ 
                         color: '#8542D8', 
                         fontFamily: 'SairaSemiBold', 
                         fontSize: 16 
                       }} 
                       numberOfLines={2} 
                       ellipsizeMode='tail'
                     >
                       {item.matchResult.toLowerCase().split('won by').pop()}
                     </Text>
                   </View>
                 )}
                </>
              )
            )}
          </View>
        )}
        {(item.status === "Completed" || item.status === "Cancelled") && item.matchResult && item.matchResult.toLowerCase().includes('tied') && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
            <Text style={{ marginHorizontal: 5, fontFamily: 'SairaSemiBold', fontSize: 16, color: '#8542D8'}}>{item.matchResult}</Text>
          </View>
        )}
        
        <TouchableOpacity onPress={onPress}  style={styles.gradientButtonGreen} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Text style={styles.buttonText}>Match Centre</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderMatchList = (matchType:any) => {
    const filteredMatches = matches.filter(match => {
      switch (matchType) {
        case 'live':
          return match?.status === 'Live';
        case 'upcoming':
          return match?.status === 'Not Yet Started';
        case 'completed':
          return match?.status === 'Completed' || 
                 match?.status === 'Cancelled' ||
                 match?.status === 'Canceled';
        default:
          return true;
      }
    }).sort((a, b) => {
      if (matchType === 'upcoming') {
        const dateA = new Date(a.matchDateTime).getTime();
        const dateB = new Date(b.matchDateTime).getTime();
        return dateA - dateB;
      }
      return 0;
    });

    if (filteredMatches.length === 0) {
      let message;
      switch (matchType) {
        case 'live':
          message = "No Live Matches Available";
          break;
        case 'upcoming':
          message = "No Upcoming Matches Scheduled";
          break;
        case 'completed':
          message = "No Completed Matches Found";
          break;
        default:
          message = "No Matches Found";
      }
      return <NoResults message={message} />;
    }

    if (loading) {
      return (
        <FlatList
          data={[1, 2, 3]}
          renderItem={() => matchFixtureCardSkeleton()}
          keyExtractor={(item) => item.toString()}
          contentContainerStyle={styles.listContainer}
          keyboardShouldPersistTaps="handled"
        />
      );
    }

    return (
      <FlatList
      ref={
        matchType === 'live' 
          ? liveScrollViewRef 
          : matchType === 'upcoming'
            ? upcomingScrollViewRef
            : completedScrollViewRef
      }
      data={filteredMatches}
      renderItem={renderMatchCard}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.listContainer}
      keyboardShouldPersistTaps="handled"
      onScroll={(event) => handleScroll(event, matchType)}
      scrollEventThrottle={16}
      refreshControl={
        <RefreshControl 
          refreshing={refreshing} 
          onRefresh={onRefresh} 
          colors={['#8542D8']}
          tintColor="#8542D8"
        />
      }
    />
    );
  };

  const renderScene = useMemo(() => SceneMap({
    live: () => loading ? (
      <FlatList
        data={[1, 2, 3, 4, 5]}
        renderItem={() => matchFixtureCardSkeleton()}
        keyExtractor={(item) => item.toString()}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
      />
    ) : renderMatchList('live'),
    upcoming: () => loading ? (
      <FlatList
        data={[1, 2, 3, 4, 5]}
        renderItem={() => matchFixtureCardSkeleton()}
        keyExtractor={(item) => item.toString()}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
      />
    ) : renderMatchList('upcoming'),
    completed: () => loading ? (
      <FlatList
        data={[1, 2, 3, 4, 5]}
        renderItem={() => matchFixtureCardSkeleton()}
        keyExtractor={(item) => item.toString()}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
      />
    ) : renderMatchList('completed'),
  }), [matches, refreshing, loading, userCounts]);

  const renderTabBar = (props: React.JSX.IntrinsicAttributes & SceneRendererProps & { navigationState: NavigationState<Route>; scrollEnabled?: boolean; bounces?: boolean; activeColor?: string; inactiveColor?: string; pressColor?: string; pressOpacity?: number; getLabelText?: ((scene: Scene<Route>) => string | undefined) | undefined; getAccessible?: ((scene: Scene<Route>) => boolean | undefined) | undefined; getAccessibilityLabel?: ((scene: Scene<Route>) => string | undefined) | undefined; getTestID?: ((scene: Scene<Route>) => string | undefined) | undefined; renderLabel?: ((scene: Scene<Route> & { focused: boolean; color: string; }) => React.ReactNode) | undefined; renderIcon?: ((scene: Scene<Route> & { focused: boolean; color: string; }) => React.ReactNode) | undefined; renderBadge?: ((scene: Scene<Route>) => React.ReactNode) | undefined; renderIndicator?: ((props: TabBarIndicatorProps<Route>) => React.ReactNode) | undefined; renderTabBarItem?: ((props: TabBarItemProps<Route> & { key: string; }) => React.ReactElement) | undefined; onTabPress?: ((scene: Scene<Route> & Event) => void) | undefined; onTabLongPress?: ((scene: Scene<Route>) => void) | undefined; tabStyle?: StyleProp<ViewStyle>; indicatorStyle?: StyleProp<ViewStyle>; indicatorContainerStyle?: StyleProp<ViewStyle>; labelStyle?: StyleProp<TextStyle>; contentContainerStyle?: StyleProp<ViewStyle>; style?: StyleProp<ViewStyle>; gap?: number; testID?: string; android_ripple?: PressableAndroidRippleConfig; }) => {
    const counts = getMatchCounts(matches);
    
    return (
      <TabBar
        {...props}
        indicatorStyle={[styles.indicator, {
          width: Dimensions.get('window').width / 3,
          marginLeft: 0
        }]}
        style={styles.tabBar}
        renderLabel={({ route, focused }) => {
          const count = counts[route.key];
          return (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[
                styles.tabLabel,
                { color: focused ? '#8542D8' : '#666',
                  fontFamily: focused ? 'SairaSemiBold' : 'SairaRegular'
                 }
              ]}>
                {route.title}
              </Text>
              <View style={styles.countContainer}>
                <Text style={[
                  styles.countText,
                  { color: focused ? '#8542D8' : '#666',
                    fontFamily: focused ? 'SairaSemiBold' : 'SairaRegular'
                   }
                ]}>
                  {` (${count})`}
                </Text>
              </View>
            </View>
          );
        }}
        pressOpacity={1}
        pressColor="transparent"
      />
    );
  };

  const FilterOption = ({ label, options, value, onChange, type }:any) => {
    const handleOptionPress = useCallback((optionValue:any, optionLabel:any) => {
      onChange(optionValue);
      addToRecentSelections(type, optionValue);
      setSearchQuery('');
    }, [onChange, type]);
  
    return (
      <View style={styles.filterOptionContainer}>
        <Text style={styles.filterLabel}>{label}</Text>
        <View style={styles.optionsContainer}>
          {options.map((option:any) => (
            <Pressable 
              key={option.value}
              onPress={() => handleOptionPress(option.value, option.label)}
              style={({ pressed }) => [
                styles.optionButton,
                value === option.value && styles.optionButtonSelected,
                pressed && styles.optionButtonPressed
              ]}
            >
              <Text style={[
                styles.optionText,
                value === option.value && styles.optionTextSelected
              ]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  };


  const renderFilterModal = () => (
    <AppModal
      isVisible={isFilterModalVisible}
      onBackdropPress={() => {
        Keyboard.dismiss();
        toggleFilterModal();
      }}
      onBackButtonPress={() => {
        Keyboard.dismiss();
        toggleFilterModal();
      }}
      style={styles.modalView}
    >
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <View style={styles.modalIndicator} />
          <View style={styles.modalTitleContainer}>
            <Text style={styles.modalTitle}>Filters</Text>
            <Pressable 
              onPress={() => {
                if (tempFilters.season !== 'all' || 
                    tempFilters.team !== 'all' || 
                    tempFilters.venue !== 'all' ||
                    tempFilters.group !== 'all' ||
                    tempFilters.round !== 'all') {
                  resetFilters();
                } else {
                  toggleFilterModal();
                }
              }}
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.resetButtonPressed
              ]}
            >
              <Text style={styles.resetText}>
                {tempFilters.season !== 'all' || 
                 tempFilters.team !== 'all' || 
                 tempFilters.venue !== 'all' ||
                 tempFilters.group !== 'all' ||
                 tempFilters.round !== 'all'
                  ? 'Reset' 
                  : 'Close'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.filterTabs}>
          {['season', 'team', 'venue','group', 'round'].map((tab) => (
            <Pressable
              key={tab}
              style={({ pressed }) => [
                styles.filterTab,
                activeFilterTab === tab && styles.activeFilterTab,
                pressed && styles.filterTabPressed
              ]}
              onPress={() => {
                setActiveFilterTab(tab);
                setSearchQuery('');
              }}
            >
              <Text style={[
                styles.filterTabText,
                activeFilterTab === tab && styles.activeFilterTabText
              ]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeFilterTab}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#666"
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>

        <ScrollView 
          style={styles.filterOptions}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {activeFilterTab === 'season' && (
            <FilterOption
              label="Season"
              options={getFilteredOptions(seasonOptions, searchQuery)}
              value={tempFilters.season}
              onChange={(value) => {
                setTempFilters(prev => ({ ...prev, season: value }));
              }}
              type="season"
            />
          )}
          {activeFilterTab === 'team' && (
            <FilterOption
              label="Team"
              options={getFilteredOptions(teamOptions, searchQuery)}
              value={tempFilters.team}
              onChange={(value) => {
                setTempFilters(prev => ({ ...prev, team: value }));
              }}
              type="team"
            />
          )}
          {activeFilterTab === 'venue' && (
            <FilterOption
              label="Venue"
              options={getFilteredOptions(venueOptions, searchQuery)}
              value={tempFilters.venue}
              onChange={(value) => {
                setTempFilters(prev => ({ ...prev, venue: value }));
              }}
              type="venue"
            />
          )}
          {activeFilterTab === 'group' && (
              <FilterOption
                label="Group"
                options={getFilteredOptions(groupOptions, searchQuery)}
                value={tempFilters.group}
                onChange={(value) => setTempFilters(prev => ({ ...prev, group: value }))}
                type="group"
              />
            )}
            {activeFilterTab === 'round' && (
              <FilterOption
                label="Round"
                options={getFilteredOptions(roundOptions, searchQuery)}
                value={tempFilters.round}
                onChange={(value) => setTempFilters(prev => ({ ...prev, round: value }))}
                type="round"
              />
            )}
        </ScrollView>

        <Pressable 
          style={({ pressed }) => [
            styles.applyButton,
            pressed && styles.applyButtonPressed
          ]}
          onPress={() => {
            applyFilters();
            Keyboard.dismiss();
          }}
        >
          <Text style={styles.applyButtonText}>Apply Filters</Text>
        </Pressable>
      </View>
      </TouchableWithoutFeedback>
    </AppModal>
  );

  return (
    <View style={styles.container}  ref={contentRef} collapsable={false}  >
      <LinearGradient
        colors={['#8542D8', '#9D3ADF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContainer}>
          <Text style={styles.headerText}>Match Fixtures</Text>
          <View style={styles.filterContainer}>
          {activeFilterCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>{activeFilterCount}</Text>
            </View>
          )}
          <TouchableOpacity onPress={toggleFilterModal} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <MaterialCommunityIcons name="filter-variant-plus" size={24} color="#fff" />
          </TouchableOpacity>
          <ShareButton viewRef={contentRef} marginLeft={12} marginRight={0}/>
        </View>
        </View>
      </LinearGradient>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={initialLayout}
        renderTabBar={renderTabBar}
        swipeEnabled={true}
      />
    {renderFilterModal()}
    {index === 0 && (
      <ScrollTopButton 
        visible={showLiveScrollTop} 
        onPress={() => handleScrollToTop('live')}
      />
    )}
    {index === 1 && (
      <ScrollTopButton 
        visible={showUpcomingScrollTop} 
        onPress={() => handleScrollToTop('upcoming')}
      />
    )}
    {index === 2 && (
      <ScrollTopButton 
        visible={showCompletedScrollTop} 
        onPress={() => handleScrollToTop('completed')}
      />
    )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    position:'relative'
  },
  header: {
    padding: 20,
    alignItems: 'center',
    paddingVertical:10
  },
  headerText: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    color: '#FFFFFF',
  },
  picker: {
    flex: 1,
    height: 40,
    marginHorizontal: 5,
  },
  listContainer: {
    padding: 16,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    elevation: 0.5,
    shadowColor: '#666',
  },
  topContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeContainer:{
    paddingLeft:8,
    borderLeftWidth:0.4,
    borderColor:'#ccc',
  },
  dateMonthContainer:{
    marginRight:8
  },
  day: {
    fontSize: 28,
    fontFamily:'SairaSemiBold',
    color: '#8542D8',
    marginRight: 6,
  },
  date: {
    fontSize: 12,
    color: '#333',
    fontFamily:'SairaSemiBold',
  },
  month: {
    fontSize: 10,
    color: '#666',
    fontFamily:'SairaRegular',
    marginTop:-3
  },
  timeText:{
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaSemiBold',
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 20,
    elevation: 2,
  },
  activeUsersText: {
    fontSize: 10,
    marginLeft: 6,
    color: '#fff',
    fontFamily:'SairaRegular'
  },
  matchInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position:'relative',
    paddingVertical:16,
    paddingBottom:10
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
    borderWidth:1,
    borderColor:'rgba(204, 204, 204, 0.5)',
    objectFit:'contain',
  },
  vsContainer: {
    width: 30,
    height: 30,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    fontSize: 10,
    fontFamily:'SairaSemiBold',
    color: '#666',
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent:'space-between',
    gap:12,
    alignItems:'center'
  },
  timeVenueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex:1,
  },
  groupContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    flex:1,
    justifyContent:'flex-end'
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    fontFamily:'SairaRegular',
  },
  groupText: {
    fontSize: 10,
    color: '#666',
    marginLeft: 4,
    fontFamily:'SairaRegular',
    textDecorationStyle:'dashed'
  },
  gradientButton: {
    paddingVertical: 8,
    borderRadius: 50,
    alignItems: 'center',
    width:'60%',
    marginHorizontal:'auto'
    
  },
  gradientButtonGreen: {
    borderRadius: 50,
    alignItems: 'center',
    width:'75%',
    marginHorizontal:'auto',
    backgroundColor:'#4CAF50',
    height:40,
    paddingVertical: 0, 
    justifyContent:'center'
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily:'SairaSemiBold',
    fontSize: 15,
    textAlign:'center'
  },
  teamName: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    maxWidth: '90%',
    fontFamily:'SairaSemiBold'
  },
  filtersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  dropdownButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: '#F0F0F0',
    padding: 10,
    marginHorizontal: 5,
  },
  dropdownButtonText: {
    fontSize: 14,
    color: '#333',
    fontFamily:'SairaRegular',
    textTransform:'capitalize'
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily:'SairaSemiBold',
  },
  statusLive: {
    color: '#4CAF50',
  },
  statusPending: {
    color: '#FFC107',
  },
  statusCanceled: {
    color: '#F44336',
  },
  statusDefault: {
    color: '#ddd',
  },
  liveIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 4,
    paddingVertical: 0,
    borderRadius: 12,
    marginRight: 8,
    position:'absolute',
    left:-20,
    top:-24
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginRight: 4,
  },
  liveText: {
    color: '#4CAF50',
    fontSize: 10,
    fontFamily: 'SairaSemiBold',
  },
  scoreTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  scoreTextWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreTextNotYet: {
    fontSize: 10,
    color: '#333',
    fontFamily: 'SairaSemiBold',
  },
  scoreText: {
    fontSize: 18,
    color: '#333',
    fontFamily: 'SairaSemiBold',
  },
  teamContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    minHeight: 90,
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
  },
  activeIndicatorLeft: {
    top: -2,
    right:-10
  },
  activeIndicatorRight: {
    top: -2,
    left:-10,
  },
  triangleLeftIndicator: {
    position: 'absolute',
    top: 'auto',
    left: -22,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#4CAF50',
    transform: [{ rotate: '90deg'}]
  },
  triangleRightIndicator: {
    position: 'absolute',
    top: 'auto',
    right: -22,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#4CAF50',
    transform: [{ rotate: '270deg'}],
  },
  tabBar: {
    backgroundColor: '#fff',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    padding:0,
  },
  indicator: {
    backgroundColor: '#8542D8',
    height: 3,
  },
  tabLabel: {
    fontFamily: 'SairaSemiBold',
    textTransform: 'none',
    fontSize:14
  },
  countContainer: {
    marginLeft: 4,
  },
  countText: {
    fontSize: 14,
    fontFamily: 'SairaRegular',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  modalView: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    maxHeight:'90%',
    height:'100%',
    borderTopLeftRadius:20,
    borderTopRightRadius:20
  },
  modalHeader: {
    alignItems: 'center',
  },
  modalIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
    color: '#333',
  },
  filterOptions: {
    gap: 12,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterCountBadge: {
    backgroundColor: '#fff',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    paddingHorizontal: 8,
  },
  filterCountText: {
    color: '#8542D8',
    fontSize: 12,
    fontFamily: 'SairaSemiBold',
  },
  
  modalTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  resetText: {
    color: '#8542D8',
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
    padding:8
  },
  filterOptionContainer: {
  },
  filterLabel: {
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    color: '#333',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F5F5F5',
    marginRight: 4,
    marginBottom: 8,
  },
  optionButtonSelected: {
    backgroundColor: '#8542D8',
    borderColor: '#8542D8',
  },
  optionText: {
    fontSize: 12,
    fontFamily: 'SairaRegular',
    color: '#666',
  },
  optionTextSelected: {
    color: '#fff',
    fontFamily: 'SairaSemiBold',
  },
  applyButton: {
    backgroundColor: '#8542D8',
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
  }, 
  filterTabs: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
  },
  activeFilterTab: {
    borderBottomColor: '#8542D8',
  },
  filterTabText: {
    fontSize: 14,
    fontFamily: 'SairaRegular',
    color: '#666',
  },
  activeFilterTabText: {
    color: '#8542D8',
    fontFamily: 'SairaSemiBold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    fontFamily: 'SairaRegular',
    color: '#333',
    alignItems:'center',
    justifyContent:'center',
    height:40,
  },
  recentSelectionsContainer: {
    marginBottom: 10,
  },
  recentSelectionsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontFamily: 'SairaRegular',
  },
  recentSelectionsOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentOptionButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  recentOptionText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'SairaRegular',
  }, 
  optionButtonPressed: {
    opacity: 0.7,
  },
  resetButtonPressed: {
    opacity: 0.7,
  },
  filterTabPressed: {
    opacity: 0.7,
  },
  applyButtonPressed: {
    opacity: 0.9,
  },
  resetButton: {
    padding: 8,
  }

});

export default MatchFixture;
