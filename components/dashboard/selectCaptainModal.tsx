  import React, { useState, useRef, useEffect } from 'react';
  import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Animated,
    Dimensions,
    Image,
    Platform,
    ActivityIndicator,
  } from 'react-native';
  import { SafeAreaView } from 'react-native-safe-area-context';
  import { LinearGradient } from 'expo-linear-gradient';
  import { Ionicons } from "@expo/vector-icons";
  import { ASSESTS_URL, fetchPlayingeleven } from '@/app/services/service';
import CustomToast from '../common/toaster';
import PrimaryToast from 'react-native-toast-message';
import {toastConfig} from '../common/toaster';
import NetworkChecker from '../common/networkChecker';

type Player = {
  image: any;
  id: number;
  name: string;
  role: string;
};

type TabType = 'Captain' | 'Wicket Keeper' | '12th Men';

type SelectedPlayers = {
  [key in TabType]: string | null | any;
};

interface SelectCaptainProps {
  visible: boolean;
  onClose: () => void;
  next: any;
  teamId?: number | null;
  onUploadData: (data: any) => void;
  team: string,
  teamName: string | null;
  Players: any;
  teamLogo: any;
  notSelectedPlayers: any;
  matchType: string;
}



const { width } = Dimensions.get('window');
const ANIMATION_DURATION = 300;

