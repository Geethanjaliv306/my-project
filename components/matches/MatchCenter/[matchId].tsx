import React, { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, RefreshControl, ScrollView, Dimensions, Modal, ActivityIndicator, PanResponder, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons, SimpleLineIcons } from '@expo/vector-icons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { router, useLocalSearchParams,} from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';


import LiveMatch from '../liveMatch';
import MatchScoreBoard from '../MatchScoreBoard';
import Squad from '../squad';
import MatchInfo from '../matchInfo';
import { ASSESTS_URL, checkScheduledMatchStatus, checkUserRoleAndTeamStatus, fetchPlayersDetailsByTeam, getCurrentTeamScore, getCurrentUser, getInningStatus, getMatchImages, getMVP, getPlayerStats, initiateSocket, publishMVP, uploadMatchImage } from '@/app/services/service';
import { format } from 'date-fns';
import { AsyncLocalStorage } from 'async_hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOCKET_URL } from '@/app/services/service';
import {io} from 'socket.io-client';
import { Socket } from 'dgram';
import SkeletonLoader from '../matchCenterSkeletonLoader';
import SkeletonTabLoader from '../skeletonTabLoader';
import LiveStatusBadge from '../liveStatusBadge';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import ShareButton from '@/components/common/shareButton';

const Tab = createMaterialTopTabNavigator();
const TabIcon = ({ name, color, focused, isSwiping }:any) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleValue, {
      toValue: focused ? 1.2 : 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [focused, isSwiping]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <Ionicons name={name} size={24} color={color} />
    </Animated.View>
  );
};

