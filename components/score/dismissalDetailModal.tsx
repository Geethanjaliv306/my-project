import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput, FlatList, KeyboardAvoidingView, Platform, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ASSESTS_URL } from '@/app/services/service';
import NetworkChecker from '../common/networkChecker';

interface Player {
  id: string;
  name: string;
  image?: string;
}

interface DismissalDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (details: DismissalDetails) => void;
  dismissalType: string;
  fielders: Player[];
  keeper: Player[];
  ThrowingEnd: Player[];
  dismissedPlayers:any
}

interface DismissalDetails {
  fielder?: string;
  directHit: boolean;
  throwingEnd?: string;
  runOutPlayer?: Player;
  runsMade?: number;
  keeper?: string;
  batsmenCrossed: boolean;
  runout : boolean ;
  strikerOrNonstriker : string;
  dismissedPlayers:any
}

const DismissalDetailsModal: React.FC<DismissalDetailsModalProps> = ({ visible,onClose,onConfirm,dismissalType,fielders, striker, nonStriker , strikerOnStrike,dismissedPlayers }:any) => {
  const [activeField, setActiveField] = useState<'fielder' | 'keeper' | 'throwingEnd' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [strikerOrNonstriker, setStrikerOrNonstriker] = useState<string>('');
  // const [strikerOrNonstrikerRetired, setStrikerOrNonstrikerRetired] = useState<string>('');
  const [details, setDetails] = useState<DismissalDetails>({ directHit: false,batsmenCrossed: false , runout : true , strikerOrNonstriker : strikerOrNonstriker });
  const [selectedBatsman,setSelectedBatsman] = useState(null)
  const [isFormValid, setIsFormValid] = useState(false);



  // console.log("strikerOrNonstriker" , strikerOrNonstrikerRetired);
  // console.log("details" , details);


  useEffect(() => {
    if (visible) {
      setDetails({ directHit: false, batsmenCrossed: false , runout : true , strikerOrNonstriker : strikerOrNonstriker});
      setActiveField(null);
      setSearchQuery('');
    }
  }, [visible]);

 

  useEffect(() => {
    // Validation logic based on dismissal type
    const isRunOutValid = details.runOutPlayer !== undefined && details.fielder !== undefined && details.runsMade !== undefined;
    const isCaughtValid = details.fielder !== undefined;
    const isStumpedValid = details.keeper !== undefined;

    switch (dismissalType) {
      case 'Caught':
        setIsFormValid(isCaughtValid);
        break;
      case 'Caught Behind':
      case 'Stumped':
        setIsFormValid(isStumpedValid);
        break;
      case 'Run Out':
        setIsFormValid(isRunOutValid);
        break;
      case 'Retired Hurt':
      case 'Retired Out':
        setIsFormValid(selectedBatsman !== null);
        break;
      default:
        setIsFormValid(true);  // No validation for other types
    }
  }, [details, dismissalType, selectedBatsman]);

  const handleConfirm = () => {
    onConfirm(details , dismissalType, dismissedPlayers);
    // console.log("full details" , details);
    // return;
    // setDetails({ directHit: details.directHit });
    onClose();
    setSelectedBatsman(null);
    setSearchQuery('');
  };

  // const directDismissals = ['Bowled', 'Caught & Bowled', 'Hit Wicket', 'Run Out (Mankaded)'];
  // const retiredDismissals = ['Retired Out', 'Retired Hurt'];

  // useEffect(() => {
  //   if (directDismissals.includes(dismissalType)) {
  //     handleConfirm();
  //   }else if(retiredDismissals.includes(dismissalType)){
  //     handleConfirm()
  //   }
  // }, [dismissalType]);

  const filteredPlayers = fielders.filter((player: { name: string; }) => 
    player?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderFielderSelector = () => (
    <TouchableOpacity
      style={styles.selectorButton}
      onPress={() => {
        // setDetails((prevDetails) => ({
        //   ...prevDetails,
        //   fielder:'Fielder', 
        // }));
        setDetails({ ...details, fielder:'Fielder' , runout: false });

        setActiveField('fielder');
      }}
    >
      <Text style={styles.selectorLabel}>{dismissalType === 'Stumped' || dismissalType === 'Caught Behind' ? 'Select Keeper' : 'Select Fielder'}</Text>
      <View style={styles.selectorValue}>
        <Text style={styles.selectorText}>{details.fielder?.name || 'Select'}</Text>
        {!details.fielder && <Ionicons name="chevron-forward" size={24} color="#888" />}
      </View>
    </TouchableOpacity>
  );
  
  const renderKeeperSelector = () => (
    <TouchableOpacity
      style={styles.selectorButton}
      onPress={() => {
        // setDetails((prevDetails) => ({
        //   ...prevDetails,
        //   
        // }));
        setDetails({ ...details, keeper: 'Keeper' , runout: false});

        setActiveField('keeper');
      }}
    >
    <Text style={styles.selectorLabel}>{dismissalType === 'Stumped' || dismissalType === 'Caught' || dismissalType === 'Caught Behind' ? 'Select Keeper' : 'Select Fielder'}</Text>
      <View style={styles.selectorValue}>
        <Text>{details.keeper?.name || 'Select'}</Text>
        {!details.keeper && <Ionicons name="chevron-forward" size={24} color="#888" />}
      </View>
    </TouchableOpacity>
  );
  
  const renderThrowingEndSelector = () => (
    <TouchableOpacity
      style={styles.selectorButton}
      onPress={() => {
        setDetails({ ...details, throwingEnd: 'throwingEnd' });
        setActiveField('throwingEnd');
      }}
    >
    <Text style={styles.selectorLabel}>{dismissalType === 'Stumped' || dismissalType === 'Caught' || dismissalType === 'Caught Behind' ? 'Select Keeper' : 'Select Fielder'}</Text>
      <View style={styles.selectorValue}>
        <Text>{details.throwingEnd?.name || 'Select'}</Text>
        {!details.throwingEnd && <Ionicons name="chevron-forward" size={24} color="#888" />}
      </View>
    </TouchableOpacity>
  );
  

  const renderDirectHitField = () => {
      return (
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Direct Hit?</Text>
          <View style={styles.radioGroup}>
            {['Yes', 'No'].map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.radioButton,
                  details.directHit === (option === 'Yes') && styles.radioButtonSelected
                ]}
                onPress={() => setDetails({ ...details, directHit: option === 'Yes' })}
              >
                <Text  style={[
                  styles.radioButtonText,
                  details.directHit === (option === 'Yes') && styles.radioButtonSelectedText
                ]}>
                {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
  };

      const renderRetiredPlayerSelector = () => {
        return (
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Who is {dismissalType}?</Text>
            <View style={styles.playerContainer}>
              <TouchableOpacity
                style={[
                  styles.option,
                  selectedBatsman === striker.id && styles.selectedOption
                ]}
                onPress={() => {
                  setSelectedBatsman(striker.id);
                  setDetails({ ...details, runOutPlayer: striker });
                  setStrikerOrNonstriker("Striker");
                  setDetails(prevDetails => ({
                    ...prevDetails,
                    runOutPlayer: striker,
                    strikerOrNonstriker: "Striker" ,
                  }));
                }}
              >
                <Text style={[
                  styles.optionText,
                  selectedBatsman === striker.id && styles.selectedOptionText,
                ]}>
                  {striker.name} ({strikerOnStrike ? "Striker" : "Non-striker"})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.option,
                  selectedBatsman === nonStriker.id && styles.selectedOption
                ]}
                onPress={() => {
                  setSelectedBatsman(nonStriker.id);
                  setDetails({ ...details, runOutPlayer: nonStriker });
                  setStrikerOrNonstriker("Non-striker");
                  setDetails(prevDetails => ({
                    ...prevDetails,
                    runOutPlayer: nonStriker,
                    strikerOrNonstriker: "Non-striker",
                  }));
                }}
              >
              <Text style={[
                styles.optionText,
                selectedBatsman === nonStriker.id && styles.selectedOptionText,
              ]}>
                  {nonStriker.name} ({!strikerOnStrike ? "Striker" : "Non-striker"})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      };
  

    const renderRunOutPlayerSelector = () => {
      return (
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Who is Run out?</Text>
          <View style={styles.playerContainer}>
            <TouchableOpacity
              style={[
                styles.option,
                selectedBatsman === striker.id && styles.selectedOption
              ]}
              onPress={() => {
                setSelectedBatsman(striker.id);
                setDetails({ ...details, runOutPlayer: striker });
                setStrikerOrNonstriker("Striker");
                setDetails(prevDetails => ({
                  ...prevDetails,
                  runOutPlayer: striker,
                  strikerOrNonstriker: "Striker" ,
                }));
              }}
            >
            <Text style={[
              styles.optionText,
              selectedBatsman === striker.id && styles.selectedOptionText,
            ]}>
                {striker.name} ({strikerOnStrike ? "Striker" : "Non-striker"})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.option,
                selectedBatsman === nonStriker.id && styles.selectedOption
              ]}
              onPress={() => {
                setSelectedBatsman(nonStriker.id);
                setDetails({ ...details, runOutPlayer: nonStriker });
                setStrikerOrNonstriker("Non-striker");
                setDetails(prevDetails => ({
                  ...prevDetails,
                  runOutPlayer: nonStriker,
                  strikerOrNonstriker: "Non-striker",
                }));
              }}
            >
            <Text style={[
              styles.optionText,
              selectedBatsman === nonStriker.id && styles.selectedOptionText,
            ]}>
                {nonStriker.name} ({!strikerOnStrike ? "Striker" : "Non-striker"})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    };
  
  

  const renderBatsmenCrossedCheckbox = () => (
    <View style={styles.fieldContainer}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => setDetails({ ...details, batsmenCrossed: !details.batsmenCrossed })}
      >
        <View style={[styles.checkbox, details.batsmenCrossed && styles.checkboxChecked]}>
          {details.batsmenCrossed && <Ionicons name="checkmark" size={20} color="white" />}
        </View>
        <Text style={styles.checkboxLabel}>Batsmen Crossed</Text>
      </TouchableOpacity>
    </View>
  );
  

  const renderRunsMadeSelector = () => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>Runs Made Before Run Out</Text>
      <View style={styles.radioGroup}>
        {[0, 1, 2, 3, 4, 5, 6].map((run) => (
          <TouchableOpacity
            key={run}
            style={[
              styles.radioButton,
              styles.runRadioButton,
              details.runsMade === run && styles.radioButtonSelected
            ]}
            onPress={() => setDetails({ ...details, runsMade: run })}
          >
            <Text style={[
              styles.radioButtonText,
              details.runsMade === run && styles.radioButtonSelectedText
            ]}>
            {run}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPlayerList = () => (
    <>
      <TextInput
        style={styles.searchInput}
        placeholder="Search player..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <FlatList
        data={filteredPlayers}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const isSelected = details[activeField!]?.id === item.id;
          return (
            <TouchableOpacity
              style={[
                styles.playerItem,
                isSelected && styles.playerItemSelected
              ]}
              onPress={() => {
                setDetails({ 
                  ...details, 
                  [activeField!]: item
                });
                setActiveField(null);
                setSearchQuery('');
              }}
            >
              {item.image ? (
                <Image source={{ uri: `${ASSESTS_URL}/player_images/${item.image}` }} style={styles.playerImage} />
              ) : (
                <View style={[styles.playerImage, styles.playerImagePlaceholder]} />
              )}
              <Text style={[
                styles.playerName,
                isSelected && styles.playerNameSelected
              ]}>{item.name}</Text>
              {isSelected && (
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" style={styles.selectedIcon} />
              )}
            </TouchableOpacity>
          );
        }}
      />
    </>
  );
  
  const renderDismissalDetails = () => {
    switch (dismissalType) {
      case 'Caught':
        return renderFielderSelector();
      case 'Caught Behind':
      case 'Stumped':
        return renderKeeperSelector();
      case 'Run Out':
        return (
          <>
            {renderRunOutPlayerSelector()}
            {renderFielderSelector()}
            {/* {renderDirectHitField()} */}
            {/* {renderThrowingEndSelector()} */}
            {renderBatsmenCrossedCheckbox()} 
            {renderRunsMadeSelector()}
          </>
        );
      case 'Retired Hurt':
      case 'Retired Out':
        return renderRetiredPlayerSelector();
      default:
        return null;
    }
  };

  // if (directDismissals.includes(dismissalType)) {
  //   return null;
  // }

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
    <NetworkChecker/>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{dismissalType} Details</Text>

            <TouchableOpacity onPress={()=>{onClose(),setSelectedBatsman(null)}} style={styles.closeButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>
          {activeField ? renderPlayerList() : (
            <>
              <ScrollView>
                {renderDismissalDetails()}
              </ScrollView>
              {/* <TouchableOpacity onPress={handleConfirm} style={styles.confirmButtonContainer}> */}
              <TouchableOpacity 
                onPress={handleConfirm} 
                style={[
                  styles.confirmButtonContainer,
                  !isFormValid && { opacity: 0.5 }  // Dim the button if form is invalid
                ]}
                disabled={!isFormValid}  // Disable the button if form is invalid
                hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
              >
                <LinearGradient
                  colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 15,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  selectorButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  selectorLabel: {
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  selectorText:{
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  selectorValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    padding: 10,
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginBottom: 10,
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical:10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  playerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth:0.1,
    borderColor:'#000'
  },
  playerImagePlaceholder: {
    backgroundColor: '#E0E0E0',
  },
  playerName: {
    fontSize: 14,
    flex: 1,
    fontFamily:'SairaRegular'
  },
  fieldContainer: {
    marginVertical: 15,
  },
  label: {
    fontSize: 14,
    marginBottom: 10,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap:'wrap',
    gap:8
  },
  radioButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 8,
    flex:1,
  },
  radioButtonSelected: {
    backgroundColor: '#614092',
  },
  gradientButton: {
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontFamily:'SairaSemiBold',
    fontSize: 16,
  },
  radioButtonText: {
    fontSize: 12,
    color:'#000',
    fontFamily:'SairaRegular',
    textAlign:'center'
  },
  radioButtonSelectedText:{
    color:'#fff',
    fontSize: 12,
    fontFamily:'SairaRegular',
    textAlign:'center'

  },
  playerRadioButton: {
    width: 'auto',
    height: 60,
    justifyContent: 'center',
  },
  playerRole: {
    fontSize: 12,
    color: '#666',
    fontFamily:'SairaRegular',
  },
  runRadioButton: {
    width: 'auto',
    marginRight: 10,
  },
  confirmButtonContainer:{
    marginTop:20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#614092',
    borderColor: '#614092',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  playerItemSelected: {
    backgroundColor: '#E8F5E9',
  },
  playerNameSelected: {
    fontFamily:'SairaSemiBold',
    color: '#4CAF50',
  },
  selectedIcon: {
    marginLeft: 10,
  },
  playerContainer: {
    flexDirection: 'row',
  },
  option: {
    padding: 10,
    borderRadius: 5,
    flex:1,
    backgroundColor:'#f0f0f0',
    marginRight:10
  },
  selectedOption: {
    backgroundColor: '#614092',
  },
  selectedOptionText: {
    fontSize: 14,
    color:'#fff',
    fontFamily:'SairaRegular',
  },
  optionText: {
    fontSize: 14,
    color:'#000',
    fontFamily:'SairaRegular',

  },
  
});

export default DismissalDetailsModal;
