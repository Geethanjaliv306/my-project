  import React, { useState, useEffect } from 'react';
  import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView, TextInput, Keyboard, KeyboardAvoidingView, TouchableWithoutFeedback, Platform, FlatList, Image } from 'react-native';
  import { LinearGradient } from 'expo-linear-gradient';
  import { Ionicons } from '@expo/vector-icons';
import { ASSESTS_URL } from '@/app/services/service';
import NetworkChecker from '../common/networkChecker';

  type ModalType = 'wide' | 'noball' | 'bye' | 'legbye';

  const dismissalTypes: Record<ModalType, string[]> = {
    wide: ['Stumped', 'Run Out', 'Hit Wicket'],
    noball: ['Run Out'],
    bye: ['Run Out'],
    legbye: ['Run Out'],
  };

  type ExtraRunWicketModalProps = {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: { strikerOrNonstriker: string; selectedBatsmanId: any; selectedBatsman: string; dismissalType: string; runsScored: number , batsmenCrossed: boolean, batsmanHitBall:boolean , selectedKeeper : any , selectedKeeperid : any , NoballOrWideWicket : any , strikerOnStrike : any , details : any, fielder?: any }) => void;
    strikerName: string;
    nonStrikerName: string;
    bowlerName: string;
    modalType: ModalType;
    nonStrikerId: any;
    strikerId: any;
    batsmenCrossed : boolean;
    strikerOnStrike : any ;
    batsmanHitBall: boolean;
    setBatsmanHitBall?: (value:boolean) => void;
    keeper:any; 
    fielder: any[];
  };

  const ExtraRunWicketModal: React.FC<ExtraRunWicketModalProps> = ({
    visible,
    onClose,
    onSubmit,
    strikerName,
    nonStrikerName,
    bowlerName,
    modalType,
    nonStrikerId,
    strikerId,
    strikerOnStrike,
    batsmanHitBall,
    setBatsmanHitBall,
    keeper,
    fielder
  }) => {
    const [selectedBatsman, setSelectedBatsman] = useState<string>('');
    const [dismissalType, setDismissalType] = useState<string>('');
    const [runsScored, setRunsScored] = useState<string>('');
    const [selectedBatsmanId, setSelectedBatsmanId] = useState<number | null>(null);
    const [strikerOrNonstriker, setStrikerOrNonstriker] = useState<string>('');
    const [batsmenCrossed, setBatsmenCrossed] = useState<boolean>(false);
    // const [batsmanHitBall, setBatsmanHitBall] = useState<boolean>(batsmanHitBall || false);
    const [inputFocused, setInputFocused] = useState<boolean>(false);
    const [keyboardVisible, setKeyboardVisible] = useState<boolean>(false);
    const [selectedKeeper, setSelectedKeeper] = useState<string>('');
    const [selectedKeeperid, setSelectedKeeperId] = useState(Number);
    const [showKeeperList, setShowKeeperList] = useState<boolean>(false);
    const [showFielderList, setShowFielderList] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeField, setActiveField] = useState<string | null>(null);
    const [details, setDetails] = useState({ directHit: false,batsmenCrossed: false , runout : true , strikerOrNonstriker : strikerOrNonstriker, fielder: null });


    // Based on strikerOnStrike, determine who is currently on strike
    const currentStrikerName = strikerOnStrike ? strikerName : nonStrikerName;
    const currentNonStrikerName = strikerOnStrike ? nonStrikerName : strikerName;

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


    useEffect(() => {
      if (modalType === 'noball') {
        setDismissalType('Run Out');
      } else {
        setDismissalType('');
      }
    }, [modalType]);  

    const getModalTitle = (): string => {
      switch (modalType) {
        case 'wide':
          return 'Wide Ball Wicket';
        case 'noball':
          return 'No Ball Wicket';
        case 'bye':
          return 'Bye Wicket';
        case 'legbye':
          return 'Leg Bye Wicket';
        default:
          return 'Wicket';
      }
    };

    const filteredPlayers = fielder?.filter(player => 
      player?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  
    const renderFielderSelector = () => (
      <>
        <Text style={styles.fielderSectionTitle}>Select Fielder</Text>
        <TouchableOpacity
          style={styles.selectorButton}
          onPress={() => {
            setDetails({ ...details, fielder: null, runout: false });
            setShowFielderList(true);
          }}
        >
          <Text style={styles.selectorLabel}>Fielder</Text>
          <View style={styles.selectorValue}>
            <Text style={styles.selectorText}>{details.fielder?.name || 'Select'}</Text>
            <Ionicons name="chevron-forward" size={24} color="#888" />
          </View>
        </TouchableOpacity>
      </>
    );

    const renderFielderList = () => (
      <Modal
        transparent={true}
        visible={showFielderList}
        onRequestClose={() => setShowFielderList(false)}
        animationType="slide"
      >
        <View style={styles.centeredView}>
          <View style={styles.keeperModalView}>
            <TouchableOpacity 
              style={styles.keeperbackButton} 
              onPress={() => {
                setShowFielderList(false);
                setSearchQuery('');
              }}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Fielder</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search player..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <FlatList
              data={filteredPlayers}
              keyExtractor={(item) => item.id.toString()}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.keeperItem, details.fielder?.id === item.id && styles.selectedItem]}
                  onPress={() => {
                    setDetails({ ...details, fielder: item });
                    setShowFielderList(false);
                    setSearchQuery('');
                  }}
                >
                  {item.image ?
                    <Image source={{ uri: `${ASSESTS_URL}/player_images/${item.image}` }} style={styles.keeperImage} /> :
                    <View style={[styles.playerImage, styles.playerImagePlaceholder]} />
                  }
                  <View style={styles.keeperInfo}>
                    <Text style={styles.keeperName}>{item.name}</Text>
                    <Text style={styles.keeperRole}>{item.role}</Text>
                  </View>
                  {details.fielder?.id === item.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" style={styles.selectedIcon} />
                  )}
                </TouchableOpacity>
              )}
              style={styles.keeperList}
            />
          </View>
        </View>
      </Modal>
    );

    const isFormValid = () => {
     
      if (dismissalType === 'Stumped' && !selectedKeeper) {
        return false;
      }
      if (dismissalType === 'Run Out') {
        if (!selectedBatsman || !runsScored  || !details.fielder) {
          return false;
        }
      }
      return true;
    };

    const handleSubmit = () => {
      if (isFormValid()) {

        onSubmit({
          selectedBatsmanId,
          batsmenCrossed,
          strikerOrNonstriker,
          strikerOnStrike,
          selectedBatsman,
          dismissalType,
          runsScored: parseInt(runsScored) || 0,
          batsmanHitBall,
          selectedKeeper,
          selectedKeeperid,
          NoballOrWideWicket : "NoballOrWideWicket" ,
          details : details ,
          fielder: details.fielder
        });

        resetForm();
        onClose();
      }
    };

    
    const resetForm = () => {
      setSelectedBatsman('');
      setDismissalType('');
      setRunsScored('');
      setSelectedBatsmanId(null);
      setStrikerOrNonstriker('');
      setBatsmenCrossed(false);
      setBatsmanHitBall(false);
      setSelectedKeeper('');
      setDetails(prev => ({ ...prev, fielder: null }));
      setSearchQuery('');
    };

    const handleClose = () => {
      resetForm();
      onClose();
    };
    

    const renderDismissalTypes = () => (
      <>
        <Text style={styles.dismissalSectionTitle}>Dismissal Type</Text>
        <View style={styles.optionsContainer}>
          {dismissalTypes[modalType].map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.option, dismissalType === type && styles.selectedOption]}
              onPress={() => setDismissalType(type)}
            >
            <Text style={[
              styles.optionText,
              dismissalType === type && styles.selectedOptionText
            ]}>
            {type}
            </Text>
            </TouchableOpacity>
          ))}
        </View>
      </>
    );
    
    const renderKeeperSelector = () => (
      <>
        <Text style={styles.keeperSectionTitle}>Select Keeper</Text>
        <TouchableOpacity
          style={styles.selectorButton}
          onPress={() => setShowKeeperList(true)}
        >
          <Text style={styles.selectorLabel}>Keeper</Text>
          <View style={styles.selectorValue}>
            <Text style={styles.selectorText}>{selectedKeeper || 'Select'}</Text>
            <Ionicons name="chevron-forward" size={24} color="#888" />
          </View>
        </TouchableOpacity>
        <Modal
          transparent={true}
          visible={showKeeperList}
          onRequestClose={() => setShowKeeperList(false)}
          animationType="slide"
        >
          <View style={styles.centeredView}>
            <View style={styles.keeperModalView}>
              <TouchableOpacity style={styles.keeperbackButton} onPress={() => setShowKeeperList(false)} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Ionicons name="arrow-back" size={24} color="black" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Select Keeper</Text>
              <FlatList
                data={keeper}
                keyExtractor={(item) => item.id.toString()}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.keeperItem}
                    onPress={() => {
                      setSelectedKeeper(item.name);
                      setSelectedKeeperId(item.id);
                      setShowKeeperList(false);
                    }}
                  >
                    {item.image ?
                    <Image source={{ uri: `${ASSESTS_URL}/player_images/${item.image}` }} style={styles.keeperImage} /> :
                    <View style={[styles.playerImage, styles.playerImagePlaceholder]} />
                    }
                    <View style={styles.keeperInfo}>
                      <Text style={styles.keeperName}>{item.name}</Text>
                      <Text style={styles.keeperRole}>{item.role}</Text>
                    </View>
                  </TouchableOpacity>
                )}
                style={styles.keeperList}
              />
            </View>
          </View>
        </Modal>
      </>
    );

    const renderWhoGotOut = () => (
      <>
        <Text style={styles.outSectionTitle}>Who got out?</Text>
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={[styles.option, selectedBatsman === strikerName && styles.selectedOption]}
            onPress={() => {
              setSelectedBatsman(strikerName);
              setSelectedBatsmanId(strikerId);
              setStrikerOrNonstriker('Striker');
              setDetails(prevDetails => ({
                ...prevDetails,
                // runOutPlayer: nonStriker,
                strikerOrNonstriker: "Striker",
              }));
            }}
          >
          <Text style={[
            styles.optionText,
            selectedBatsman === strikerName && styles.selectedOptionText
          ]}>
            {strikerName} ({strikerOnStrike ? "Striker" : "Non-striker"})
          </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, selectedBatsman === nonStrikerName && styles.selectedOption]}
            onPress={() => {
              setSelectedBatsman(nonStrikerName);
              setSelectedBatsmanId(nonStrikerId);
              setStrikerOrNonstriker('Non-striker');
              setDetails(prevDetails => ({
                ...prevDetails,
                // runOutPlayer: nonStriker,
                strikerOrNonstriker: "Non-striker",
              }));
            }}
          >
            <Text style={[
              styles.optionText,
              selectedBatsman === nonStrikerName && styles.selectedOptionText
            ]}>
              {nonStrikerName} ({!strikerOnStrike ? "Striker" : "Non-striker"})
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );

    const renderBatsmenCrossed = () => (
      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setBatsmenCrossed(!batsmenCrossed)}
        >
          <View style={[styles.checkboxBox, batsmenCrossed && styles.checkboxBoxSelected]}>
            {batsmenCrossed && 
              <Ionicons name="checkmark" size={20} color="white" />
            }
          </View>
          <Text style={styles.checkboxLabel}>Batsmen Crossed</Text>
        </TouchableOpacity>
      </View>
    );

    const renderHitAndRun = () => (
      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={()=>setBatsmanHitBall(!batsmanHitBall)}
        >
          <View style={[styles.checkboxBox, batsmanHitBall && styles.checkboxBoxSelected]}>
            {batsmanHitBall && 
            <Ionicons name="checkmark" size={20} color="white" />
            }
          </View>
          <Text style={styles.checkboxLabel}>Batsman Hit the ball</Text>
        </TouchableOpacity>
      </View>
    );

    const renderRunsScored = () => (
      <View style={styles.runsScoredContainer}>
        <Text style={styles.runsSectionTitle}>Runs Scored Before Run Out</Text>
        <TextInput
          style={[
            styles.runsInput,
            inputFocused && styles.runsInputFocused
          ]}
          onChangeText={setRunsScored}
          value={runsScored}
          keyboardType="numeric"
          placeholder="Enter runs"
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
        />
      </View>
    );

    const renderContent = () => {
      if (modalType === 'noball') {
        return (
          <>
            {renderDismissalTypes()}
            {renderWhoGotOut()}
            {dismissalType === 'Run Out' && renderFielderSelector()}
            {renderBatsmenCrossed()}
            {renderHitAndRun()}
            {renderRunsScored()}
            {renderFielderList()}
          </>
        );
      }

      return (
        <>
          {renderDismissalTypes()}
          {dismissalType === 'Stumped' && renderKeeperSelector()}
          {dismissalType === 'Run Out' && (
            <>
              {renderWhoGotOut()}
              {renderFielderSelector()}
              {renderBatsmenCrossed()}
              {renderRunsScored()}
              {renderFielderList()}
            </>
          )}
        </>
      );
    };

    return (
      <Modal
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
        animationType="slide"
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.centeredView}
        >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <TouchableOpacity style={styles.backButton} onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{getModalTitle()}</Text>
            <ScrollView style={styles.scrollView}>
              {renderContent()}
            </ScrollView>
             <TouchableOpacity
                style={[styles.submitButton, !isFormValid() && styles.disabledSubmitButton]}
                onPress={handleSubmit}
                disabled={!isFormValid()}
              >
                <LinearGradient
                  colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  <Text style={styles.submitButtonText}>Submit</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
            </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
          <NetworkChecker/>

      </Modal>
    );
  };
