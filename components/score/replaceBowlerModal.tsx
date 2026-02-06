import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Image,
  Animated,
  Dimensions,
  TextInput,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ASSESTS_URL, getBowlerStats } from '@/app/services/service';
import ReplaceBatsmanSkeletonLoader from './replaceBatsmanSkeletonLoader';
import NetworkChecker from '../common/networkChecker';

const { width } = Dimensions.get('window');

interface Player {
  isDisabled: any;
  image: string;
  id: string;
  name: string;
  imageUri: string;
  role: string;
  oversBowled?: string | number;
}

interface BowlerOverTracker {
  [playerId: string]: {
    oversBowled: number;
    isDisabled: boolean;
  };
}

interface ReplaceBatsmanModalProps {
  visible: boolean;
  closeModal: () => void;
  confirmReplacement: (player: Player, bowlerOverTracker: BowlerOverTracker, isInjuryModalVisible : boolean,updatedBowlerOverTracker: BowlerOverTracker) => void;
  players: Player[];
  currentScore: string;
  currentBowler: { name: string; figures: string; id?: string;oversBowled?: any;};
  getBowlerTrue: any;
  bowlingTeam: any;
  MaxOvers: any;
  getallbowlersstats: (matchId: any) => Promise<any>;
  matchId: any;
  TwooversBowledPlayers: any;
  isInjuryModalVisible : any;
  bowlerOverTracker: BowlerOverTracker;
  setBowlerOverTracker: (tracker: BowlerOverTracker) => void;
  handleOverCompletedConfirmation:any,
  clearNextOver:any ,
  issuperover : any ,
  isSecondInningsSuperOver : any, 
  setisinjuryVisible : any
}



