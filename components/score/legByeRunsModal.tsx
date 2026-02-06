import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ExtraRunWicketModal from './extraRunWicketModal';
import NetworkChecker from '../common/networkChecker';

const { height } = Dimensions.get('window');

type LegByeRunsModalProps = {
  visible: boolean;
  onClose: () => void;
  onSelectRun: (run: string, wicketData?: any) => void;
  strikerName: string;
  nonStrikerName: string;
  bowlerName: string;
  strikerData : any ;
  nonStrikerData : any ;
  strikerOnStrike : any;
  strikerId : any;
  nonStrikerId : any;
  fielders : any
};


const LegByeRunsModal: React.FC<LegByeRunsModalProps> = ({
  visible,
  onClose,
  onSelectRun,
  strikerName,
  nonStrikerName,
  bowlerName,
  strikerData,
  nonStrikerData,
  strikerOnStrike,
  strikerId,
  nonStrikerId,
  fielders

}) => {
  const legByeRuns = ['LB+1', 'LB+2', 'LB+3', 'LB+4', 'LB+5', 'LB+6', 'LB+7', 'LB+8', 'LB+W'];
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [wicketModalVisible, setWicketModalVisible] = useState(false);
  const [legByeRunsModalVisible, setLegByeRunsModalVisible] = useState(visible);

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleLBW = (run : any) => {
    onClose()
    setWicketModalVisible(true);
  };

  const handleBackFromWicketModal = () => {
    setWicketModalVisible(false);
  };

  return (
    <>
      <Modal
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
        animationType="none"
      >
      <NetworkChecker/>

        <View style={styles.centeredView}>
          <Animated.View
            style={[
              styles.modalView,
              {
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.modalTitle}>Leg Bye Runs</Text>
            <View style={styles.runsContainer}>
              {legByeRuns.map((run) => (
                <TouchableOpacity
                  key={run}
                  style={styles.runButton}
                  onPress={() => {
                    if (run === 'LB+W') {
                      handleLBW(run);
                    } else {
                      onSelectRun(run);
                      onClose();
                    }
                  }}
                >
                  <Text  style={[styles.runButtonText, run === 'LB+W' && styles.redText]}>{run}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.closeButton]}
              onPress={onClose}
            >
              <LinearGradient
                colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
      <ExtraRunWicketModal
        visible={wicketModalVisible}
        onClose={handleBackFromWicketModal}
        onSubmit={(data) => {

          const selectedData = data.strikerOrNonstriker === 'Non-striker' 
            ? nonStrikerData 
            : strikerData;

          const FullData = {
            ...data,
            Striker: strikerData,
            NonStriker: nonStrikerData,
            SelectedBatter: selectedData,
          };

          onSelectRun('LB+W', FullData);
          setWicketModalVisible(false);
          onClose();
        } }
        strikerName={strikerName}
        nonStrikerName={nonStrikerName}
        bowlerName={bowlerName}
        modalType="legbye"
        nonStrikerId={nonStrikerId}
        strikerId={strikerId}
        batsmenCrossed={false}
        strikerOnStrike = {strikerOnStrike}
        batsmanHitBall={true}
        setBatsmanHitBall={() => { } } 
        keeper={fielders}
        fielder={fielders}
         />
    </>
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
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '100%',
  },
  modalTitle: {
    fontSize: 24,
    fontFamily:'SairaSemiBold',
    marginBottom: 20,
    textAlign: 'center',
  },
  runsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  runButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    margin: 5,
    borderRadius: 4,
    width: '30%',
  },
  runButtonText: {
    color: '#000',
    textAlign: 'center',
    fontSize: 16,
    fontFamily:'SairaRegular'
  },
  closeButton: {
    borderRadius: 20,
    marginTop: 20,
    width: '100%',
  },
  closeButtonText: {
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
  redText:{
    color: 'red',
  }
});

export default LegByeRunsModal;
