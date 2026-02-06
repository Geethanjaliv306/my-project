import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  Platform,
  Image,
  ScrollView,
  ActivityIndicator,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ASSESTS_URL, fetchPlayingeleven } from '@/app/services/service';
import CustomToast from '../common/toaster';
import PrimaryToast from 'react-native-toast-message';
import {toastConfig} from '../common/toaster';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import NetworkChecker from '../common/networkChecker';


type Player = {
  image: any;
  id: number;
  name: string;
  role: string;
};

const { width } = Dimensions.get('window');
// const ANIMATION_DURATION = 300;
const ANIMATION_DURATION = 300;
const LOADING_DELAY = 1000; // 1

interface SelectPlayingSquadProps {
  visible: boolean;
  onClose: () => void;
  onOpenSelectCaptain: any;
  teamId?: number | null; 
  teamName: string | null;
  onUploadData: (data: any) => void;
  team: string | null;
  Players: any;
  teamLogo : any;
  TeamId: any;
  scheduleMatchId: any;
  matchType: any;
}

const SelectPlayingSquad = ({
  visible,
  onClose,
  onOpenSelectCaptain,
  teamId,
  teamName,
  onUploadData,
  team,
  Players,
  teamLogo ,
  TeamId,
  scheduleMatchId,
  matchType,
}: SelectPlayingSquadProps) => {

  console.warn('schedule_match_id => ', scheduleMatchId)
  const [selectedPlayers, setSelectedPlayers] = useState<{
    image: any; id: number; name: string 
}[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const translateX = useRef(new Animated.Value(width)).current;
  const [showModal, setShowModal] = useState(false);
  const [playersData, setPlayers] = useState<Player[]>([]);
  const [toastVisible, setToastVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);



  useEffect(() => {
    if (team) {
      setSelectedPlayers([]); 
    }
  }, [team]);

  useEffect(() => {
    if (teamId !== undefined && teamId !== null && scheduleMatchId) {
      const loadPlayers = async () => {
        setIsLoading(true);
        try {
          // Artificial delay
          await new Promise(resolve => setTimeout(resolve, LOADING_DELAY));
          const data = await fetchPlayingeleven(teamId.toString(), scheduleMatchId);

          console.log("playersFulll" , data);
          setPlayers(data.players);
        } catch (error) {
          console.error('Error fetching players:', error);
          PrimaryToast.show({
            type: 'error',
            text1: 'Failed to load players. Please try again.',
            text1Style: {
              textAlign: 'center',
            },
          });
        } finally {
          setIsLoading(false);
        }
      };

      loadPlayers();
    }
  }, [teamId, scheduleMatchId]);

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      Animated.timing(translateX, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateX, {
        toValue: width,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start(() => setShowModal(false));
    }
  }, [visible]);

  const filteredPlayers = playersData.filter(player =>
    player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    player.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const maxPlayers = matchType === "Green Tennis" ? 6 : 11;
  console.warn('Max Players Allowed:', maxPlayers);
  console.warn('Match Type:', matchType);

  const togglePlayerSelection = (player: { id: number; name: string }) => {
  const playerAlreadyExists = selectedPlayers.find(item => item.id === player.id);
    if((playerAlreadyExists)) {
      setSelectedPlayers(prev => prev.filter(item => item.id !== player.id));
    }else if(!playerAlreadyExists && selectedPlayers.length < maxPlayers) {
      setSelectedPlayers(prev => [...prev, player]);
    } else if(!playerAlreadyExists && selectedPlayers.length >= maxPlayers) {
      PrimaryToast.show({
        type: 'error',
        text1: `A maximum of ${maxPlayers} players are permitted in the squad.`,
        text1Style: {
          textAlign: 'center',
        },
        onPress() {
          PrimaryToast.hide();
        },
      });
    }
    return;
};

const toggleSelectAll = () => {
  if (selectedPlayers.length === filteredPlayers.slice(0, maxPlayers).length) {
    setSelectedPlayers([]);
  } else {
    const playersToSelect = filteredPlayers.slice(0, maxPlayers).map(player => ({
      id: player.id,
      name: player.name,
      image : player.image,
    }));
    setSelectedPlayers(playersToSelect);
  }
};

const handleProceed = () => {
    if (selectedPlayers.length < maxPlayers) {
       setToastVisible(true);

      return;
    }
  if (teamId !== undefined && teamId !== null) {
      const uploadData = {
          teamLogo: teamLogo,
          teamId: teamId,
          team: team,
          teamName: teamName,
          TwelththMenID: '' ,
          CaptainID: ''  ,
          WicketKeeperID: '',   
          players: selectedPlayers.map(player => ({
              id: player.id, 
              name: player.name ,
              image : player.image
              
          })),
      };

      console.log("full uploadData" , uploadData);
      let notSelectedPlayers: any[] = [];
        playersData.forEach(e => {
           let is_present =  selectedPlayers.findIndex(f => f.id == e.id);
           if(is_present == -1) notSelectedPlayers.push(e);
        });
        
      onUploadData(uploadData);
      onOpenSelectCaptain(teamId, teamName, selectedPlayers , teamLogo, notSelectedPlayers, matchType);
  }
};


const renderPlayerItem = ({ item }: { item: Player }) => (
  <TouchableOpacity
    style={[
      styles.playerItem,
      selectedPlayers.some(player => player.id === item.id) ? styles.playerSelected : styles.playerUnselected
    ]}
    onPress={() => togglePlayerSelection(item)}
  >
    <View style={styles.playerInfo}>
          <View style={styles.avatarPlaceholder}>
            <Image source={{ uri: `${ASSESTS_URL}/player_images/${item.image}`}} style={styles.avatar} />
          </View>
          <View>
            <Text style={styles.playerName}>{item.name}</Text>
            <Text style={styles.role}>{item.role}</Text>
          </View>
    </View>

    <View
      style={[
        styles.checkmarkContainer,
        {
          borderColor: selectedPlayers.some(player => player.id === item.id) ? 'green' : '#f0f0f0',
        }
      ]}
    >
      <Ionicons
        name="checkmark-circle"
        size={20}
        style={{
          color: selectedPlayers.some(player => player.id === item.id) ? 'green' : 'white',
        }}
      />
    </View>
  </TouchableOpacity>
);


  useEffect(() => {
    setShowModal(visible);
  }, [visible]);

  return (
    
    <Modal
    visible={Platform.OS === 'ios' ? visible : showModal}
    animationType={Platform.OS === 'ios' ? 'slide' : 'none'}
      transparent={true}
      onRequestClose={onClose}
    >
    <NetworkChecker/>

       <SafeAreaView style={styles.safeArea}>
      <Animated.View
        style={[
          styles.modalContent,
          { transform: [{ translateX }] }
        ]}
      >

        <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.title}>Select Squad ({selectedPlayers.length})</Text>
            </View>

            <TouchableOpacity onPress={toggleSelectAll} style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'center'}} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }} >
                <Text  style={[styles.title, { fontSize: 14,marginRight:4 }]}>Select All</Text>
                {selectedPlayers.length === filteredPlayers.slice(0, maxPlayers).length ? 
                <MaterialCommunityIcons name="checkbox-multiple-marked-circle-outline" size={24} color="#ffffff" />
                : 
                <MaterialCommunityIcons name="checkbox-blank-circle-outline" size={24} color="#ffffff" />
                }
            </TouchableOpacity>

        </View>
       
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Player"
            value={searchQuery}
            onChangeText={setSearchQuery}
             placeholderTextColor="black"
             editable={!isLoading}
          />
        </View>
        
        {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#614092" />
              <Text style={styles.loadingText}>Loading players...</Text>
            </View>
          ) : (
            <>
              {filteredPlayers.length > 0 ? (
                <FlatList
                  data={filteredPlayers}
                  renderItem={renderPlayerItem}
                  keyExtractor={(item) => item.id.toString()}
                  contentContainerStyle={styles.playerListContainer}
                  keyboardShouldPersistTaps="handled"
                />
              ) : (
                <View style={styles.teamListContainer}>
                  <Text style={styles.noTeamsText}>No player found</Text>
                </View>
              )}
            </>
          )}

        {selectedPlayers.length > 0 && (
          <View style={styles.selectedPlayersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={styles.selectedPlayersText}>
                {selectedPlayers.map(player => player.name).join(', ')}
              </Text>
            </ScrollView>
          </View>
        )}

        <TouchableOpacity 
        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
        // style={styles.buttonContainer} onPress={handleProceed}>
        style={[
              styles.buttonContainer,
              (!selectedPlayers.length || isLoading) && styles.buttonDisabled
            ]} 
            onPress={handleProceed}
            disabled={!selectedPlayers.length || isLoading}
          >
          <LinearGradient
            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 1 }}
            style={styles.startButton}
          >
            <Text style={styles.startButtonText}>Next</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
      <PrimaryToast config={toastConfig} visibilityTime={2000}/>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: 'SairaRegular',
    color: '#614092',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  modalContent: {
    flex:1,
    backgroundColor:'white'
  },
  safeArea: {
    flex: 1,
    backgroundColor:'#614092'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#614092',
    justifyContent:'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
    marginLeft: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingVertical:10,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6'
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#dee2e6'
  },
  playerListContainer: {
    padding: 16,
    paddingVertical:10,
    backgroundColor:'white',
    // flex:1
  },
  playerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingVertical:10,
    borderRadius: 4,
    marginBottom: 4,
  },
  playerUnselected: {
    backgroundColor: '#fafafa',
  },
  playerSelected: {
    backgroundColor: '#f6f1ff',
  },
  playerName: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold'
  },
  playerRole: {
    color: '#666',
    fontFamily: 'SairaRegular',
    fontSize:12
  },
  selectedPlayersContainer: {
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    backgroundColor: '#fafafa',
  },
  selectedPlayersText: {
    fontSize: 12,
    fontFamily: 'SairaRegular'
  },
  teamListContainer: {
    flexGrow: 1,
    padding: 16,
    backgroundColor:'white'
  },
  noTeamsText: {
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'SairaRegular',
    color: '#666',
    marginTop: 20,
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: '#fafafa',
    borderTopColor: '#dee2e6',
    borderTopWidth: 1,
  },
  startButton: {
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
  },
  checkmarkContainer: {
    ...Platform.select({
      ios: {
        width: 23,
        height: 23,
        borderRadius: 12,
      },
      android: {
        width: 24,
        height: 24,
        borderRadius: 12,
      },
    }),
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 30,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#d6d9de',
    overflow: 'hidden',
  },
avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  role: {
    fontSize: 12,
    fontFamily: 'SairaRegular',
  },
});

export default SelectPlayingSquad;