const ReplaceBowlerModal: React.FC<ReplaceBatsmanModalProps> = ({
  visible,
  closeModal,
  confirmReplacement,
  players,
  currentScore,
  currentBowler,
  getBowlerTrue,
  bowlingTeam,
  MaxOvers,
  getallbowlersstats,
  matchId,
  TwooversBowledPlayers,
  isInjuryModalVisible,
  bowlerOverTracker,
  setBowlerOverTracker,
  handleOverCompletedConfirmation,
  clearNextOver ,
  issuperover,
  isSecondInningsSuperOver,
  setisinjuryVisible
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [score, overs] = currentScore.split('overs :').map(str => str.trim());
  const [isLoading, setIsLoading] = useState(true);
  interface PlayerWithStats extends Player {
    oversBowled?: string;
    runsConceded?: number;
    maidenOvers?: number;
    wicketsTaken?: number;
    economyRate?: string;
    figures?: string;
    extrasBowled?: number;
    wideBalls?: number;
    noBalls?: number;
    isDisabled: any;
    image: string;
    id: string;
    name: string;
    imageUri: string;
    role: string;
  }
  
  const [playersWithStats, setPlayersWithStats] = useState<PlayerWithStats[]>([]);

  console.log('playersWithStats array:', playersWithStats);

  const slideAnim = React.useRef(new Animated.Value(width)).current;

useEffect(() => {
  const fetchAllBowlerStats = async () => {
    try {
      if (!players || !Array.isArray(players)) {
        console.error('Invalid players array:', players);
        return;
      }

      playersWithStats.length ? setPlayersWithStats([]) : '';

      const playersWithFullStats = await Promise.all(players.map(async (player) => {
        if (player && player.id && !player.isDisabled) {
          try {
            const data = await getBowlerStats(matchId, player.id, issuperover , isSecondInningsSuperOver);
            const stats = issuperover ? data.data.superOverStats : data.data.stats; 

            if (stats) {
              const oversBowled = stats.overs_bowled ? parseFloat(stats.overs_bowled).toFixed(1) : '0.0';
              const runsConceded = stats.runs_conceded || 0;
              const maidenOvers = stats.maiden_overs || 0;
              const wicketsTaken = stats.wickets_taken || 0;
              const economyRate = stats.economy_rate || '0.00';

              const figures = `${oversBowled}-${maidenOvers}-${runsConceded}-${wicketsTaken}`;

              return {
                ...player,
                oversBowled,
                runsConceded,
                maidenOvers,
                wicketsTaken,
                economyRate,
                figures,
                extrasBowled: stats.extras_bowled || 0,
                wideBalls: stats.wide_balls || 0,
                noBalls: stats.no_balls || 0,
              };
            } else {
              return { ...player, figures: 'N/A' };
            }
          } catch (error) {
            console.error(`Failed to fetch stats for player ${player.id}`, error);
            return { ...player, figures: 'N/A' }; 
          }
        }

        return typeof player == 'object' ? player : {};
      }));

      setPlayersWithStats(playersWithFullStats as PlayerWithStats[]);

    } catch (error) {
      console.error('Error fetching bowler stats for all players:', error);
    }
  };

  // Trigger the fetch when players are available or id changes
  if (players && players.length > 0 && visible) {
    fetchAllBowlerStats();
  }
}, [players, matchId, issuperover, isSecondInningsSuperOver , visible]);



  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

    const fetchCurrentBowlerStats = async () => {
      if (visible && currentBowler.id) {
        setIsLoading(true);

        try {
          const data = await getBowlerStats(matchId, currentBowler.id , false , false );
          if (data?.data) {
            const stats = data.data.stats;
            const oversBowled = issuperover  ? '0.0' // Reset overs for Super Over
            : stats.overs_bowled 
            ? parseFloat(stats.overs_bowled).toFixed(1) 
            : '0.0';
              
            const updatedTracker = { ...bowlerOverTracker };
            const [fullOvers, balls] = oversBowled.split('.');
            const currentOvers = parseInt(fullOvers);
            const currentBalls = parseInt(balls || '0');
            
            updatedTracker[currentBowler.id] = {
              oversBowled: currentOvers + (currentBalls / 6),
              isDisabled: currentOvers >= MaxOvers
            };
            
            setBowlerOverTracker(updatedTracker);
          }
        } catch (error) {
          console.error('Failed to fetch current bowler stats', error);
          setIsLoading(false);
        }finally {
            setIsLoading(false);
        }
      }else if(!currentBowler?.id && visible){
        setIsLoading(false)
      }
    };


  useEffect(() => {
    if (visible) {
      setIsClosing(false);
      fetchCurrentBowlerStats();
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    setIsClosing(true);
    setSearchQuery('');
    Animated.timing(slideAnim, {
      toValue: width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsClosing(false);
      closeModal();
      setIsLoading(false)
    });
  }, [slideAnim, closeModal]);

  const handleConfirmReplacement = useCallback(async () => {
    if (selectedPlayer) {
      Keyboard.dismiss();
      setIsClosing(true);
      setSearchQuery(''); 
      const updatedTracker = { ...bowlerOverTracker };
      if (selectedPlayer.id) {
        const currentOvers = updatedTracker[selectedPlayer.id]?.oversBowled || 0;
        const newOvers = currentOvers + 1;
        
        updatedTracker[selectedPlayer.id] = {
          oversBowled: newOvers,
          isDisabled: newOvers >= MaxOvers
        };
      }
      handleOverCompletedConfirmation(true); 

      Animated.timing(slideAnim, {
        toValue: width,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsClosing(false);
        confirmReplacement(selectedPlayer, updatedTracker, isInjuryModalVisible, updatedTracker);
        setSelectedPlayer(null);
        setBowlerOverTracker(updatedTracker);
        clearNextOver();
      });

      if (getallbowlersstats && matchId) {
        try {
          await getallbowlersstats(matchId);
        } catch (error) {
          console.error('Error fetching bowler stats:', error);
        }
      }
    }
  }, [selectedPlayer, bowlerOverTracker, MaxOvers, confirmReplacement, matchId, getallbowlersstats,handleOverCompletedConfirmation,clearNextOver]);


  const isPlayerDisabled = useCallback(
    (player: Player | null ) => {
      if(!player?.id) return false;
      
      if (issuperover) return false; 
  
      const currentPlayerStats = playersWithStats.find(p => p?.id === player?.id);
      const oversBowled = currentPlayerStats?.oversBowled 
        ? parseFloat(currentPlayerStats.oversBowled)
        : 0;
  
      const hasReachedMaxOvers = oversBowled >= MaxOvers;
      const isPreviousBowler = currentBowler && player?.id === currentBowler.id && getBowlerTrue !== 'Bowler';
  
      return hasReachedMaxOvers || isPreviousBowler;
    },
    [issuperover, playersWithStats, MaxOvers, currentBowler, getBowlerTrue]
  );

  const handlePlayerSelect = useCallback((player: Player) => {
    Keyboard.dismiss();
    if (!isPlayerDisabled(player)) {
      setSelectedPlayer(player);
    }
  }, [isPlayerDisabled]);

 
  const filteredPlayers = useMemo(() => {
    if (!playersWithStats || !Array.isArray(playersWithStats)) {
      console.log('Players array is invalid:', playersWithStats);
      return [];
    }
  
    return playersWithStats
      .filter((player): player is PlayerWithStats => {
        if (!player || typeof player !== 'object') {
          console.log('Filtering out invalid player:', player);
          return false;
        }
        return true;
      })
      .map((player) => {
        const playerStats = player.oversBowled ? {
          oversBowled: parseFloat(player.oversBowled) || 0,
          isDisabled: false
        } : {
          oversBowled: 0,
          isDisabled: false
        };
        
        const disabled = isPlayerDisabled(player);
        
        return {
          ...player,
          isDisabled: disabled,
          oversBowled: playerStats.oversBowled,
        };
      })
      .filter((player) => {
        if (!searchQuery) return true;
        return player.name.toLowerCase().includes(searchQuery.toLowerCase());
      });
  }, [playersWithStats, searchQuery, MaxOvers, isPlayerDisabled]);

  console.log('filteredPlayers' , filteredPlayers);


  const renderItem = ({ item }: { item: Player & { isDisabled: boolean; oversBowled: number } }) => {
    const isSelected = selectedPlayer && selectedPlayer.id === item.id;
    const playerTracker = { 
      oversBowled: item.oversBowled || 0, 
      isDisabled: item.isDisabled || false 
    };
    const isPreviousBowler = currentBowler && item.id === currentBowler.id && getBowlerTrue !== 'Bowler';
    const hasReachedMaxOvers = playerTracker.oversBowled >= MaxOvers;
  
    const formatOversBowled = (overs: number) => {
      const fullOvers = Math.floor(overs);
      const balls = Math.round((overs - fullOvers) * 6);
      return balls > 0 ? `${fullOvers}.${balls}` : fullOvers.toString();
    };
  
    const getDisabledReason = () => {
      if (issuperover) {
        return "";
      }
      if (hasReachedMaxOvers) return "Max overs reached";
      if (isPreviousBowler && setisinjuryVisible) return "Cannot bowl consecutive overs";
      return "";
    };
  
    const disabledReason = getDisabledReason();
  
    return (
      <TouchableWithoutFeedback onPress={() => !item.isDisabled && handlePlayerSelect(item)}>
        <View
          style={[
            styles.playerItem,
            isSelected && styles.selectedPlayerItem,
            item.isDisabled && styles.disabledPlayerItem
          ]}
        >
          <Image 
            source={{ uri: `${ASSESTS_URL}/player_images/${item.image}` }} 
            style={styles.playerImage} 
          />
          <View style={styles.playerInfo}>
            <Text style={[styles.playerName, item.isDisabled && styles.disabledText]}>
              {item.name}
            </Text>
            <Text style={[
              styles.playerRole,
              (!issuperover && hasReachedMaxOvers || isPreviousBowler) && { color: '#ff6b6b' }
            ]}>
              {item.role} • {issuperover ? "0.0" : (item.oversBowled)}/{MaxOvers} overs
              {!issuperover && isPreviousBowler && setisinjuryVisible? " (Previous Over)" : ""}
            </Text>
            {disabledReason && (
              <Text style={styles.disabledReason}>{disabledReason}</Text>
            )}
          </View>
          <View
            style={[
              styles.selectionIndicator,
              isSelected ? styles.selectedIndicator : styles.unselectedIndicator,
              item.isDisabled && styles.disabledIndicator
            ]}
          >
            {isSelected && <Ionicons name="checkmark" size={14} color="white" />}
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  };

  
  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible || isClosing}
      onRequestClose={handleClose}
    >
    <NetworkChecker/>

      <SafeAreaView style={styles.safeArea}>
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1 }}>
      {isLoading ? (
        <Animated.View  style={[styles.modalContent, { transform: [{ translateX: slideAnim }] }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {getBowlerTrue === 'Bowler' ? 'Add Bowler ' : 'Select Bowler'} ({bowlingTeam})
            </Text>
          </View>
          <ReplaceBatsmanSkeletonLoader />
        </Animated.View >
      ) : (
        <Animated.View 
          style={[
            styles.modalContent,
            { transform: [{ translateX: slideAnim }] }
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {getBowlerTrue === 'Bowler' 
                ? 'Add Bowler ' 
                : 'Select Bowler'} ({bowlingTeam})
            </Text>
          </View>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search Player"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#999"
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />
          </View>
         
          <FlatList
            data={filteredPlayers}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.id.toString()}-${index}`}
            style={styles.playerList}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListEmptyComponent={
              <View style={styles.emptyListContainer}>
                <ActivityIndicator size="large" color="#673AB7" />
                <Text style={styles.loadingText}>Loading players...</Text>
              </View>
            }
            removeClippedSubviews={false}
            maxToRenderPerBatch={50}
            updateCellsBatchingPeriod={50}
            initialNumToRender={11}
            windowSize={11}
          />
          <View style={[
            styles.footer,
            keyboardVisible && Platform.OS === 'ios' && { paddingBottom: 20 }
          ]}>
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreText}>
                <Text style={styles.scoreTextTitle}>Score:</Text>
                {' '}{score}
              </Text>
              <Text style={styles.oversText}>
                <Text style={styles.scoreTextTitle}>Overs:</Text>
                {' '}{overs}</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.continueButton,
                !selectedPlayer && styles.disabledButton
              ]}
              onPress={handleConfirmReplacement}
              disabled={!selectedPlayer}
            >
              <LinearGradient
                colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
              >
                <Text style={styles.continueButtonText}>Continue Scoring</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
        )}
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    position: 'relative',
    top: Platform.OS === 'ios' ? 30 : 0,
  },
  modalContent: {
    flex: 1,
    backgroundColor: 'white',
    width: '100%',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#673AB7',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    marginLeft: 16,
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6'
  },
  searchInput: {
    height: 40,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#dee2e6'
  },
  playerList: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop:10
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
    borderRadius: 8,
    elevation: 0,
    marginHorizontal:10
  },
  selectedPlayerItem: {
    backgroundColor: '#E8F5E9',
  },
  playerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 14,
    fontFamily:'SairaSemiBold'
  },
  playerRole: {
    fontSize: 12,
    color: '#666',
    fontFamily:'SairaRegular'
  },
  selectionIndicator: {
    width: 20,
    height: 20,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIndicator: {
    backgroundColor: '#4CAF50',
  },
  unselectedIndicator: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  footer: {
    padding: 16,
    backgroundColor: '#F5F5F5',
  },
  oversText: {
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom:8
  },
  scoreTextTitle:{
    fontSize: 14,
    fontFamily:'SairaSemiBold',
  },
  scoreText: {
    fontSize: 14,
    fontFamily:'SairaRegular',
  },
  continueButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaSemiBold',
  },
  disabledButton: {
    opacity: 0.5,
  },
  gradientButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  currentBowlerText: {
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
    color: '#666',
  },
  // emptyListContainer: {
  //   flex: 1,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   padding: 20,
  // },
  emptyListText: {
    color: '#666',
    fontSize: 16,
  },
  disabledPlayerItem: {
    opacity: 0.6,
    backgroundColor: '#f5f5f5',
  },
  disabledText: {
    color: '#999',
  },
  disabledIndicator: {
    backgroundColor: '#ccc',
  },
  disabledReason: {
    fontSize: 12,
    color: '#ff6b6b',
    fontFamily:'SairaRegular',
    marginTop: 2,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    minHeight: 200,
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    marginTop: 12,
    fontFamily: 'SairaRegular',
  },
  
});

export default ReplaceBowlerModal;