const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '100%',
    height: 'auto',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 1,
  },
  keeperbackButton:{
    position: 'absolute',
    top:24,
    left: 20,
    zIndex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    marginBottom: 10,
    textAlign: 'center',
  },
  scrollView: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  dismissalSectionTitle:{
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  fielderSectionTitle:{
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  outSectionTitle:{
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  runsSectionTitle:{
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  keeperSectionTitle:{
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginVertical:10
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  option: {
    backgroundColor: '#F0F0F0',
    padding: 8,
    borderRadius: 4,
    marginBottom: 4,
    flex:1,
    marginHorizontal:4
  },
  selectedOption: {
    backgroundColor: '#614092',
  },
  optionText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#000',
    fontFamily:'SairaRegular'
  },
  selectedOptionText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 14,
  },
  submitButton: {
    borderRadius: 20,
    marginTop: 20,
    width: '100%',
  },
  submitButtonText: {
    color: 'white',
    fontFamily:'SairaSemiBold',
    textAlign: 'center',
    fontSize: 18,
  },
  gradientButton: {
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 30,
  },
  runsScoredContainer: {
    width: '100%',
  },
  runsInput: {
    borderWidth: 0.5,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    fontSize: 14,
    width: '100%',
    backgroundColor: '#F0F0F0',
    paddingVertical:5
  },
  runsInputFocused: {
    borderColor: '#9D3ADF',
    backgroundColor: 'white',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderWidth: 0.5,
    borderColor: '#888',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxSelected: {
    backgroundColor: '#614092',
    borderColor: '#614092',
  },
  checkboxTick: {
    color: '#fff',
    fontSize: 16,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  selectorButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    marginBottom:10
  },
  selectorLabel: {
    fontSize: 14,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  selectorText:{
    fontSize: 14,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  selectorValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  keeperList: {
    width: '100%',
  },
  keeperItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.4,
    borderBottomColor: '#E0E0E0',
  },
  keeperImage: {
    width: 40,
    height: 40,
    borderWidth:0.5,
    borderRadius: 25,
    marginRight: 15,
    borderColor: '#E0E0E0',
  },
  keeperInfo: {
    flex: 1,
  },
  keeperName: {
    fontSize: 14,
    fontFamily:'SairaSemiBold',
  },
  keeperRole: {
    fontSize: 12,
    color: '#666',
    fontFamily:'SairaRegular'
  },
  playerImage: {
    width: 40,
    height: 40,
    borderWidth:0.5,
    borderRadius: 25,
    marginRight: 15,
    borderColor: '#E0E0E0',
  },
  playerImagePlaceholder: {
    backgroundColor: '#E0E0E0',
  },
  keeperModalView:{
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '100%',
    height: '90%',
  },
  disabledSubmitButton: {
    opacity: 0.5, // Reduces the opacity to give a disabled look
  },
  searchInput: {
    height: 40,
    borderWidth: 0.5,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: '#fff',
    width:"100%"
  },
  selectedItem: {
    backgroundColor: '#f0f0f0',
  },
  selectedIcon: {
    position: 'absolute',
    right: 12,
  },
});

export default ExtraRunWicketModal;
