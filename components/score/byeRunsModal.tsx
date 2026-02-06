import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ExtraRunWicketModal from './extraRunWicketModal';
import NetworkChecker from '../common/networkChecker';

const { height } = Dimensions.get('window');

type ByeRunsModalProps = {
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


const ByeRunsModal: React.FC<ByeRunsModalProps> = ({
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
  const byeRuns = ['B+1', 'B+2', 'B+3', 'B+4', 'B+5', 'B+6', 'B+7', 'B+8', 'B+W'];
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [wicketModalVisible, setWicketModalVisible] = useState(false);
  const [byeRunsModalVisible, setByeRunsModalVisible] = useState(visible);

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

  // useEffect(() => {
  //   setByeRunsModalVisible(visible);
  // }, [visible])

  const handleBW = (run : any) => {
    // onSelectRun(run, '');
    onClose()
    setWicketModalVisible(true);
  };

  // const handleWicketSubmit = (data: { selectedBatsman: string; dismissalType: string; runsScored: number , runType :any }) => {
  //   onSelectRun(`B+${data.runsScored}`, data);
  //   setWicketModalVisible(false);
  //   onClose();
  // };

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
            <Text style={styles.modalTitle}>Bye Runs</Text>
            <View style={styles.runsContainer}>
              {byeRuns.map((run) => (
                <TouchableOpacity
                  key={run}
                  style={styles.runButton}
                  onPress={() => run === 'B+W' ? handleBW(run) : onSelectRun(run)}
                >
                  <Text  style={[styles.runButtonText, run === 'B+W' && styles.redText]}>{run}</Text>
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
        // onSubmit={handleWicketSubmit}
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

          onSelectRun('B+W', FullData);
          setWicketModalVisible(false);
          onClose();
        } }
        strikerName={strikerName}
        nonStrikerName={nonStrikerName}
        bowlerName={bowlerName}
        modalType="bye"
        nonStrikerId={nonStrikerId}
        strikerId={strikerId}
        batsmenCrossed={false}
        strikerOnStrike = {strikerOnStrike}
        batsmanHitBall={false}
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

export default ByeRunsModal;