const SelectCaptain = ({ visible, onClose, next, teamId, onUploadData, team, teamName, Players, teamLogo, notSelectedPlayers, matchType}: SelectCaptainProps) => {
  
  // console.log("Match Type in Captain" , matchType);

  const [activeTab, setActiveTab] = useState<TabType>('Captain');
  const [selectedPlayers, setSelectedPlayers] = useState<SelectedPlayers>({
    Captain: null,
    'Wicket Keeper': null,
    '12th Men': [],
  });

  console.log("Players hiiii" , Players); 

  const translateX = useRef(new Animated.Value(width)).current;
  const [showModal, setShowModal] = useState(false);
  const [playersData, setPlayers] = useState<Player[]>([]);
  const [toastVisible, setToastVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isSelectionsValid = () => {
    if (activeTab === '12th Men') {
      return selectedPlayers['12th Men'].length > 0 && 
             selectedPlayers['Captain'] && 
             selectedPlayers['Wicket Keeper'];
    }
    return true;
  };

  useEffect(() => {
    if (Players) {
      setIsLoading(true);
      setTimeout(() => {
        setPlayers(Players);
        
        console.log("Players full" , Players);
        setIsLoading(false);
      }, 1500);
    }
  }, [Players]);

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

  const selectPlayer = (player: string, playerId: number) => {
    if(activeTab == '12th Men') {
      const maxAllowed = matchType === "Green Tennis" ? 4 : 5;
      let playerAlreadyExists = selectedPlayers[activeTab].find((item:any) => item.id === playerId);
      if(playerAlreadyExists) {
        setSelectedPlayers(prev => ({
          ...prev,
          [activeTab]: [...prev[activeTab].filter( (item:any) => item.id !== playerId)]
        }))
      }else if(!playerAlreadyExists && selectedPlayers[activeTab].length < maxAllowed) {
        setSelectedPlayers(prev => ({
          ...prev,
          [activeTab]: [...prev[activeTab], {id: playerId, name: player}]
        }))
      }else if(!playerAlreadyExists && selectedPlayers[activeTab].length >= maxAllowed){
        PrimaryToast.show({
          type: 'error',
          text1: `A maximum of ${maxAllowed} players are permitted in the 12th Men.`,
          text1Style: {
            textAlign: 'center',
          },
          onPress() {
            PrimaryToast.hide();
          },
        });
      }
      return ;
    }
    setSelectedPlayers(prev => ({
      ...prev,
      [activeTab]: player,
    }));
  };

  const renderPlayer = ({ item }: { item: Player }) => {
    // if (activeTab === '12th Men' && (item.name === selectedPlayers.Captain || item.name === selectedPlayers['Wicket Keeper'])) {
    //   return null;
    // }
    return (
      <TouchableOpacity
        style={styles.playerItem}
        onPress={() => selectPlayer(item.name, item.id)}
      >
        <View style={styles.playerInfo}>
          <View style={styles.avatarPlaceholder}>
            {/* <Image source={{uri: `${ASSESTS_URL}/player_images/${item.image}` }} style={styles.avatar} /> */}
            <Image 
            source={
              item.image 
                ? { uri: `${ASSESTS_URL}/player_images/${item.image}` }
                : { uri: `${ASSESTS_URL}/player_images/${item.image}` }
            }
            style={styles.avatar}
            // defaultSource={require('@/assets/images/default-player.png')} // Fallback while loading
            onError={(error) => console.log('Image loading error:', error)} // Optional error logging
          />
          </View>
          <View>
            <Text style={styles.playerName}>{item.name}</Text>
            <Text style={styles.role}>{item.role}</Text>
          </View>
        </View>
        {(activeTab !== '12th Men' && selectedPlayers[activeTab] === item.name) && (
          <Ionicons name="checkmark-circle" size={24} color="green" />
        )}
        {(activeTab === '12th Men' &&(
          <View
          style={[
            styles.checkmarkContainer,
            {
              borderColor: selectedPlayers[activeTab]?.some((player:any) => player.id === item.id) ? 'green' : '#f0f0f0'
            }
          ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={20}
              style={{
                color: selectedPlayers[activeTab]?.some((player:any) => player.id === item.id) ? 'green' : 'white',
              }}
            />
          </View>
        ))}
      </TouchableOpacity>
    );
  };

  const clearTeamAData = () => {
    setSelectedPlayers((prevSelectedPlayers) => ({
      ...prevSelectedPlayers,
      Captain: team === 'teamA' ? null : prevSelectedPlayers.Captain,
      "Wicket Keeper": team === 'teamA' ? null : prevSelectedPlayers["Wicket Keeper"],
      "12th Men": team === 'teamA' ? [] : prevSelectedPlayers["12th Men"],
    }));
  };

  const handleNext = () => {
  if (activeTab === 'Captain' && !selectedPlayers.Captain) {
    PrimaryToast.show({
      type: 'error',
      text1: 'Please select a Captain.',
      text1Style: {
        textAlign: 'center',
      },
      onPress() {
        PrimaryToast.hide();
      },
    });
    return;
  }

  if (activeTab === 'Wicket Keeper' && !selectedPlayers['Wicket Keeper']) {
    PrimaryToast.show({
      type: 'error',
      text1: 'Please select a Wicket Keeper.',
      text1Style: {
        textAlign: 'center',
      },
      onPress() {
        PrimaryToast.hide();
      },
    });
    return; 
  }

  if (activeTab === '12th Men' && selectedPlayers['12th Men'].length === 0) {
    PrimaryToast.show({
      type: 'error',
      text1: 'Please select at least one player for 12th Men.',
      text1Style: {
        textAlign: 'center',
      },
      onPress() {
        PrimaryToast.hide();
      },
    });
    return;
  }

  if (activeTab === 'Captain' && selectedPlayers.Captain) {
    setActiveTab('Wicket Keeper');
    return;
  }

  if (activeTab === 'Wicket Keeper' && selectedPlayers['Wicket Keeper']) {
    setActiveTab('12th Men');
    return;
  }

  if (activeTab === '12th Men') {
    clearTeamAData();

    const isTeamA = team === 'teamA';

    const {
      "12th Men": twelfthMenTeamA = [],
      Captain: captainTeamA = null,
      "Wicket Keeper": wicketKeeperTeamA = null,
    } = isTeamA ? selectedPlayers : {};

    const twelfthMenIdTeamA = twelfthMenTeamA.length ? twelfthMenTeamA.map((e: any) => e.id) : null;
    const captainIdTeamA = playersData.find(player => player.name === captainTeamA)?.id ?? null;
    const wicketKeeperIdTeamA = playersData.find(player => player.name === wicketKeeperTeamA)?.id ?? null;

    let twelfthMenTeamB: string | null | any = [];
    let captainTeamB: string | null = null;
    let wicketKeeperTeamB: string | null = null;

    let twelfthMenIdTeamB: any = [];
    let captainIdTeamB = null;
    let wicketKeeperIdTeamB = null;

    if (!isTeamA) {
      const {
        "12th Men": twelfthMenB = [],
        Captain: captainB = null,
        "Wicket Keeper": wicketKeeperB = null,
      } = selectedPlayers;

      twelfthMenTeamB = twelfthMenB === twelfthMenTeamA ? null : twelfthMenB;
      captainTeamB = captainB === captainTeamA ? null : captainB;
      wicketKeeperTeamB = wicketKeeperB === wicketKeeperTeamA ? null : wicketKeeperB;

      twelfthMenIdTeamB = twelfthMenTeamB.length ? twelfthMenTeamB.map((e: any) => e.id) : null;
      captainIdTeamB = playersData.find(player => player.name === captainTeamB)?.id ?? null;
      wicketKeeperIdTeamB = playersData.find(player => player.name === wicketKeeperTeamB)?.id ?? null;
    }

    const isValidSelection = isTeamA
      ? twelfthMenTeamA.length && captainTeamA && wicketKeeperTeamA
      : twelfthMenTeamB.length && captainTeamB && wicketKeeperTeamB;

    if (!isValidSelection) {
      setToastVisible(true);
      return;
    }

    const uploadData = {
      teamLogo: teamLogo,
      teamId: teamId,
      team,
      teamName,
      players: Players,
      "12th Men": isTeamA ? twelfthMenTeamA : twelfthMenTeamB,
      Captain: isTeamA ? captainTeamA : captainTeamB,
      "Wicket Keeper": isTeamA ? wicketKeeperTeamA : wicketKeeperTeamB,
      TwelththMenID: isTeamA ? twelfthMenIdTeamA : twelfthMenIdTeamB,
      CaptainID: isTeamA ? captainIdTeamA : captainIdTeamB,
      WicketKeeperID: isTeamA ? wicketKeeperIdTeamA : wicketKeeperIdTeamB,
    };

    const TeamFilled = Object.values(uploadData).every((value) => {
      if (Array.isArray(value) || typeof value === "string") {
        return value.length > 0;
      }
      return value !== null && value !== undefined && value !== "";
    });

    const finalUploadData = { ...uploadData, TeamFilled };

    onUploadData(finalUploadData);
    next(teamId, teamName, Players);
    setActiveTab('Captain');
  }
  };

  const handleClose = () => {
    setActiveTab('Captain');  
    onClose(); 
  };
  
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
        <Animated.View style={[styles.modalContent, { transform: [{ translateX }] }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.title}>Select Captain, Wicket Keeper, 12th Men</Text>
        </View>

        <View style={styles.tabContainer}>
            {['Captain', 'Wicket Keeper', '12th Men'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.activeTab]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>
        {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#614092" />
          <Text style={styles.loadingText}>Loading players...</Text>
        </View>
      ) : (
        activeTab == '12th Men' ? (
          <FlatList
            data={notSelectedPlayers}
            renderItem={renderPlayer}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.playerListContainer}
            keyboardShouldPersistTaps="handled"
          />
        ) : (
          <FlatList
            data={playersData}
            renderItem={renderPlayer}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.playerListContainer}
            keyboardShouldPersistTaps="handled"
          />
        )
      )}

        <CustomToast
            message="Please select at least one Captain, Wicket Keeper, and 12th Men. "
            visible={toastVisible}
            onHide={() => setToastVisible(false)}
            backgroundColor="#D9534F"
            textColor="#fff"
            borderColor='#D9534F'
          />

          <TouchableOpacity
           style={styles.buttonContainer}
           onPress={handleNext}
           disabled={!isSelectionsValid() || isLoading}
           >
              <LinearGradient
                colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 1, y: 1 }}
                style={[styles.nextButton, {opacity: 1}]}
              >
                <Text style={styles.nextButtonText}> {activeTab === '12th Men' ? 'Submit' : 'Next'}</Text>
              </LinearGradient> 
          </TouchableOpacity>
        </Animated.View>
        <PrimaryToast config={toastConfig}/>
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: '#614092',
    },
    title: {
      color: '#fff',
      fontSize: 14,
      fontFamily: 'SairaSemiBold',
      marginLeft: 16,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: '#614092',
      paddingBottom: 0,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      alignItems: 'center',
    },
    activeTab: {
      backgroundColor: 'white',
      borderTopLeftRadius: 10,
      borderTopRightRadius: 10,
    },
    tabText: {
      color: 'white',
      fontSize: 14,
      fontFamily: 'SairaSemiBold',
    },
    activeTabText: {
      color: '#614092',
      fontFamily: 'SairaSemiBold',
    },
    playerListContainer: {
      padding: 14,
      backgroundColor:'white',
      // flex:1
    },
    playerItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 10,
      borderRadius: 4,
      marginBottom: 10,
      backgroundColor: '#fafafa',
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
    playerName: {
      fontSize: 14,
      fontFamily: 'SairaSemiBold',
    },
    role: {
      fontSize: 12,
      fontFamily: 'SairaRegular',
    },
    buttonContainer: {
      padding: 20,
      backgroundColor: '#fafafa',
      borderTopColor: '#dee2e6',
      borderTopWidth: 1,
    },
    nextButton: {
      paddingVertical: 12,
      borderRadius: 30,
      alignItems: 'center',
    },
    nextButtonText: {
      color: '#fff',
      fontSize: 18,
      fontFamily: 'SairaSemiBold',
    },
    safeArea: {
      flex: 1,
      backgroundColor: '#614092',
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
  });

  export default SelectCaptain;
