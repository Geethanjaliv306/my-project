import React, { useState, useEffect, useCallback } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ASSESTS_URL, getActivePlayers } from '@/app/services/service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReplaceBatsmanSkeletonLoader from './replaceBatsmanSkeletonLoader';
import NetworkChecker from '../common/networkChecker';

const { width } = Dimensions.get('window');

interface Player {
  is_out: number;
  image: any;
  id: string;
  name: string;
  imageUri: string;
  role: string;
  score?: string; 
  outStatus?: boolean;
}

interface ReplaceBatsmanModalProps {
  visible: boolean;
  closeModal: () => void;
  confirmReplacement: (player: Player ,  exStriker: any, exNonStriker: any , Wickets : any , selectedOutType : any , setDismissalDetails: any , dismissedPlayer : any , NoballOrWideWicket : any , ExtraRuns : any , wicketData: any , FullDetails : any,  dismissedPlayers : any) => void;
  players: Player[];
  currentScore: string;
  replacingStriker: boolean;
  playerType: any;
  currentBatsman: { name: string; score: string };
  striker: Player | null; 
  nonStriker: Player | null; 
  battingTeam: any;
  Wickets : any;
  selectedOutType : any;
  setDismissalDetails : any;
  NoballOrWideWicket: any ;
  matchId : any;
  WicketData : any;
  ExtraRuns : any;
  FullDetails : any;
  dismissedPlayer: any;
  issuperover: boolean;
  issecondsuperover : boolean;
  dismissedPlayers : any;
  isSecondInningsSuperOver : any;
  SecondSuperOverSecondInnings : any
}

