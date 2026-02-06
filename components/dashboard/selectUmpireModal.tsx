import React, { useState, useRef, useEffect } from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Modal, Animated, Dimensions, Image, TextInput, ScrollView, Platform, NativeScrollEvent, NativeSyntheticEvent} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import RNPickerSelect from 'react-native-picker-select';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { updateMatchDetails } from '@/app/services/service';
import { useRouter } from 'expo-router';
import { ASSESTS_URL } from "@/app/services/service";
import CustomToast from '../common/toaster';
import LottieView from 'lottie-react-native';
import NetworkChecker from '../common/networkChecker';



interface SelectUmpireProps {
  visible: boolean;
  onClose: () => void;
  OpenSelectUmpireModal: any;
  OpenSelectScorerModal: any;
  teamData: any;

}

const { height: screenHeight } = Dimensions.get('window');
const ANIMATION_DURATION = 300;
const HEADER_HEIGHT = 80; 
const THEME_COLOR = '#614092';
const SelectUmpire: React.FC<SelectUmpireProps> = ({ visible, onClose , OpenSelectUmpireModal ,OpenSelectScorerModal , teamData}) => {

  console.log("teamData" , teamData);
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const [showModal, setShowModal] = useState(false);
  const [activeMatchType, setActiveMatchType] = useState('Limited Overs');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [mode, setMode] = useState('date');
  const [teamNameA, setTeamNameA] = useState('');
  const [teamLogoA, setLogoNameA] = useState('');
  const [teamLogoB, setLogoNameB] = useState('');
  const [teamNameB, setTeamNameB] = useState('');
  const [selectedGround, setSelectedGround] = useState('');
  const [noOfOvers, setNoOfOvers] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');  
  const [TeamLogoA , SetTeamLogoA] = useState('');
  const [TeamLogoB , SetTeamLogoB] = useState('');
  const [TeamNameA , SetTeamNameA] = useState('');
  const [TeamNameB , SetTeamNameB] = useState('');
  const [noOfAOvers , SetNofOvers] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showBattingBowling, setShowBattingBowling] = useState<boolean>(false); 
  const [batOrBowl, setBatOrBowl] = useState<string | null>(null);
  const [getSelectedTeamId , setSelectedTeamId] = useState('');
  const [isOversEditable, setIsOversEditable] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [tempOvers, setTempOvers] = useState('');
  const [showUpdateIcon, setShowUpdateIcon] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const headerHeight = useRef(new Animated.Value(HEADER_HEIGHT)).current;
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const contentHeight = useRef(0);
  const scrollViewHeight = useRef(0);

  console.log("getSelectedTeamId" , getSelectedTeamId);

  console.log("selectedTeam" , selectedTeam);
  useEffect(() => {
    if (teamData) {
      SetTeamLogoA(teamData.teamA_logo);
      SetTeamLogoB(teamData.teamB_logo);
      SetTeamNameA(teamData.teamA_name);
      SetTeamNameB(teamData.teamB_name);
      setSelectedGround(teamData.ground);
      SetNofOvers(teamData.noOfOvers);
    }
}, [teamData]); 

  const grounds = [
    { label: "Don Bosco", value: "Don Bosco" },
    { label: "Bharathiyar Univ", value: "Bharathiyar Univ" },
    { label: "KMM Ground", value: "KMM Ground" },
  ];
    
  useEffect(() => {
      const getSelectedTeam = async () => {
          try {
              const selectedTeamA = await AsyncStorage.getItem('selectedTeamA');
              const selectedTeamB = await AsyncStorage.getItem('selectedTeamB');

              if (selectedTeamA) {
                  const teamAData = JSON.parse(selectedTeamA);
                  setTeamNameA(teamAData.teamName);
                  setLogoNameA(teamAData.teamLogo)
              } else {
                  console.log("No data found for Team A");
              }
              
              if (selectedTeamB) {
                  const teamBData = JSON.parse(selectedTeamB);
                  setTeamNameB(teamBData.teamName);
                  setLogoNameB(teamBData.teamLogo)
              } else {
                  console.log("No data found for Team B");
              }
          } catch (error) {
              console.error('Failed to retrieve team data:', error);
          }
      };
      getSelectedTeam();
  }, [visible]);

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      Animated.timing(translateY, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: screenHeight,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start(() => setShowModal(false));
    }
  }, [visible]);

  const showMode = (currentMode:'date' | 'time') => {
    setShowDatePicker(true);
    setMode(currentMode);
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  const onDateChange = (event:any, selectedDate:any) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };
  
  const router = useRouter();

  const handleStart = async () => {
    try {

      if (isOversEditable && tempOvers) {
        const numericValue = parseInt(tempOvers);
        if (numericValue > 0 && numericValue <= 99) {
          SetNofOvers(tempOvers);
          setIsOversEditable(false);
          setShowUpdateIcon(false);
        }
      }


      if (!teamData.noOfOvers) {
        setToastMessage("Please select the number of overs.");
        setToastVisible(true);
        return;
      }

      if(!selectedTeam){
        setToastMessage("Please select Who won the toss?");
        setToastVisible(true);
        return;
      }

      if(!batOrBowl){
        setToastMessage("Please select batting or bowling.");
        setToastVisible(true);
        return;
      }

      if (!teamData.ground) {
        setToastMessage("Please select the ground.");
        setToastVisible(true);
        return;
      }
      setIsLoading(true);
 
      const matchType = activeMatchType;
      const dateStr = date.toISOString().split('T')[0];
      const timeStr = date.toTimeString().split(' ')[0];
  
      const selectedTeamA = await AsyncStorage.getItem('selectedTeamA');
      const selectedTeamB = await AsyncStorage.getItem('selectedTeamB');
      const selectedUmpires = await AsyncStorage.getItem('selectedUmpires');
      const selectedScorers = await AsyncStorage.getItem('selectedScorers');
      
      // if (!selectedUmpires || !selectedScorers) {
      //   setToastMessage("Please select umpires and scorers.");
      //   setToastVisible(true);
      //   return;
      // }

        const oppositionTeamId = getSelectedTeamId === teamData.teamAId 
        ? teamData.teamBId 
        : teamData.teamAId;

      let tossWinnerId, battingTeamId, bowlingTeamId;
      if (batOrBowl === 'Batting') {
        tossWinnerId = getSelectedTeamId;
        battingTeamId = getSelectedTeamId;
        bowlingTeamId = oppositionTeamId;
      } else {
        tossWinnerId = getSelectedTeamId;
        bowlingTeamId = getSelectedTeamId;
        battingTeamId = oppositionTeamId;
      }
  
      const data = {
        matchType,
        noOfOvers: isOversEditable ? tempOvers : noOfAOvers,
        ground: selectedGround,
        date: dateStr,
        time: timeStr,
        tossWinnerId,
        battingTeamId,
        bowlingTeamId,
        selectedTeamA: JSON.parse(selectedTeamA || '{}'),
        selectedTeamB: JSON.parse(selectedTeamB || '{}'),
        selectedUmpires: JSON.parse(selectedUmpires || '[]'),
        selectedScorers: JSON.parse(selectedScorers || '[]'),
        tournamentId: teamData.tournament_id,
        scheduleMatchId: teamData.schedule_match_id,
      };
  
      
      const response = await updateMatchDetails(data);
      console.log("response", response); 

      const createdMatchId = response?.MatchId;
      console.log("createdMatchId", createdMatchId); 
 
      if (createdMatchId) {
        setIsLoading(false);
        router.push(`/score/${createdMatchId}` as any);
      }
      await AsyncStorage.removeItem('selectedTeamA');
      await AsyncStorage.removeItem('selectedTeamB');
      await AsyncStorage.removeItem('selectedUmpires');
      await AsyncStorage.removeItem('selectedScorers');
    
    } catch (error) {
      console.error('Error starting match:', error);
      setIsLoading(false);
    }
  };


  const handleEditConfirmation = () => {
    setShowConfirmModal(false);
    setIsOversEditable(true);
    setTempOvers(noOfAOvers ? noOfAOvers.toString() : '');
    setShowUpdateIcon(true);
  };

  const handleOversUpdate = (value: string) => {
    if (value === '') {
      setTempOvers('');
      return;
    }

    const numValue = value.replace(/[^0-9]/g, '');    
    const numericValue = parseInt(numValue);
    if (!isNaN(numericValue) && numericValue <= 99) {
      setTempOvers(numValue);
    }
  };

  const confirmOversUpdate = () => {
    const numericValue = parseInt(tempOvers);
    if (tempOvers && numericValue > 0 && numericValue <= 99) {
      SetNofOvers(tempOvers);
      setIsOversEditable(false);
      setShowUpdateIcon(false);
    } else {
      setToastMessage("Please enter a valid number of overs");
      setToastVisible(true);
    }
  };


  return (
    <Modal
      visible={Platform.OS === 'ios' ? visible : showModal}
      animationType={Platform.OS === 'ios' ? 'slide' : 'none'}
      transparent={true}
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.modalContent, { transform: [{ translateY }] }]}>
        <View style={styles.headerContainer}>
          <Image 
            source={require('../../assets/images/backgrounds/appscoretopbg.jpg')} 
            style={styles.bannerImage}
          />
          <View style={styles.bannerOverlay} />
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={onClose} 
              style={styles.backButton}
              hitSlop={{ top: 0, bottom: 0, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>Start Match</Text>
            <View style={styles.teamSelectionContainer}>
            <View style={styles.teamsContainer}>
              <View style={styles.teamsLogoContainer}>
                <Image style={styles.teamsLogo} source={{ uri: `${ASSESTS_URL}/team_logos/${TeamLogoA}` }} />
              </View>
              <Text style={styles.teamName} ellipsizeMode='tail' numberOfLines={1}>{TeamNameA}</Text>
            </View>
  
            <View style={styles.vsContainer}>
              <View style={styles.vsCircle}>
                <Text style={styles.vsText}>VS</Text>
              </View>
            </View>
  
            <View style={styles.teamsContainer}>
              <View style={styles.teamsLogoContainer}>
                <Image style={styles.teamsLogo} source={{ uri: `${ASSESTS_URL}/team_logos/${TeamLogoB}` }} />
              </View>
              <Text style={styles.teamName} ellipsizeMode='tail' numberOfLines={1}>{TeamNameB}</Text>
            </View>
          </View>
          </View>
        </View>
  
        <CustomToast
          message={toastMessage}
          visible={toastVisible}
          onHide={() => setToastVisible(false)}
          backgroundColor="#D9534F"
          textColor="#fff"
          borderColor="#D9534F"
        />
  
        <View style={styles.card}>
          <ScrollView style={styles.body}>
          <>
          <View style={styles.section}>
          <Text style={styles.sectionLabel}>Who won the Toss?:</Text>
          {teamData && (
            <View style={styles.segmentContainer}>
              <View style={styles.segmentRow}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    selectedTeam === teamData.teamA_name && styles.segmentButtonSelected,
                  ]}
                  onPress={() => {
                    setSelectedTeam(teamData.teamA_name);
                    setShowBattingBowling(true);
                    setSelectedTeamId(teamData.teamAId);
                  }}
                >
                  <Text 
                    style={[
                      styles.segmentButtonText,
                      selectedTeam === teamData.teamA_name && styles.segmentButtonTextSelected,
                    ]}
                    numberOfLines={1}
                    ellipsizeMode='tail'
                  >
                    {teamData.teamA_name}
                  </Text>
                </TouchableOpacity>
        
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    selectedTeam === teamData.teamB_name && styles.segmentButtonSelected,
                  ]}
                  onPress={() => {
                    setSelectedTeam(teamData.teamB_name);
                    setShowBattingBowling(true);
                    setSelectedTeamId(teamData.teamBId);
                  }}
                >
                  <Text 
                    style={[
                      styles.segmentButtonText,
                      selectedTeam === teamData.teamB_name && styles.segmentButtonTextSelected,
                    ]}
                    numberOfLines={1}
                    ellipsizeMode='tail'
                  >
                    {teamData.teamB_name}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {showBattingBowling && (
          <View style={styles.section}>
            <Text style={styles.tossWinnerText}>
              <Text style={styles.tossWinnerName}>{selectedTeam + '  '} </Text>
              <Text>won the Toss. Choose to</Text>
            </Text>
            <View style={styles.segmentContainer}>
              <View style={styles.segmentRow}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    batOrBowl === 'Batting' && styles.segmentButtonSelected,
                  ]}
                  onPress={() => setBatOrBowl('Batting')}
                >
                  <Text 
                    style={[
                      styles.segmentButtonText,
                      batOrBowl === 'Batting' && styles.segmentButtonTextSelected,
                    ]}
                  >
                    Batting
                  </Text>
                </TouchableOpacity>
        
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    batOrBowl === 'Bowling' && styles.segmentButtonSelected,
                  ]}
                  onPress={() => setBatOrBowl('Bowling')}
                >
                  <Text 
                    style={[
                      styles.segmentButtonText,
                      batOrBowl === 'Bowling' && styles.segmentButtonTextSelected,
                    ]}
                  >
                    Bowling
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
            </>
            {teamData && (
              <View style={[styles.sectionSixteen]}>
                <Text style={styles.sectionLabel}>Match Type:</Text>
                <View style={styles.segmentContainer}>
                  <View style={styles.segmentRow}>
                    <TouchableOpacity
                      style={[
                        styles.segmentButton,
                        teamData?.category === 'Limited Overs' && styles.segmentButtonSelected,
                      ]}
                      onPress={() => setActiveMatchType('Limited Overs')}
                    >
                      <Text 
                        style={[
                          styles.segmentButtonText,
                          teamData?.category === 'Limited Overs' && styles.segmentButtonTextSelected,
                        ]}
                      >
                        Limited Overs
                      </Text>
                    </TouchableOpacity>
            
                    <TouchableOpacity
                      style={[
                        styles.segmentButton,
                        teamData?.category === 'Box Cricket' && styles.segmentButtonSelected,
                      ]}
                      onPress={() => setActiveMatchType('Box Cricket')}
                    >
                      <Text 
                        style={[
                          styles.segmentButtonText,
                          teamData?.category === 'Box Cricket' && styles.segmentButtonTextSelected,
                        ]}
                      >
                        Box Cricket
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          
            {/* <View style={styles.section}>
              <Text style={styles.label}>No of Overs*:</Text>
              {teamData && (
              <TextInput
                style={styles.input}
                placeholder="Example 10"
                placeholderTextColor="#b0b0b0"
                keyboardType="numeric"
                value={noOfAOvers.toString()}
                onChangeText={setNoOfOvers}
                editable={false}
              />
               )}
            </View> */}
        <>
            <View style={[styles.sectionSixteen, styles.row, styles.alignCenter]}>
              <View style={{ width: '30%',}}>
                <Text style={styles.label}>No of Overs:</Text>
              </View>
              {teamData && (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end' }}>
                  <TextInput
                    style={[
                      styles.input, 
                      isOversEditable && styles.inputEditable, 
                      { flex: 1 }
                    ]}
                    placeholder="Enter No of Overs"
                    placeholderTextColor="#b0b0b0"
                    keyboardType="numeric"
                    value={isOversEditable ? tempOvers.toString() : noOfAOvers.toString()}
                    onChangeText={handleOversUpdate}
                    editable={isOversEditable}
                    maxLength={2}
                    selectTextOnFocus={true}
                  />
                  <View style={{
                    position: 'absolute', 
                    right: 4, 
                    top: '50%', 
                    transform: [{ translateY: -12 }]
                  }}>
                    {showUpdateIcon ? (
                      <TouchableOpacity onPress={confirmOversUpdate} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                        <Ionicons name="checkmark-sharp" size={24} color="#4CAF50" />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity onPress={() => setShowConfirmModal(true)} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                        <MaterialCommunityIcons name="square-edit-outline" size={24} color={THEME_COLOR} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
            </View>

            <Modal
              visible={showConfirmModal}
              transparent={true}
              animationType="fade"
            >
              <View style={styles.modalOverlay}>
                <View style={styles.confirmationModal}>
                  <Text style={styles.confirmationTitle}>Edit Overs</Text>
                  <Text style={styles.confirmationText}>
                    Are you sure you want to edit the number of overs?
                  </Text>
                  <View style={styles.confirmationButtons}>
                    <TouchableOpacity 
                      style={[styles.confirmButton, styles.cancelButton]}
                      onPress={() => setShowConfirmModal(false)}
                      hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                    >
                      <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.confirmButton, styles.okButton]}
                      onPress={handleEditConfirmation}
                      hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                    >
                      <Text style={[styles.buttonText, styles.okButtonText]}>OK</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </>
           
          <View style={[styles.sectionSixteen, styles.row, styles.alignCenter]}>
            <View style={{ width: '30%', }}>
              <Text style={styles.label}>Ground:</Text>
            </View>
            {teamData && (
              <View style={{ 
                flex: 1,
                position:'relative',
              }}>
                <RNPickerSelect
                  onValueChange={value => setSelectedGround(value)}
                  items={grounds}
                  style={pickerSelectStyles}
                  placeholder={{ label: selectedGround, value: selectedGround }}
                  value={selectedGround}
                  useNativeAndroidPickerStyle={false}
                />
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons name="chevron-down" size={24} color={THEME_COLOR} />
                </View>
              </View>
            )}
          </View>
         
            <View style={styles.section}>
              <View style={[styles.sectionSixteen, styles.row, styles.alignCenter]}>
                <Text style={styles.dateLabel}>Date & Time:</Text>
                <TouchableOpacity 
                  style={styles.dateTimeContainer}
                  onPress={showDatepicker}
                  hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                >
                  {teamData && (
                  <Text style={styles.dateTimeText}>
                    {new Date(teamData.match_date_time).toLocaleString()}
                  </Text>
                  )}
                  <View style={styles.iconContainer}>
                    <Ionicons name="calendar-outline" size={18} color={THEME_COLOR} />
                  </View>
              </TouchableOpacity>
              </View>
  
              {Platform.OS === 'android' && (
                <View style={styles.dateTimeButtonContainer}>
                  <TouchableOpacity onPress={showDatepicker} style={styles.dateTimeButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <Text style={styles.dateTimeButtonText}>Select Date</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={showTimepicker} style={styles.dateTimeButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <Text style={styles.dateTimeButtonText}>Select Time</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
           
  
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Match Officials:</Text>
              <View style={styles.officialsContainer}>
                <TouchableOpacity style={styles.officialButton} onPress={OpenSelectUmpireModal} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                  <Image source={require('../../assets/images/icons/umpire.png')} style={styles.officialIcon} />
                  <Text style={styles.officialText}>Umpires</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.officialButton} onPress={OpenSelectScorerModal} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                  <Image source={require('../../assets/images/icons/score.png')} style={styles.officialIcon} />
                  <Text style={styles.officialText}>Scorer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
        <LinearGradient
          colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 1, y: 1 }}
          style={styles.startButton}
        >
          <TouchableOpacity style={{width:'100%',padding:0,margin:0,marginTop:-1}} onPress={handleStart} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Text style={styles.startButtonText}>Start Match</Text>
          </TouchableOpacity>
        </LinearGradient>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode={mode}
            is24Hour={false}
            display="default"
            onChange={onDateChange}
          />
        )}

        {isLoading && (
          <View style={styles.loadingOverlay}>
            <LottieView
              source={require('../../assets/images/tap-ball-with-bat-1.json')}
              autoPlay
              loop
              style={styles.loadingAnimation}
            />
          </View>
        )}
      </Animated.View>
      <NetworkChecker/>
    </Modal>
  );
  
};

const styles = StyleSheet.create({
  loadingOverlay:{
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingAnimation:{
    width: 200,
    height: 200,
  },
  startCtaContainer:{
    padding:10,
    backgroundColor:'white',
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#fff',
    overflow: 'hidden',
    padding:16
  },
    modalContent: {
      flex: 1,
      backgroundColor: '#fff',
    },
    headerContainer: {
      overflow: 'hidden',
      position: 'relative',
    },
    bannerImage: {
      position: 'absolute',
      top: -12,
      left: 0,
      right: 0,
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    bannerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(97, 64, 146, 0.5)'
    },
    headerGradient: {
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    },
    header: {
      paddingTop: Platform.OS === 'ios' ? 50 : 20,
      paddingBottom: 20,
      alignItems: 'center',
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 10,
      position:'relative'
    },
    backButton: {
      position: 'absolute',
      left: 16,
      top: 16,
      zIndex: 1,
    },
    title: {
      fontSize: 20,
      color: '#fff',
      fontFamily: 'SairaSemiBold',
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: 30,
      padding: 16,
      marginTop: -30,
      flex:1,
      overflow: 'hidden',
    },
    teamSelectionContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 30,
      paddingVertical: 30,
    },
    body: {
      flexGrow: 1,
    },
    section: {
      marginBottom: 12,
    },
    sectionSixteen:{
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 14,
      color: '#000',
      fontFamily: 'SairaSemiBold',
    },
    segmentedControl: {
      marginBottom: 20,
    },
    wonSectionWrap:{
      // marginBottom:8
    },
    wonTheTossTitle:{
      fontSize: 16,
    },
    ChooseToText:{
      fontSize: 16,
      color: '#000',
      fontFamily:'SairaRegular'
    },
    matchTypeContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    matchTypeButton: {
      padding: 6,
      borderRadius: 4,
      borderWidth: 0.5,
      borderColor: '#b0b0b0',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      flex: 1,
      marginHorizontal: 5,
    },
    matchTypeButtonSelected: {
      borderColor: 'green',
      backgroundColor: '#e6f7e6',
    },
    matchTypeText: {
      fontSize: 12,
      color: '#000',
      marginRight: 8,
      fontFamily: 'SairaRegular',
    },
    label: {
      fontSize: 14,
      color: '#000',
      fontFamily: 'SairaSemiBold',
    },
    dateLabel:{
      fontSize: 14,
      color: '#000',
      fontFamily: 'SairaSemiBold',
      marginBottom:4,
      width:'30%'
    },
    matchOfficialsLabel:{
      fontSize: 14,
      color: '#000',
      fontFamily: 'SairaSemiBold',
      marginBottom:4
    },
    input: {
      fontFamily: 'SairaRegular',
      backgroundColor: '#fff',
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 0,
      fontSize: 16,
      borderWidth: 0.5,
      borderColor: THEME_COLOR,
      color: '#333',
      height:32
    },
    dateTimeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff',
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 0,
      justifyContent: 'space-between',
      borderWidth: 0.5,
      borderColor: THEME_COLOR,
      height:32,
      flex:1,
      position:'relative'
    },
    dateTimeText: {
      flex: 1,
      fontSize: 14,
      fontFamily: 'SairaRegular',
    },
    officialsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 10,
    },
    officialButton: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      width: '45%',
      borderWidth:0.5,
      borderColor:THEME_COLOR
    },
    officialIcon: {
      width: 48,
      height: 48,
      marginBottom: 8,
    },
    officialText: {
      fontSize: 14,
      color: '#333',
      fontFamily: 'SairaSemiBold',
    },
    buttonContainer: {
      padding: 20,
      paddingVertical:10,
      backgroundColor: '#fafafa',
      borderTopColor: '#dee2e6',
      borderTopWidth: 1,
    },
    nextButton: {
      paddingVertical: 8,
      borderRadius: 30,
      alignItems: 'center',
    },
    nextButtonText: {
      color: '#fff',
      fontSize: 18,
      fontFamily: 'SairaSemiBold',
    },
    teamsContainer: {
      flex: 1,
      alignItems: 'center',
    },
    teamsLogo: {
      width: 80,
      height: 80,
      borderRadius: 30,
      backgroundColor: '#fff',
      resizeMode: 'cover',
      objectFit:'cover'
    },
    teamsLogoContainer: {
      width: 80,
      height: 80,
      borderRadius: 50,
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 4,
      marginBottom:10,
      overflow: 'hidden',
      objectFit:'contain'
    },
    teamName: {
      color: '#fff',
      fontSize: 16,
      fontFamily: 'SairaSemiBold',
      textAlign: 'center',
      flexWrap: 'wrap',
    },
    vsContainer: {
      margin:'auto'
    },
    vsCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 10,
    },
    vsText: {
      color: '#fff',
      fontSize: 14,
      fontFamily: 'SairaSemiBold',
    },
    centeredView: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 22
    },
    modalView: {
      margin: 20,
      backgroundColor: "white",
      borderRadius: 20,
      padding: 35,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2
      },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5
    },
    buttonClose: {
      backgroundColor: "#2196F3",
      borderRadius: 20,
      padding: 10,
      elevation: 2,
      marginTop: 15
    },
    textStyle: {
      color: "white",
      fontFamily: 'SairaSemiBold',
      textAlign: "center"
    },
    dateTimeButtonContainer: {
      flexDirection: 'row',
      gap:10
    },
    dateTimeButton: {
      backgroundColor: '#614092',
      padding: 8,
      paddingVertical:4,
      borderRadius: 5,
    },
    dateTimeButtonText: {
        color: '#fff',
        fontFamily: 'SairaSemiBold',
        fontSize: 13,
    },
    oversContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    iconContainer: {
      position: 'absolute',
      right: 4,
      top: '50%',
      transform: [{ translateY: -10 }],
      pointerEvents: 'none',
    },
    editIcon: {
    },
    inputEditable: {
      backgroundColor: '#F8F9FF',
      borderColor: THEME_COLOR,
      borderWidth: 0.5,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    confirmationModal: {
      backgroundColor: 'white',
      borderRadius: 10,
      padding: 20,
      width: '80%',
      maxWidth: 400,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    confirmationTitle: {
      fontSize: 18,
      fontFamily: 'SairaSemiBold',
      marginBottom: 10,
      color: '#333',
    },
    confirmationText: {
      fontSize: 16,
      color: '#666',
      marginBottom: 16,
      fontFamily:'SairaRegular'
    },
    confirmationButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    confirmButton: {
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 5,
      minWidth: 80,
      alignItems: 'center',
    },
    startButton: {
      borderRadius: 30,
      marginHorizontal: 16,
      marginBottom:10,
      height:40,
      alignItems:'center',
      justifyContent:'center',
      padding:0
    },
    startButtonText: {
      color: '#fff',
      fontSize: 16,
      fontFamily: 'SairaSemiBold',
      textAlign:'center',
      padding:0
    },
    cancelButton: {
      backgroundColor: '#f0f0f0',
    },
    okButton: {
      backgroundColor: '#8542D8',
    },
    buttonText: {
      fontSize: 14,
      color: '#333',
      fontFamily:'SairaRegular'
    },
    okButtonText: {
      color: 'white',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    alignCenter: {
      // justifyContent: 'space-between',
    },
    matchTypeContainerInline: {
      flexDirection: 'row',
      flex: 1,
      justifyContent: 'space-evenly',
    },
    tossButton: {
      flex: 1,
      padding: 12,
      borderRadius: 4,
      borderWidth: 0.5,
      borderColor: '#dee2e6',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginHorizontal: 5,
      backgroundColor: 'white',
    },
    tossButtonSelected: {
      backgroundColor: '#4CAF50',
      borderColor: '#4CAF50',
    },
    tossButtonText: {
      fontSize: 14,
      color: '#000',
      marginRight: 8,
      fontFamily: 'SairaRegular',
    },
    tossButtonTextSelected: {
      color: 'white',
    },
    choiceButton: {
      flex: 1,
      padding: 12,
      borderRadius: 4,
      borderWidth: 0.5,
      borderColor: '#dee2e6',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginHorizontal: 5,
      backgroundColor: 'white',
    },
    choiceButtonSelected: {
      backgroundColor: '#4CAF50',
      borderColor: '#4CAF50',
    },
    choiceButtonText: {
      fontSize: 14,
      color: '#000',
      marginRight: 8,
      fontFamily: 'SairaRegular',
    },
    choiceButtonTextSelected: {
      color: 'white',
    },
    checkIcon: {
      marginLeft: 4,
    },
    teamNameHighlight: {
      color: '#4CAF50',
      fontFamily: 'SairaSemiBold',
    },
    tossResultText: {
      fontSize: 16,
      marginBottom: 8,
      fontFamily: 'SairaRegular',
    },
    optionsContainer: {
    },
    optionButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    matchTypeOptionButton:{
      flexDirection: 'row',
      alignItems: 'center',
      padding: 6,
    },
    optionButtonSelected: {
    },
    checkboxContainer: {
      width: 16,
      height: 16,
      borderRadius: 4,
      backgroundColor: '#e0e0e0',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    checkboxContainerSelected: {
      backgroundColor: '#4CAF50',
    },
    optionText: {
      fontSize: 14,
      color: '#333',
      fontFamily: 'SairaRegular',
    },
    segmentContainer: {
      borderRadius: 8,
    },
    segmentRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
    },
    segmentButton: {
      flex: 1,
      padding:6,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 0.5,
      borderColor:'#614092',
    },
    segmentButtonSelected: {
      backgroundColor: THEME_COLOR,
    },
    segmentButtonText: {
      fontSize: 14,
      color: '#666',
      fontFamily: 'SairaRegular',
    },
    segmentButtonTextSelected: {
      color: '#FFF',
      fontFamily: 'SairaSemiBold',
    },
    sectionLabel: {
      fontSize: 14,
      color: '#444',
      marginBottom: 4,
      fontFamily: 'SairaSemiBold',
    },
    tossWinnerText: {
      fontSize: 14,
      marginBottom: 12,
      fontFamily: 'SairaRegular',
    },
    tossWinnerName: {
      color: 'rgb(40 144 42)',
      fontFamily: 'SairaSemiBold',
    },
  });
  
  const pickerSelectStyles = StyleSheet.create({
    inputIOS: {
      fontSize: 16,
      height: 40,
      paddingHorizontal: 12,
      paddingRight: 36,
      borderWidth: 0.5,
      borderColor: THEME_COLOR,
      borderRadius: 4,
      color: '#000',
      backgroundColor: '#fff',
      fontFamily: 'SairaRegular',
    },
    inputAndroid: {
      fontSize: 14,
      height: 32,
      paddingHorizontal: 8,
      paddingRight: 36,
      borderWidth: 0.5,
      borderColor: THEME_COLOR,
      borderRadius: 4,
      color: '#000',
      backgroundColor: '#fff',
      fontFamily: 'SairaRegular',
      textAlign:'right'
    }
  });

export default SelectUmpire;