const screenWidth = Dimensions.get('window').width;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MatchCenter = () => {
  const [matchStarted, setMatchStarted] = useState(false);
  const [isSwiping, setIsSwiping] = useState(false);
  const translateY = useRef(new Animated.Value(50)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mvpData, setMvpData] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [refreshingInfo, setRefreshingInfo] = useState(false);
  const [refreshingLive, setRefreshingLive] = useState(false);
  const [refreshingScorecard, setRefreshingScorecard] = useState(false);
  const [refreshingSquad, setRefreshingSquad] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  

  const {matchId}= useLocalSearchParams();
  const parsedMatchDetails = JSON.parse(matchId);
  const [userId, setUserId] = useState<number | null>(null);
  const [teamADetails, setTeamADetails] = useState({
      id: parsedMatchDetails.teamAId,
      name: parsedMatchDetails.teamA ,
      score: '0/0',
      overs: '0.0/0',
      totalOvers: 0,
      players: [],
      currentBatting: false,
    });
  const [teamBDetails, setTeamBDetails] = useState({
      id: parsedMatchDetails.teamBId,
      name: parsedMatchDetails.teamB ,
      score: '0/0',
      overs: '0.0/0',
      totalOvers: 0,
      players: [],
      currentBatting: false,
    });
    
  const [matchInfo, setMatchInfo] = useState({
      venue: parsedMatchDetails.groundName,
      date: parsedMatchDetails.formattedDate,
      time: parsedMatchDetails.time,
      tossResult: 'Pending',
      umpires: 'not decided yet',
      referee: 'not decided yet',
      seriesInfo: parsedMatchDetails.tournamentName,
    });
  const [matchDetails, setMatchDetails] = useState({scheduleMatchId: null, matchId: null, status: ''});
  const [socket, setSocket] = useState<Socket | any>();
  const TeamPlayers = async () => {
      const team1Players = await fetchPlayersDetailsByTeam(parsedMatchDetails.teamAId);
      const team2Players = await fetchPlayersDetailsByTeam(parsedMatchDetails.teamBId)
      setTeamADetails(prev => ({...prev, players: team1Players.players.map((e:any) => e)}));
      setTeamBDetails(prev => ({...prev, players: team2Players.players.map((e: any) => e)}));
      // setTeamADetails(prev => ({...prev, players: team1Players.players.map((el:any) => el.name)}));
      // setTeamBDetails(prev => ({...prev, players: team2Players.players.map((el:any) => el.name)}));
  }
  const [liveUsers, setLiveUsers] = useState(0);
  const [runRate, setRunRate] = useState({crr: '', rrr: '0.00'});
  const [matchStatusText, setMatchStatusText] = useState();
  const contentRef = useRef<View>(null);
  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1, 
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const setMatchStatus = async (res:any, socket: any) =>  {
      let {msg, status, data} = res;
      console.log({data})

      if(msg == 'found') {
        const matchData = {scheduleMatchId: data.schedule_match_id, matchId: data.id, battingTeam: data.batting, bowlingTeam: data.bowling, inningsCompleted: 0};
        const matchId = data.id;
        await AsyncStorage.setItem('currentMatchData', JSON.stringify(matchData));

        let date = format(new Date(data.match_date_time), 'MMMM d, yyyy');
        setMatchStarted(true);
        setTeamADetails(prev => ({...prev, totalOvers: data.overs, currentBatting: prev.id == data.batting}));
        setTeamBDetails(prev => ({...prev, totalOvers: data.overs, currentBatting: prev.id == data.batting}));
        setRefreshingLive(false)
        setRefreshingScorecard(false)
        setRefreshingSquad(false)
        setMatchInfo(prev => (
          {...prev,
          tossResult: data.toss_winner,
          venue: data?.venue, date, 
          umpires: [
            data?.first_umpire || 'N/A',
            data?.second_umpire || 'N/A',
            data?.third_umpire || 'N/A'
          ].filter(umpire => umpire !== 'N/A').join(', ') || 'N/A',
          referee: [
            data?.first_scorer || 'N/A',
            data?.second_scorer || 'N/A'
          ].filter(refre => refre !== 'N/A').join(', ') || 'N/A'
        }));

        setMatchDetails(prev => ({...prev, scheduleMatchId: data.schedule_match_id, matchId: data.id, status: status.toString().toLowerCase()}));

        getCurrentTeamScore(data.id).then((res:any) => {
          setTeamScores(res);
        });
        if(socket){
          socket.on(`undo-live-score-${matchId}`, async (matchId:any) => {
            // let team1Score = teamScoreStack.team1.pop();
            // let team2Score = teamScoreStack.team2.pop();

            // setTeamADetails((prev:any) => ({...prev, score: team1Score}));
            // setTeamBDetails((prev:any) => ({...prev, score: team2Score}));
            const matchScore = await getCurrentTeamScore(matchId);
            setTeamScores(matchScore);
            console.warn('from undo matchid => ', matchScore);
          });
          socket.on(`set-match-score-${matchId}`, async (matchId: any) => {
            const matchScore = await getCurrentTeamScore(matchId);
            setTeamScores(matchScore);
          });
          socket.on(`set-innings-completed-${matchId}`, async (data: any) => {
            const res = await getCurrentTeamScore(data.matchId);
            // const {battingTeam, completedInning} = await getInningStatus(data);
            // const secondInnings = [2, 4];
            // if(secondInnings.includes(Number(completedInning))) {
            //   setTeamADetails((prev: any) => ({...prev, score: '0/0'}));
            //   setTeamBDetails((prev: any) => ({...prev, score: '0/0'}));
            // }
            setTeamScores(res);
          });
          socket.off('set-match-status');
          console.warn('socket set');
        }else {
          console.warn('socket not yet set');
        }
      }
      if(msg == 'not found'){
        const matchData = {scheduleMatchId: parsedMatchDetails.id, matchId: null, battingTeam: null, bowlingTeam: null, inningsCompleted: 0};
        await AsyncStorage.setItem('currentMatchData', JSON.stringify(matchData));
        setMatchStarted(false);
        setMatchDetails(prev => ({...prev, scheduleMatchId: parsedMatchDetails.id}));
        console.warn('match not found');
        if(socket){
          socket.on(`get-match-status-${matchDetails.scheduleMatchId}`,  async(matchId: any) => {
            let res = await checkScheduledMatchStatus(matchId);
            setMatchStatus(res, socket);
          });
          console.warn('socket set');
        }else {
          console.warn('socket not yet set');
        }
      }
  }
  
    useEffect(() => {
      const fetchUserId = async () => {
        const user = await getCurrentUser();
        if (user) {
          setUserId(user.id);
        }
      };
      fetchUserId();
    }, [userId]);
  
    useEffect(() => {
      if (userId) {
        const fetchRoleAndTeamStatus = async () => {
          const data = await checkUserRoleAndTeamStatus(userId);
          setShowAdminMenu(data.showMenuForAdmin || false);
        };
        fetchRoleAndTeamStatus();
      }
    }, [userId]);
  

  const setTeamScores = (res: any) => {
      let {batting_score, bowling_score, batting_team_id, bowling_team_id, curr_over, batting_team_overs, bowling_team_overs, curr_run_rate, required_run_rate, current_inning, match_status_text} = res;
      // if(current_inning <= total_innings && current_inning % 2 === 0) {
        setMatchStatusText(match_status_text);
      // }
      // batting_score = batting_score == '0/0' ? 'Yet To Bat' : batting_score;
      // bowling_score = bowling_score == '0/0' ? 'Yet To Bat' : bowling_score
      setRunRate({crr: curr_run_rate, rrr: required_run_rate});
      if(batting_team_id == null && bowling_team_id == null){
        setTeamADetails((prev) => ({...prev, score: batting_score, currentBatting: true, overs: '0.0/0'}))
        setTeamBDetails((prev) => ({...prev, score: bowling_score, currentBatting: false, overs: '0.0/0'}))
      }
      if(batting_team_id == teamADetails.id) {
        setTeamADetails((prev) => ({...prev, score: batting_score, currentBatting: true, overs: batting_team_overs}))
        // setTeamScoreStack((prev: any) => {
        //   return {
        //     ...prev,
        //     team1: [...prev.team1, batting_score]
        //   }
        // })
      }
      if(bowling_team_id == teamADetails.id) {
        setTeamADetails((prev) => ({...prev, score: bowling_score, currentBatting: false, overs: bowling_team_overs}));
        // setTeamScoreStack((prev: any) => {
        //   return {
        //     ...prev,
        //     team1: [...prev.team1, bowling_score]
        //   }
        // })
      }

      if(batting_team_id == teamBDetails.id) {
        setTeamBDetails((prev) => ({...prev, score: batting_score, currentBatting: true, overs: batting_team_overs}))
        // setTeamScoreStack((prev: any) => {
        //   return {
        //     ...prev,
        //     team2: [...prev.team2, batting_score]
        //   }
        // })
      }
      if(bowling_team_id == teamBDetails.id) {
        setTeamBDetails((prev) => ({...prev, score: bowling_score, currentBatting: false, overs: bowling_team_overs}));
        // setTeamScoreStack((prev: any) => {
        //   return {
        //     ...prev,
        //     team2: [...prev.team2, bowling_score]
        //   }
        // })
      }
      
  }
  useEffect(() =>  {
    const webSocket = initiateSocket();
    webSocket.on('connect', () => {
      console.warn('Match index socket connected...');
      setSocket(webSocket);
    });
    TeamPlayers().then(() => {
      const scheduleMatchId = parsedMatchDetails.id;
        webSocket.emit(`join-match-center`, scheduleMatchId);
        webSocket.on(`live-user-count-${scheduleMatchId}`, async(data:any) => {
          setLiveUsers(data.userCount);
        });
      //KRISH: First checking match status
      checkScheduledMatchStatus(scheduleMatchId).then((res: any) => {
        setMatchStatus(res, webSocket); //updating state
        setIsLoading(false);
      });
    });
    return () => {
      webSocket.emit('leave-match', parsedMatchDetails.id);
      webSocket.off(`live-user-count-${parsedMatchDetails.id}`);
      webSocket.off(`get-match-status-${matchDetails.scheduleMatchId}`);
      webSocket.off(`set-match-score-${matchDetails.matchId}`);
      webSocket.disconnect();
    }
  }, [parsedMatchDetails.id]);

  // const onRefresh = React.useCallback(async () => {
  //   setRefreshing(true);
  //   setMatchStarted(false);
  //   try {
  //     const scheduleMatchId = parsedMatchDetails.id;
  //     await TeamPlayers();
  //     const res = await checkScheduledMatchStatus(scheduleMatchId);
  //      setMatchStatus(res, socket);
      
  //     if (matchDetails.matchId) {
  //       const matchScore = await getCurrentTeamScore(matchDetails.matchId);
  //       setTeamScores(matchScore);
  //     }
  //   } catch (error) {
  //     console.error('Refresh failed:', error);
  //   }finally{
  //     setRefreshing(false)
  //     setMatchStarted(true);
  //   }
  // }, [parsedMatchDetails.id, matchDetails.matchId, socket]);

  const onRefreshInfo = React.useCallback(async () => {
    setRefreshingInfo(true);
    try {
      const scheduleMatchId = parsedMatchDetails.id;
      const res = await checkScheduledMatchStatus(scheduleMatchId);
      setMatchStatus(res, socket);
    } catch (error) {
      console.error('Info refresh failed:', error);
      setRefreshingInfo(false);
    } finally {
      setRefreshingInfo(false);
    }
  }, [matchDetails.scheduleMatchId]);

  const onRefreshLive = React.useCallback(async () => {
    setRefreshingLive(true);
    try {
      const scheduleMatchId = parsedMatchDetails.id;
      const res = await checkScheduledMatchStatus(scheduleMatchId);
      setMatchStatus(res, socket);
      
    } catch (error) {
      console.error('Live refresh failed:', error);
      setRefreshingLive(false);
    } finally {
      setRefreshingLive(false);
    }
  }, [parsedMatchDetails.id, matchDetails.matchId]);

  const onRefreshScorecard = React.useCallback(async () => {
    setRefreshingScorecard(true);
    try {
      const scheduleMatchId = parsedMatchDetails.id;
      const res = await checkScheduledMatchStatus(scheduleMatchId);
      setMatchStatus(res, socket);
    } catch (error) {
      console.error('Scorecard refresh failed:', error);
      setRefreshingScorecard(false);
    } finally {
      setRefreshingScorecard(false);
    }
  }, [matchDetails.matchId]);

  const onRefreshSquad = React.useCallback(async () => {
    setRefreshingSquad(true);
    try {
      const scheduleMatchId = parsedMatchDetails.id;
      const res = await checkScheduledMatchStatus(scheduleMatchId);
      setMatchStatus(res, socket);
    } catch (error) {
      console.error('Squad refresh failed:', error);
      setRefreshingSquad(false);
    } finally {
      setRefreshingSquad(false);
    }
  }, []);

  const RenderLiveTab = () => (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshingLive} onRefresh={onRefreshLive} />
      }
    >
      {refreshingLive ? (
        <SkeletonTabLoader type="live" />
      ) : (
    matchStarted ? (
      <LiveMatch/>
    ) : (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderTitle}>Live Updates Coming Soon</Text>
        <Text style={styles.placeholderText}>Stay tuned for live match updates!</Text>
      </View>
    )
      )}
    </ScrollView>
  );

  const RenderScorecardTab = () => (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshingScorecard} onRefresh={onRefreshScorecard} />}>
    {refreshingScorecard ? <SkeletonTabLoader type="scorecard" /> : 
    matchStarted ? (
      <MatchScoreBoard matchStatus={matchDetails?.status} teamAName={teamADetails.name} teamBName={teamBDetails.name}/>
    ) : (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderTitle}>Scorecard</Text>
        <Text style={styles.placeholderText}>Scorecard will be available once the match starts.</Text>
      </View>
    )}
    </ScrollView>
  );

  const RenderSquadTab = () => (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshingSquad} onRefresh={onRefreshSquad} />
      }
    >
    {refreshingSquad ? <SkeletonTabLoader type="squad" /> : 
    matchStarted ? (
      <Squad matchId={parsedMatchDetails.id} squadAId={parsedMatchDetails.teamAId} squadBId={parsedMatchDetails.teamBId} squadAName={parsedMatchDetails.teamA} squadBName={parsedMatchDetails.teamB}/>
    ) : (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderTitle}>Team Squads</Text>
        <Text style={styles.placeholderText}>Team lineups will be announced before the match.</Text>
      </View>
  )}
    </ScrollView>
  );

  const RenderMVPTab = () => {

    return (
      <ScrollView>
        <MVP 
          teamADetails={teamADetails}
          teamBDetails={teamBDetails}
          matchId={matchDetails.matchId}
        />
        <MatchGallery
          isAdmin={isAdmin}
          matchId={matchDetails?.matchId} 
        />
      </ScrollView>
    );
  }

  const PendingMVP = () => (
    <View style={styles.pendingContainer}>
      <Ionicons name="trophy-outline" size={64} color="#4a0e78" />
      <Text style={styles.pendingTitle}>MVP Not Selected Yet</Text>
      <Text style={styles.pendingText}>The match MVP will be announced soon.</Text>
    </View>
  );

  const MatchGallery = ({ isAdmin, matchId }: { isAdmin: boolean; matchId: any }) => {
    const [images, setImages] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [uploadQueue, setUploadQueue] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStatus, setUploadStatus] = useState({
      isUploading: false,
      progress: 0,
      source: '',
      remainingImages:0
    });

    const progressAnimation = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(1)).current;
    const translateX = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const lastTap = useRef(0);

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        
        onPanResponderGrant: () => {
          const now = Date.now();
          if (now - lastTap.current < 300) {
            handleDoubleTap();
          }
          lastTap.current = now;
        },
  
        onPanResponderMove: (evt, gestureState) => {
          if (evt.nativeEvent.touches.length === 2) {
            const touches = evt.nativeEvent.touches;
            const touch1 = touches[0];
            const touch2 = touches[1];
            
            const distance = Math.sqrt(
              Math.pow(touch2.pageX - touch1.pageX, 2) +
              Math.pow(touch2.pageY - touch1.pageY, 2)
            );
            
            const newScale = Math.max(1, Math.min(3, distance / 200));
            scale.setValue(newScale);
          } else {
            translateX.setValue(gestureState.dx);
            translateY.setValue(gestureState.dy);
          }
        },
  
        onPanResponderRelease: () => {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        },
      })
    ).current;
  
    const handleDoubleTap = () => {
      Animated.spring(scale, {
        toValue: scale._value > 1 ? 1 : 2,
        useNativeDriver: true,
      }).start();
    };
  
    const handleSwipe = (direction) => {
      let newIndex = currentImageIndex;
      if (direction === 'left' && currentImageIndex < images.length - 1) {
        newIndex += 1;
      } else if (direction === 'right' && currentImageIndex > 0) {
        newIndex -= 1;
      }
      setCurrentImageIndex(newIndex);
    };
  
    const handleLongPress = async (image) => {
      try {
        const { status } = await FileSystem.downloadAsync(
          `${ASSESTS_URL}/match_images/${image}`,
          FileSystem.documentDirectory + image
        );
        
        if (status === 200) {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Image downloaded successfully',
          });
        }
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to download image',
        });
      }
    };
    const showToast = (type: 'success' | 'error', title: string, message: string) => {
      Toast.show({
        type,
        text1: title,
        text2: message,
        position: 'top',
        visibilityTime: 3000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
    };

    useEffect(() => {
      loadImages();
    }, [matchDetails?.matchId]);

    const loadImages = async () => {
      setIsLoading(true);
      try {
        const fetchedImages = await getMatchImages(matchId);
        setImages(fetchedImages);
      } catch (error) {
        setIsLoading(false);
        showToast(
          'error',
          'Error Loading Images',
          'Failed to load match images'
        );
      }finally {
        setIsLoading(false);
      }
    };

    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4a0e78" />
          <Text style={styles.loadingText}>Loading gallery...</Text>
        </View>
      );
    }
  
    const pickImage = async () => {

      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
      const mediaStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraStatus.status !== 'granted' || mediaStatus.status !== 'granted') {
        showToast(
          'error',
          'Permission Denied',
          'We need camera and media library permissions to upload images'
        );
        return;
      }

      Alert.alert(
        'Select Image Source',
        'Choose where you want to pick images from',
        [
          {
            text: 'Camera',
            onPress: () => launchCamera(),
          },
          {
            text: 'Photo Library',
            onPress: () => launchImageLibrary(),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
      );
    };

    const launchCamera = async () => {
      try {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 1,
          base64: true,
        });  
        if (!result.canceled && result.assets[0]) {
          setIsUploading(true);
          setUploadProgress(0);
          const queue = result.assets.map(asset => ({
            base64: asset.base64,
            type: asset.type
          }));
          
          setUploadQueue(queue);
          await processUploadQueue(queue);
        }
      } catch (error) {
        setIsUploading(false);
        showToast('error', 'Error', 'Failed to take photo');
      }
    };
    
    const launchImageLibrary = async () => {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsMultipleSelection: true,
          selectionLimit: 20,
          aspect: [4, 3],
          quality: 1,
          base64: true,
        });
        
        if (!result.canceled && result.assets.length > 0) {
          setIsUploading(true);
          setUploadProgress(0);
          const queue = result.assets.map(asset => ({
            base64: asset.base64,
            type: asset.type
          }));
          
          setUploadQueue(queue);
          await processUploadQueue(queue);
        }
      } catch (error) {
        setIsUploading(false);
        showToast('error', 'Error', 'Failed to pick images');
      }
    };

    const processUploadQueue = async (queue) => {
      const totalImages = queue.length;
      const uploadedImages = [];
      
      try {
        progressAnimation.setValue(0);
        setUploadStatus({
          isUploading: true,
          progress: 0,
          source: queue.length === 1 ? 'camera' : 'library',
          remainingImages:0
        });
  
        for (let i = 0; i < queue.length; i++) {
          const base64Image = `data:image/jpeg;base64,${queue[i].base64}`;
          const response = await uploadMatchImage(matchId, base64Image);
          console.log("response",response)
          
          if (response.success) {
            uploadedImages.push(response.imageUrl);

            Animated.timing(progressAnimation, {
              toValue: ((i + 1) / totalImages) * 100,
              duration: 300,
              useNativeDriver: false
            }).start();

            setUploadStatus(prev => ({
              ...prev,
              progress: ((i + 1) / totalImages) * 100,
              remainingImages: totalImages - (i + 1)
            }));
          } else {
            throw new Error(response.message || 'Upload failed');
          }
        }
        await loadImages(); 
        Animated.timing(progressAnimation, {
          toValue: 100,
          duration: 500,
          useNativeDriver: false
        }).start(() => {
          setUploadStatus({
            isUploading: false,
            progress: 0,
            source: '',
            remainingImages: 0
          });
        });
        showToast(
          'success',
          'Success',
          `Successfully uploaded ${uploadedImages.length} images!`
        );
      } catch (error) {
        showToast(
          'error',
          'Upload Failed',
          error instanceof Error ? error.message : 'Failed to upload images'
        );
      } finally {
        setUploadStatus({
          isUploading: false,
          progress: 0,
          source: '',
          remainingImages:0
          
        });
        setUploadQueue([]);
      }
    };


    const handleImageUpload = async (assets) => {
      setIsLoading(true);
      try {
        for (const asset of assets) {
          const base64Image = `data:image/jpeg;base64,${asset.base64}`;
          await uploadImage(base64Image);
        }

        showToast('success', 'Success', 'Images uploaded successfully!');
      } catch (error) {
        setIsLoading(false);
        showToast('error', 'Upload Failed', error.message || 'Failed to upload images');
      } finally {
        setIsLoading(false);
      }
    };
  
    const uploadImage = async (base64Image: string) => {
      try {
        const response = await uploadMatchImage(matchId, base64Image);
        if (response.success) {
          await loadImages();
          showToast(
            'success',
            'Success',
            'Image uploaded successfully!'
          );
        }else {
          throw new Error(response.message || 'Upload failed');
        }
      } catch (error) {
        showToast(
          'error',
          'Upload Failed',
          error instanceof Error ? error.message : 'Failed to upload image'
        );
      }
    };

    if (images.length === 0) {
      return (
        <View style={styles.noImagesContainer}>
          <Ionicons name="images-outline" size={64} color="#4a0e78" />
          <Text style={styles.noImagesText}>No images found</Text>
          {isAdmin && (
            <TouchableOpacity 
              style={styles.addButton} 
              onPress={pickImage}
              disabled={uploadStatus.isUploading}
            >
              {uploadStatus.isUploading ? (
                <ActivityIndicator size="small" color="#4a0e78" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={24} color="#4a0e78" />
                  <Text style={styles.addButtonText}>Add Images</Text>
                </>
              )}
            </TouchableOpacity>
          )}   
          {uploadStatus.isUploading && (
            <View style={[
              styles.uploadProgressContainer, 
              { 
                flexDirection: 'column', 
                alignItems: 'center', 
                width: '100%' 
              }
            ]}>
              <View style={[
                styles.progressBarContainer, 
                { 
                  width: '100%', 
                  height: 10, 
                  backgroundColor: '#e9ecef', 
                  borderRadius: 4, 
                  overflow: 'hidden',
                  marginBottom: 8 
                }
              ]}>
                <Animated.View 
                  style={[
                    { 
                      height: '100%',
                      backgroundColor: '#4a0e78',
                      borderRadius: 4,
                      width: progressAnimation.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0%', '100%']
                      })
                    }
                  ]} 
                />
              </View>
              <View style={[
                styles.progressTextContainer, 
                { 
                  flexDirection: 'row', 
                  justifyContent: 'space-between', 
                  width: '100%' 
                }
              ]}>
                <Text style={styles.progressText}>
                  {uploadStatus.source === 'camera' ? 'Uploading photo...' : 'Uploading images...'} 
                  {Math.round(uploadStatus.progress)}%
                </Text>
                <Text style={styles.progressDetails}>
                  ({uploadStatus.remainingImages} remaining)
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    }

    return (
      <View style={styles.matchGalleryContainer}>
      <View style={styles.matchGalleryHeader}>
        <Text style={styles.title}>Match Images</Text>
        {isAdmin && (
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={pickImage}
            disabled={uploadStatus.isUploading}
          >
            {uploadStatus.isUploading ? (
              <ActivityIndicator size="small" color="#4a0e78" />
            ) : (
              <>
                <Ionicons name="add-circle" size={24} color="#4a0e78" />
                <Text style={styles.addButtonText}>Add Images</Text>
              </>
            )}
          </TouchableOpacity>
        )}        
      </View>

      {uploadStatus.isUploading && (
        <View style={[
          styles.uploadProgressContainer, 
          { 
            flexDirection: 'column', 
            alignItems: 'center', 
            width: '100%' 
          }
        ]}>
          <View style={[
            styles.progressBarContainer, 
            { 
              width: '100%', 
              height: 10, 
              backgroundColor: '#e9ecef', 
              borderRadius: 4, 
              overflow: 'hidden',
              marginBottom: 8 
            }
          ]}>
            <Animated.View 
              style={[
                { 
                  height: '100%',
                  backgroundColor: '#4a0e78',
                  borderRadius: 4,
                  width: progressAnimation.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%']
                  })
                }
              ]} 
            />
          </View>
          <View style={[
            styles.progressTextContainer, 
            { 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              width: '100%' 
            }
          ]}>
            <Text style={styles.progressText}>
              {uploadStatus.source === 'camera' ? 'Uploading photo...' : 'Uploading images...'} 
              {Math.round(uploadStatus.progress)}%
            </Text>
            <Text style={styles.progressDetails}>
              ({uploadStatus.remainingImages} remaining)
            </Text>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.imageGrid}>
        {images.map((image, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.imageContainer,isSelectionMode && selectedImages.includes(image) && styles.selectedImageContainer]}
            onPress={() => {
              setCurrentImageIndex(index);
              setIsFullScreen(true);
            }}
            onLongPress={() => handleLongPress(image)}
          >
            <Image
              source={{ uri: `${ASSESTS_URL}/match_images/${image}` }}
              style={styles.thumbnail}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={isFullScreen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsFullScreen(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsFullScreen(false)}
          >
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>

          <Animated.View 
            {...panResponder.panHandlers}
            style={[
              styles.fullImageContainer,
              {
                transform: [
                  { scale },
                  { translateX },
                  { translateY }
                ]
              }
            ]}
          >
            {images[currentImageIndex] && (
              <Image
                source={{ uri: `${ASSESTS_URL}/match_images/${images[currentImageIndex]}` }}
                style={styles.fullImage}
                resizeMode="contain"
              />
            )}
          </Animated.View>

          <View style={styles.bottomControls}>
            <TouchableOpacity
              style={[styles.navButton, currentImageIndex === 0 && styles.disabledButton]}
              onPress={() => handleSwipe('right')}
              disabled={currentImageIndex === 0}
            >
              <Ionicons name="chevron-back" size={30} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.imageCounter}>
              {currentImageIndex + 1}/{images.length}
            </Text>

            <TouchableOpacity
              style={[styles.navButton, currentImageIndex === images.length - 1 && styles.disabledButton]}
              onPress={() => handleSwipe('left')}
              disabled={currentImageIndex === images.length - 1}
            >
              <Ionicons name="chevron-forward" size={30} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.dotsContainer}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  currentImageIndex === index && styles.activeDot
                ]}
              />
            ))}
          </View>
        </View>
      </Modal>
    </View>
    );
  };

  interface TeamDetails {
    id: number;
    name: string;
    score: string;
    overs: string;
    totalOvers: number;
    players: Array<{
      id: number;
      name: string;
      role: string;
      image?: string;
    }>;
    currentBatting: boolean;
  }
  
  const MVP = ({ teamADetails, teamBDetails, matchId }: { 
    teamADetails: TeamDetails;
    teamBDetails: TeamDetails;
    matchId: number;
  }) => {
      const [mvps, setMvps] = useState([]);
      const [selectedTeam, setSelectedTeam] = useState<TeamDetails | null>(null);
      console.warn('ectetued out' , selectedTeam);
    const [selectedPlayer, setSelectedPlayer] = useState<any[] | null>(null);
    console.warn('selectedPlayer out' , selectedPlayer);

    const [isEditing, setIsEditing] = useState(false);
    const [isAddingNew, setIsAddingNew] = useState(false); 
    const [showModal, setShowModal] = useState(false);
    const [isMVPPublished, setIsMVPPublished] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [editingMvpId, setEditingMvpId] = useState(null);
    const [modalConfig, setModalConfig] = useState({
      type: '',
      title: '',
      message: ''
    });
    const [playerStats, setPlayerStats] = useState({
      batting: {
        runs: "",
        balls: "",
        fours: "",
        sixes: "",
        strikeRate: ""
      },
      bowling: {
        overs: "",
        wickets: "",
        runs: "",
        economy: ""
      }
    });

  
    const DEFAULT_PLAYER_IMAGE = require('../../../assets/images/score-card/batterz.png');

    useEffect(() => {
      const initializeComponent = async () => {
        try {
          const adminStatus = await AsyncStorage.getItem('isAdmin');
          setIsAdmin(adminStatus === 'true');
  
          setIsLoading(true);
          const response = await getMVP(matchId);
          if (response.status === 'success') {
            const mvpData = Array.isArray(response.data) ? response.data : [response.data];
            setMvps(mvpData);
            setIsMVPPublished(mvpData.length > 0);
          }
        } catch (error) {
          console.error('Error initializing component:', error);
          setMvps([]);
        } finally {
          setIsLoading(false);
          console.warn('setMVPS => ', mvps);
          console.warn('isMVPPublished => ', isMVPPublished)
          console.warn('isAdmin => ',  isAdmin)
        }
      };
  
      initializeComponent();
    }, []);

  
    const handleTeamSelect = (team:any) => {
      setSelectedTeam(team);
      setSelectedPlayer(null);
    };
  
    const handlePlayerSelect = (player:any) => {
      setSelectedPlayer(player);
    };
  
    const showModalWithConfig = (type: string, title: string, message: string) => {
      setModalConfig({ type, title, message });
      setShowModal(true);
    };

const handlePublish = async () => {
  if (!selectedTeam || !selectedPlayer) {
    showModalWithConfig(
      'error',
      'Selection Required',
      'Please select team and player before publishing.'
    );
    return;
  }
  setIsLoading(true);
  try {
          const requestData = {
            match_id: matchId,
            team_id: selectedTeam.id,
            player_id: selectedPlayer.id
          };

          if (isEditing && editingMvpId) {
            requestData.mvp_id = editingMvpId;
          }

        const response = await publishMVP(requestData);

    // const response = await publishMVP(matchId, selectedTeam.id, selectedPlayer.id);
    if (response.status === 'success') {
      const newMvpData = Array.isArray(response.data) ? response.data : [response.data];
      // If editing, update the existing MVP while preserving others
      if (isEditing) {
        setMvps(prevMvps => {
        const editIndex = prevMvps.findIndex(mvp => mvp.id === editingMvpId);
          if (editIndex !== -1) {
            const updatedMvps = [...prevMvps];
            updatedMvps[editIndex] = newMvpData[0];
          return updatedMvps;
          }
          return prevMvps;
        });
      } else {
        // If adding new, append to existing MVPs
        setMvps(prevMvps => [...prevMvps, ...newMvpData]);
      }
      setIsMVPPublished(true);
      showModalWithConfig(
        'success',
        'Success!',
        isEditing ? 'MVP updated successfully!' : 'MVP published successfully!'
      );
      // Reset states after successful publish
      setIsEditing(false);
      setIsAddingNew(false);
      setSelectedTeam(null);
      setSelectedPlayer(null);
      // Update player stats with the new data
      const mvpData = newMvpData[0];
      setPlayerStats({
        batting: {
          runs: mvpData.runs?.toString() || "",
          balls: mvpData.balls_faced?.toString() || "",
          fours: mvpData.fours?.toString() || "",
          sixes: mvpData.sixes?.toString() || "",
          strikeRate: mvpData.strike_rate?.toString() || ""
        },
        bowling: {
          overs: mvpData.overs_bowled?.toString() || "",
          wickets: mvpData.wickets?.toString() || "",
          runs: mvpData.runs_conceded?.toString() || "",
          economy: mvpData.economy?.toString() || ""
        }
      });
    }
  } catch (error) {
    showModalWithConfig(
      'error',
      'Error',
      'Failed to publish MVP. Please try again.'
    );
  } finally {
    setIsLoading(false);
  }
};

  
    const handleEdit = async (mvp) => {
      if (!isAdmin) {
        showModalWithConfig(
          'warning',
          'Access Denied',
          'Only administrators can edit MVP selections.'
        );
        return;
      }
      setEditingMvpId(mvp.id);
      setIsEditing(true);
      setIsAddingNew(false);
      const selectedTeamData = [teamADetails, teamBDetails].find(team => team.id === mvp.team?.id);
      setSelectedTeam(selectedTeamData);
      const selectedPlayerData = selectedTeamData?.players.find(player => player.id === mvp.player?.id);
      setSelectedPlayer(selectedPlayerData);
      
    };
  
    const handleAddAnotherMVP = () => {
      setSelectedTeam(null);
      setSelectedPlayer(null);
      setPlayerStats({
        batting: { runs: "", balls: "", fours: "", sixes: "", strikeRate: "" },
        bowling: { overs: "", wickets: "", runs: "", economy: "" }
      });
      setIsEditing(false);
      setIsAddingNew(true);
    };

    const CustomModal = () => (
      <Modal
        animationType="fade"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[
              styles.modalTitle,
              modalConfig.type === 'success' && styles.successText,
              modalConfig.type === 'error' && styles.errorText,
              modalConfig.type === 'warning' && styles.warningText
            ]}>
              {modalConfig.title}
            </Text>
            
            <View style={[
              styles.modalMessage,
              modalConfig.type === 'success' && styles.successBorder,
              modalConfig.type === 'error' && styles.errorBorder,
              modalConfig.type === 'warning' && styles.warningBorder
            ]}>
              <Text style={styles.modalMessageText}>{modalConfig.message}</Text>
            </View>
  
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  
    const MVPDisplay = () => {
      const DEFAULT_IMAGE = require('../../../assets/images/backgrounds/appscoretopbg.jpg');
      if (isLoading) {
        return (
          <View style={styles.mvpDisplayContainer}>
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4a0e78" />
              <Text style={styles.loadingText}>Loading MVP data...</Text>
            </View>
          </View>
        );
      }

      const mvpsArray = Array.isArray(mvps) ? mvps : [];

      if (!mvps || mvps.length === 0) {
        return (
         <PendingMVP/>
        );
      }


      return(
        <ScrollView style={styles.mvpDisplayScroll}>
        {mvpsArray.map((mvp, index) => (
          <View key={mvp?.id || index} style={{flex: 1}}>
            {index > 0 && (
              <View style={styles.mvpSeparator}>
                <View style={styles.separatorLine} />
                <Text style={styles.separatorText}>MVP {index + 1}</Text>
                <View style={styles.separatorLine} />
              </View>
            )}
            <View style={styles.mvpDisplayContainer}>
              <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:16,padding:0,width:'100%'}}>            
                <View style={styles.mvpImageContainer}>
                  <Image 
                    source={mvp.player?.image ? 
                      { uri: `${ASSESTS_URL}/player_images/${mvp.player.image}` } : 
                      DEFAULT_PLAYER_IMAGE
                    }
                    style={styles.mvpPlayerImage} 
                  />
                  <View style={styles.mvpBadge}>
                    <Ionicons name="trophy" size={20} color="#FFD700" />
                  </View>
                </View>
                <View style={{flex: 1, marginLeft: 12}}>
                 {isAdmin && <TouchableOpacity  onPress={() => handleEdit(mvp)} style={{flexDirection:'row',gap:12,padding:4,backgroundColor:'#f8f8f8',justifyContent:'center',alignItems:'center',borderRadius:8}}>
                    <SimpleLineIcons name="pencil" size={14} color="black" />
                    <Text>Edit</Text>
                  </TouchableOpacity>}
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.mvpPlayerName}>
                    {mvp.player?.name || 'Unknown Player'} - {mvp.player?.role || 'N/A'}
                  </Text>
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.mvpTeamName}>
                    {mvp.team?.name || 'Unknown Team'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.statsContainer}>
                <View style={styles.statsBox}>
                  <MaterialCommunityIcons name="cricket" size={40} color="black" style={styles.backgroundIcon}/>
                  <Text style={styles.statsHeader}>Batting</Text>
                  <View style={styles.statsContent}>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Runs</Text>
                      <Text style={styles.statValue}>{mvp.runs || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Balls</Text>
                      <Text style={styles.statValue}>{mvp.balls_faced || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Fours</Text>
                      <Text style={styles.statValue}>{mvp.fours || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Sixes</Text>
                      <Text style={styles.statValue}>{mvp.sixes || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Strike Rate</Text>
                      <Text style={styles.statValue}>{mvp.strike_rate || '0'}</Text>
                    </View>
                  </View>
                </View>
              
                <View style={styles.statsBox}>
                  <Ionicons name="tennisball" size={40} color="black" style={styles.backgroundIcon}/>
                  <Text style={styles.statsHeader}>Bowling</Text>
                  <View style={styles.statsContent}>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Overs</Text>
                      <Text style={styles.statValue}>{mvp.overs_bowled || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Wickets</Text>
                      <Text style={styles.statValue}>{mvp.wickets || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Runs</Text>
                      <Text style={styles.statValue}>{mvp.runs_conceded || '0'}</Text>
                    </View>
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Economy</Text>
                      <Text style={styles.statValue}>{mvp.economy || '0'}</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>
        ))}
        
        {isAdmin && !isEditing && (
          <TouchableOpacity
            style={[styles.addMvpButton, { marginTop: 16, marginBottom: 24 }]}
            onPress={handleAddAnotherMVP}
          >
            <Ionicons name="add-circle-outline" size={24} color="#4a0e78" />
            <Text style={styles.addMvpButtonText}>Add Another MVP</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    )};
    return (
      <View style={styles.mvpContainer}>
        <CustomModal />
        
        {(!isMVPPublished  || isEditing  || isAddingNew) && isAdmin ? (
          <ScrollView>
            <View style={styles.teamSelection}>
              <Text style={styles.sectionTitle}>Select Team</Text>
              <View style={styles.teamButtons}>
                {[teamADetails, teamBDetails].map((team) => (
                  <TouchableOpacity
                    key={team.id}
                    onPress={() => handleTeamSelect(team)}
                    style={[
                      styles.teamButton,
                      selectedTeam?.id === team.id && styles.selectedTeam
                    ]}
                  >
                    <Text style={[
                      styles.teamButtonText,
                      selectedTeam?.id === team.id && styles.selectedTeamText
                    ]}>
                      {team.name} 
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
  
            {selectedTeam && (
              <View style={styles.playerSelection}>
                <Text style={styles.sectionTitle}>Select Player</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.playerChipsContainer}
                >
                  {selectedTeam?.players.map((player, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handlePlayerSelect(player)}
                      style={[
                        styles.playerChip,
                        selectedPlayer?.id === player.id && styles.selectedPlayerChip
                      ]}
                    >
                      <Image 
                        source={player?.image ? DEFAULT_PLAYER_IMAGE : DEFAULT_PLAYER_IMAGE}
                        style={styles.playerChipImage}
                      />
                      <View style={styles.playerChipTextContainer}>
                        <Text style={[
                          styles.playerChipText,
                          selectedPlayer?.id === player.id && styles.selectedPlayerChipText
                        ]} numberOfLines={1}>
                          {player.name}
                        </Text>
                        <Text style={[
                          styles.playerChipRole,
                          selectedPlayer?.id === player.id && styles.selectedPlayerChipText
                        ]} numberOfLines={1}>
                          {player.role}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
  
            <TouchableOpacity
              style={[styles.publishButton, isLoading && styles.publishButtonDisabled]}
              onPress={handlePublish}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.publishButtonText}>
                  {isEditing ? 'Update MVP' : 'Publish MVP'}
                </Text>
              )}
            </TouchableOpacity>

          </ScrollView>
        ) : (
          <MVPDisplay />
        )}
      </View>
    );
  };

const TabTemplate = () => (
    <View style={styles.tabContainer}>
      <NavigationIndependentTree>
      <NavigationContainer>
      <Tab.Navigator
        initialRouteName="Scorecard"
        screenOptions={({ route }) => ({
          tabBarLabel: ({ focused, color }) => (
            <Text style={{ 
              fontSize: 12,
              textTransform: 'none',
              color: color,
              fontFamily: focused ? 'SairaSemiBold' : 'SairaRegular',
              textAlign: 'center',
              minWidth:70,
              width:'100%'
            }}>
              {route.name}
            </Text>
          ),
          tabBarStyle: { 
            backgroundColor: '#fff',
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            overflow: 'hidden',
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarIndicatorStyle: { 
            backgroundColor: '#4a0e78',
            height: 2,
            borderRadius: 3,
            width: '25%',
          },
          tabBarActiveTintColor: '#4a0e78',
          tabBarInactiveTintColor: '#666',
          tabBarShowIcon: true,
          tabBarShowLabel: true,
          tabBarPressColor: 'transparent',
          tabBarIcon: ({ color, focused }) => {
            let iconName;
            if (route.name === 'Info') {
              iconName = 'information-circle-outline';
            } else if (route.name === 'Live') {
              iconName = 'radio-outline';
            } else if (route.name === 'Scorecard') {
              iconName = 'stats-chart-outline';
            } else if (route.name === 'Squad') {
              iconName = 'people-outline';
            }
            return (
              <View style={{ alignItems: 'center' }}>
                <TabIcon 
                  name={iconName} 
                  color={color} 
                  focused={focused} 
                  isSwiping={isSwiping} 
                />
              </View>
            );
          },
        })}
        onSwipeStart={() => setIsSwiping(true)}
        onSwipeEnd={() => setIsSwiping(false)}
      >
        {/* <Tab.Screen name="Info" children={() => {
          return (<MatchInfo matchId={matchDetails?.id}/>);
          }}/> */}
       {/* <Tab.Screen name="Info" children={() =>  (<MatchInfo info={matchInfo} teamA={teamADetails} teamB={teamBDetails}/>)}/> */}
        <Tab.Screen name="Info" children={() =>  (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshingInfo} onRefresh={onRefreshInfo} />
            }
          >
          {refreshingInfo ? <SkeletonTabLoader type="squad" /> : <MatchInfo info={matchInfo} teamA={teamADetails} teamB={teamBDetails}/>}
            
          </ScrollView>
        )}/>
        <Tab.Screen name="Live" component={RenderLiveTab} />
        <Tab.Screen name="Scorecard" component={RenderScorecardTab} />
        <Tab.Screen name="Squad" component={RenderSquadTab} />
        {(matchDetails.status.toLowerCase() === 'completed' || parsedMatchDetails?.status?.toLowerCase() === 'completed' && showAdminMenu === true)  && <Tab.Screen 
          name="MVP" 
          component={RenderMVPTab}
          options={{
            tabBarIcon: ({ color, focused }) => (
              <TabIcon 
                name="trophy-outline" 
                color={color} 
                focused={focused} 
                isSwiping={isSwiping} 
              />
            ),
          }}
        />}
      </Tab.Navigator>
      </NavigationContainer>
      </NavigationIndependentTree>
    </View>
);
const tabNavigator = useMemo(TabTemplate, [matchStarted, matchDetails.matchId ,matchInfo, teamADetails.players, teamBDetails.players,isAdmin]);
  if (isLoading) {
    return <SkeletonLoader />;
  }

  const MatchCenterStatus = ({ parsedMatchDetails, matchStatusText }:any) => {
    const showMatchResult = parsedMatchDetails?.status?.toLowerCase() !== 'live';
    
    return (
      <View style={styles.cardSection}>
        <Text style={[styles.matchStatus, { textAlign: 'center' }]}>
          {showMatchResult ? parsedMatchDetails.matchResult : (matchStatusText || "")}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container} collapsable={false} ref={contentRef}>
      <LinearGradient colors={['#4a148c', '#7b1fa2']} style={styles.gradientContainer}>
        <View style={styles.header}>
          <TouchableOpacity  onPress={() => router.back()} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{parsedMatchDetails?.tournamentName}</Text>
          <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
            <LiveStatusBadge status={matchDetails.status} userCount={liveUsers} />
            <ShareButton viewRef={contentRef}/>
          </View>
        </View>
        {
          !matchStarted ? 
          <View style={styles.teamsContainer}>
            <View style={styles.teamLogoContainer}>
              {/* <Image source={require('../../../assets/images/teams-logo/dm_logo.png')} style={styles.teamLogo} /> */}
              <Image source={{uri: `${ASSESTS_URL}/team_logos/${parsedMatchDetails?.teamAImage}`}} style={styles.teamLogo} />
              <Text style={[styles.teamName,{marginTop:8}]} numberOfLines={1} ellipsizeMode="tail">{parsedMatchDetails?.teamA}</Text>
            </View>

            <View style={styles.vsContainer}>
              <Text style={styles.vs}>VS</Text>
            </View>

            <View style={styles.teamLogoContainer}>
              <Image source={{uri: `${ASSESTS_URL}/team_logos/${parsedMatchDetails?.teamBImage}`}} style={styles.teamLogo} />
              <Text style={[styles.teamName,{marginTop:8}]} numberOfLines={1} ellipsizeMode="tail" >{parsedMatchDetails?.teamB}</Text>
            </View>
          </View>
          :
          <Animated.View style={[styles.scoreboardContainer, { transform: [{ translateY }], opacity }]}>
            <View style={styles.teamContainer}>
              <Text style={styles.teamName} numberOfLines={1} ellipsizeMode="tail"><Text style={{textAlignVertical: 'top', fontSize: 16, color: 'rgb(255, 199, 95)',fontWeight:'bold'}}>{teamADetails.currentBatting ? ' * ' : ''}</Text>{parsedMatchDetails.teamA}</Text>
              <Text style={styles.teamScore}>{teamADetails.score}</Text>
              <Text style={styles.teamOvers}>
                  <Text style={styles.teamOversTitle}>Over: {' '}</Text>
                  {teamADetails.overs}
              </Text>
            </View>
            <View style={styles.vsContainer}>
              <Text style={styles.vsText}>VS</Text>
            </View>
            <View style={styles.teamContainer}>
              <Text style={styles.teamName} numberOfLines={1} ellipsizeMode="tail"><Text style={{textAlignVertical: 'top', fontSize: 16, color: 'rgb(255, 199, 95)',fontWeight:'bold'}}>{teamBDetails.currentBatting ? ' * ' : ''}</Text>{parsedMatchDetails.teamB}</Text>
              <Text style={styles.teamScore}>{teamBDetails.score}</Text>
              <Text style={styles.teamOvers}>
                <Text style={styles.teamOversTitle}>Over: {' '}</Text>
                {teamBDetails.overs}
              </Text>
            </View>
          </Animated.View>
        }
        { !isLoading && !matchStarted && parsedMatchDetails.status?.toLowerCase() === 'scheduled' && <Text style={styles.matchStatus}>Match Not Yet Started</Text> }

        
        <View style={styles.cardSection}>
           <MatchCenterStatus 
            parsedMatchDetails={parsedMatchDetails} 
            matchStatusText={matchStatusText} 
          />
        {!isLoading && matchDetails.status.toLowerCase() !== 'completed' && 
          <View style={styles.playerRow}>
            {runRate.crr !== "" && <Text style={[styles.playerName, {color: "#fff"}]}>Current Run Rate: <Text style={[{color: 'rgb(255, 199, 95)'}]}>{runRate.crr}</Text></Text>}
            {runRate.rrr !== '0.00' && <Text style={[styles.playerName, {color: '#fff'}]}>Required Run Rate: <Text style={[{color: 'rgb(255, 199, 95)'}]}>{runRate.rrr}</Text></Text>}
          </View>}
        </View>
        {/* <Text style={styles.matchStatus}>Dsignz Media Won By 9 Wickets</Text> */}
      </LinearGradient>
        <Toast 
          position='bottom'
          bottomOffset={30}
        />
      {tabNavigator}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  gradientContainer: {
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
    position:'relative',
    width:'100%'
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontFamily:'SairaRegular',
  },
  backButton: {
    position: 'absolute',
    left: 10,
    padding: 5,
  },
  scoreboardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  teamContainer: {
    alignItems: 'center',
  },
  teamName: {
    color: '#fff',
    fontSize: 14,
    fontFamily:'SairaRegular',
    maxWidth: 120,
  },
  teamScore: {
    color: '#fff',
    fontSize: 24,
    fontFamily:'SairaRegular',
  },
  teamOvers: {
    color: '#fff',
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  teamOversTitle:{
    fontFamily:'SairaSemiBold',
  },
  vsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    color: '#fff',
    fontSize: 12,
    fontFamily:'SairaSemiBold',
  },
  tabContainer: {
    flex: 1,
    marginTop: -30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  placeholderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent:'center',
    padding:16
  },
  placeholderTitle: {
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginBottom: 10,
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    fontFamily:'SairaRegular'
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    padding:16

  },
  teamLogoContainer: {
    alignItems: 'center',
    justifyContent:'flex-start',
    maxWidth:120
  },
  teamLogo: {
    width: 80,
    height: 80,
    borderRadius: 100,
    backgroundColor: '#fff',
    objectFit:'contain',
    resizeMode:'contain'
  },
  vs: {
    color: '#fff',
    fontSize: 10,
    fontFamily:'SairaSemiBold',
  },
  matchStatus: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: '#ffd700',
    marginVertical: 10,
    textAlign:'center'
  },
  card: {
    backgroundColor: '#ffffff',
    paddingHorizontal:20,
  },
  cardSection: {
    paddingHorizontal:16
  },
  cardTitle: {
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    color: '#4a148c',
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical:8
  },
  playerName: {
    fontSize: 14,
    color: '#fff',
    fontFamily:'SairaRegular',
  },
  playerStats: {
    fontSize: 12,
    color: '#fff',
    fontFamily:'SairaRegular'
  },
 mvpContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding:16
  },
  selectedTeamText: {
    color: '#fff',
  },
  selectedPlayerText: {
    color: '#fff',
  },
  selectedPlayerRoleText:{
      color: '#fff',
  },
  mvpDisplayContainer: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    width: '100%',
  },
  mvpImageContainer: {
    position: 'relative',
  },
  mvpPlayerImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 0.2,
    borderColor: '#4a0e78',
    backgroundColor: '#f5f5f5',
  },
  mvpBadge: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#4a0e78',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  statsContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap:8
  },
  statsHeader: {
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
    color: '#4a0e78',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74, 14, 120, 0.1)',
    paddingBottom: 8,
    zIndex: 1,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'SairaRegular',
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
    color: '#333',
  },
  mvpPlayerName: {
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
    color: '#333',
    textAlign: 'right',
  },
  mvpTeamName: {
    fontSize: 16,
    fontFamily: 'SairaRegular',
    color: '#666',
    textAlign: 'right',
  },
  editButton: {
    backgroundColor: '#4a0e78',
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    width:'100%',
    paddingVertical:12
  },
  editButtonText: {
    color: '#fff',
    fontFamily: 'SairaSemiBold',
    fontSize: 16,
  },
   sectionTitle: {
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    marginBottom: 12,
    color: '#4a0e78',
  },
  teamSelection: {
    marginBottom: 24,
  },
  teamButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  teamButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  selectedTeam: {
    backgroundColor: '#4a0e78',
  },
  teamButtonText: {
    fontFamily: 'SairaRegular',
    color: '#333',
  },
  playerSelection: {
    marginBottom: 24,
  },
  playerListContainer: {
    height: 200,
    maxHeight: 200,
  },
  playerList: {
    height: 200,
    maxHeight: 200,            
  },
  playerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
    flexDirection:'row',
    alignItems:'center',
  },
  selectedPlayer: {
    backgroundColor: '#4a0e78',
  },
  playerImage:{
    width:32,
    height:32,
    borderRadius:32,
    borderWidth:0.5,
    borderColor:'#4a0e78',
    marginRight:8
  },
  playerButtonText: {
    fontFamily: 'SairaSemiBold',
    color: '#333',
  },
  playerRoleButtonText: {
    fontFamily: 'SairaRegular',
    color: '#333',
    fontSize:12
  },
  publishButton: {
    backgroundColor: '#4a0e78',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  publishButtonText: {
    color: '#fff',
    fontFamily: 'SairaSemiBold',
    fontSize: 16,
  },
  mvpDisplayScroll: {
    flex: 1,
    backgroundColor: '#fff',
  },
  statsBox: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 12,
    width: '48%',
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(74, 14, 120, 0.1)',
  },
  backgroundIcon: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    opacity: 0.02,
    transform: [{ rotate: '-15deg' }],
  },
  statsContent: {
    marginTop: 8,
    zIndex: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: screenWidth * 0.85,
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalMessage: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
  },
  modalMessageText: {
    fontSize: 16,
    fontFamily: 'SairaRegular',
    textAlign: 'center',
  },
  successText: { color: '#10B981' },
  errorText: { color: '#EF4444' },
  warningText: { color: '#F59E0B' },
  successBorder: { borderColor: '#10B981', backgroundColor: '#ECFDF5' },
  errorBorder: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
  warningBorder: { borderColor: '#F59E0B', backgroundColor: '#FFFBEB' },
  modalButton: {
    backgroundColor: '#4A0E78',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
  },
  pendingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pendingTitle: {
    fontSize: 24,
    fontFamily: 'SairaSemiBold',
    color: '#1F2937',
    marginBottom: 12,
  },
  pendingText: {
    fontSize: 16,
    fontFamily: 'SairaRegular',
    color: '#6B7280',
    textAlign: 'center',
  },
  publishButtonDisabled: {
  backgroundColor: '#8e44ad',
  opacity: 0.7,
},
  matchGalleryContainer:{
      flex: 1,
      padding:16
  },
  matchGalleryHeader:{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical:10,
      position:'relative',
      width:'100%'
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4a0e78',
    fontFamily: 'SairaBold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0e6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    marginLeft: 8,
    color: '#4a0e78',
    fontFamily: 'SairaRegular',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  imageContainer: {
    width: '48%',
    aspectRatio: 1,
    marginBottom: 10,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 3,
    backgroundColor: '#fff',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 10,
  },
  toastContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  successToast: {
    backgroundColor: '#4caf50',
  },
  errorToast: {
    backgroundColor: '#f44336',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectedImageContainer: {
    borderWidth: 3,
    borderColor: '#4a0e78',
  },
  imageNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
  },
  navButton: {
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    marginHorizontal: 8,
  },
  disabledButton: {
    opacity: 0.3,
  },
  fullImageContainer: {
    flex: 1,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  downloadPrompt: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  downloadPromptText: {
    color: '#333',
    fontSize: 16,
    fontFamily: 'SairaRegular',
  },
  imageCounter: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  imageCounterText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'SairaRegular',
  },
  zoomContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  zoomableImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    resizeMode: 'contain',
  },
  selectionModeBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#4a0e78',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  selectionModeText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'SairaRegular',
  },
  selectionActionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  selectionActionButtonText: {
    color: '#4a0e78',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'SairaRegular',
  },
    bottomControls: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },

  activeDot: {
    backgroundColor: '#fff',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
   playerChipsContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
    gap: 8,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    minWidth: 120,
  },
  selectedPlayerChip: {
    backgroundColor: '#4a0e78',
  },
  playerChipImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  playerChipTextContainer: {
    flex: 1,
  },
  playerChipText: {
    fontFamily: 'SairaSemiBold',
    fontSize: 14,
    color: '#333',
  },
  playerChipRole: {
    fontFamily: 'SairaRegular',
    fontSize: 12,
    color: '#666',
  },
  selectedPlayerChipText: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: 'SairaRegular',
    color: '#4a0e78',
  },
  noImagesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noImagesText: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
    color: '#4a0e78',
    marginBottom: 16,
  },
  uploadProgressContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginTop: 8,
  },
  uploadProgressText: {
    marginLeft: 8,
    color: '#4a0e78',
    fontFamily: 'SairaMedium',
  },
   uploadStatusContainer: {
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    margin: 10,
  },
  uploadProgressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  uploadProgressFill: {
    height: '100%',
    backgroundColor: '#4a0e78',
    borderRadius: 2,
  },
  uploadStatusText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4a0e78', // Your theme color
    borderRadius: 4,
  },
  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#495057',
    fontWeight: '500',
  },
  progressDetails: {
    fontSize: 12,
    color: '#6c757d',
  },
  mvpSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  separatorText: {
    marginHorizontal: 8,
    color: '#666',
    fontFamily: 'SairaMedium',
  },
  addMvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4a0e78',
    marginHorizontal: 16,
  },
  addMvpButtonText: {
    color: '#4a0e78',
    marginLeft: 8,
    fontFamily: 'SairaMedium',
    fontSize: 16,
  },
});

export default MatchCenter;