const ReplaceBatsmanModal: React.FC<ReplaceBatsmanModalProps> = ({
  visible,
  closeModal,
  confirmReplacement,
  players,
  currentScore,
  replacingStriker,
  currentBatsman,
  playerType,
  striker,
  nonStriker,
  battingTeam,
  Wickets,
  selectedOutType ,
  setDismissalDetails ,
  NoballOrWideWicket,
  matchId,
  WicketData,
  ExtraRuns,
  FullDetails,
  dismissedPlayer,
  issuperover,
  issecondsuperover ,
  dismissedPlayers, 
  isSecondInningsSuperOver,
  SecondSuperOverSecondInnings,
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [dismissedPlayersList, setDismissedPlayersList] = useState<string[]>([]); 
  const [loading, setLoading] = useState(false);
  const [score, overs] = currentScore.split('overs :').map(str => str.trim());
  const slideAnim = React.useRef(new Animated.Value(width)).current;


  useEffect(() => {
    if (dismissedPlayer && !dismissedPlayersList.includes(dismissedPlayer.id)) {
      setDismissedPlayersList((prev) => [...prev, dismissedPlayer.id]);
    }
  }, [dismissedPlayer]);

  useEffect(() => {
    if (visible) {
      setIsClosing(false);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);



// useEffect(() => {
//   const fetchDismissedPlayers = async () => {
//       try {
//           console.log('Fetching dismissed players...');
//           setLoading(true);
//           const activePlayers = await getActivePlayers(matchId);

//           console.log('Active players received:', activePlayers);
//           const dismissedIds = activePlayers
//               .filter((player: any) => player.is_out === 1)
//               .map((player: any) => player.player_id)
//               .filter((id: string | undefined) => id !== undefined);

//           console.log('Dismissed player IDs:', dismissedIds);
//           setDismissedPlayersList(dismissedIds);
//       } catch (error) {
//           console.error('Error fetching dismissed players:', error?.message || error);
//       } finally {
//           setLoading(false);
//       }
//   };

//   if (visible) {
//       fetchDismissedPlayers();
//   }
// }, [visible, matchId]);



useEffect(() => {
  if (visible) {
    const fetchDismissedPlayers = async () => {
      try {
        setLoading(true);
        const activePlayers = await getActivePlayers(matchId);

        let dismissedIds = activePlayers
          .filter((player: any) => player.is_out === 1)
          .map((player: any) => player.player_id);

        // Clear dismissed players if it's a super over
        if (issuperover || issecondsuperover || isSecondInningsSuperOver || SecondSuperOverSecondInnings) {
          dismissedIds = [];
        }

        setDismissedPlayersList(dismissedIds);
      } catch (error) {
        console.error('Error fetching dismissed players:', error?.message || error);
      } finally {
        setLoading(false);
      }
    };

    fetchDismissedPlayers();
  }
}, [visible, matchId, issuperover , issecondsuperover , isSecondInningsSuperOver , SecondSuperOverSecondInnings]);
  const handleClose = useCallback(() => {
    setIsClosing(true);
    setSearchQuery('');
    Animated.timing(slideAnim, {
      toValue: width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsClosing(false);
      closeModal();
    });
  }, [slideAnim, closeModal]);

  const handleConfirmReplacement = useCallback(async () => {
    if (selectedPlayer) {
      setIsClosing(true);
      setSearchQuery('');
      Animated.timing(slideAnim, {
        toValue: width,
        duration: 300,
        useNativeDriver: true,
      }).start(async () => {
        setIsClosing(false);

        confirmReplacement(selectedPlayer,striker,nonStriker,Wickets,selectedOutType,setDismissalDetails,dismissedPlayer,NoballOrWideWicket,ExtraRuns,WicketData,FullDetails , dismissedPlayers);

        setSelectedPlayer(null);
      });
    }
  }, [
    selectedPlayer,
    slideAnim,
    confirmReplacement,
    striker,
    nonStriker,
    dismissedPlayer,
    Wickets,
    selectedOutType,
    setDismissalDetails,
    NoballOrWideWicket,
    ExtraRuns,
    WicketData,
    FullDetails,
  ]);

  const filteredPlayers = players.filter((player) => {
    const matchesSearch =
      player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const renderItem = ({ item }: { item: Player }) => {
    const isDisabled =
        loading ||
        dismissedPlayersList.includes(item.id) || 
        item.id === striker?.id || 
        item.id === nonStriker?.id || 
        item.is_out === 1;

    const isSelected = selectedPlayer?.id === item.id;

    return (
      <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        if (!isDisabled) {
          setSelectedPlayer(item);
        }
      }}
    >
      <View
        style={[
          styles.playerItem,
          isSelected && styles.selectedPlayerItem,
          isDisabled && styles.disabledPlayerItem,
        ]}
      >
        <Image
          source={{ uri: `${ASSESTS_URL}/player_images/${item.image}` }}
          style={styles.playerImage}
        />
        <View style={styles.playerInfo}>
          <Text style={[styles.playerName, isDisabled && styles.disabledText]}>
            {item.name}
          </Text>
          <Text style={[styles.playerRole, isDisabled && styles.disabledText]}>
            {item.role}
          </Text>
        </View>
        <View
          style={[
            styles.selectionIndicator,
            isSelected ? styles.selectedIndicator : styles.unselectedIndicator,
          ]}
        >
          {isSelected ? (
            <Ionicons name="checkmark" size={20} color="white" />
          ) : (
            <View style={styles.emptyCircle} />
          )}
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
        <Animated.View
          style={[
            styles.modalContent,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              Select Batsman - ({battingTeam})
            </Text>
          </View>
          
          {loading ? (
            <ReplaceBatsmanSkeletonLoader/>
          ) : (
            <>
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
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{ flex: 1 }}>
                  <FlatList
                    data={filteredPlayers}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    style={styles.playerList}
                    keyboardShouldPersistTaps="handled"
                    removeClippedSubviews={false}
                    maxToRenderPerBatch={50}
                    updateCellsBatchingPeriod={50}
                    initialNumToRender={11}
                    windowSize={11}
                  />
                </View>
              </TouchableWithoutFeedback>
            </>
          )}
  
          <View style={styles.footer}>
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
                !selectedPlayer?.id && styles.disabledButton,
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
                <Text style={styles.continueButtonText}>
                  Continue Scoring
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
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
    paddingTop: 10
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
    borderRadius: 8,
    elevation: 0,
    marginHorizontal: 10
  },
  selectedPlayerItem: {
    backgroundColor: '#E8F5E9',
  },
  playerImage: {
    width: 40,
    height: 40,
    borderRadius: 40,
    marginRight: 12,
    borderColor:'#000',
    borderWidth:0.5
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
    fontFamily: 'SairaRegular'
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 8
  },
  scoreTextTitle: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
  },
  scoreText: {
    fontSize: 14,
    fontFamily: 'SairaRegular',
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
    paddingVertical: 12,
    alignItems: 'center',
  },
  disabledPlayerItem: {
    opacity: 0.5,
    backgroundColor: '#f5f5f5',
  },
  disabledText: {
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  checkboxContainer: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheckbox: {
    backgroundColor: '#d4edda',
    borderColor: '#28a745',
  },
  unselectedCheckbox: {
    borderWidth: 1,
    borderColor: '#ccc',
  },
  emptyCircle: {
  },

});

export default ReplaceBatsmanModal;
