import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated, Dimensions } from 'react-native';
import ExtraRunWicketModal from './extraRunWicketModal';
import { Ionicons } from '@expo/vector-icons';
import NetworkChecker from '../common/networkChecker';

const { height } = Dimensions.get('window');

const WideballModal = ({ visible, onClose, onSelectRun , striker , nonStriker , bowler , strikerId , nonStrikerId , strikerOnStrike, fielders , strikerData , nonStrikerData}: any) => {
  const wideRuns = ['WD+0', 'WD+1', 'WD+2', 'WD+3', 'WD+4', 'WD+5', 'WD+6', 'WD+7', 'WD+8', 'WD+W'];
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [wicketModalVisible, setWicketModalVisible] = useState(false);
  // const [batsmanHitBall, setBatsmanHitBall] = useState<boolean>(false);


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

  const handleWDW = () => {
    setWicketModalVisible(true);
    onClose();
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
          <Text style={styles.modalTitle}>Wide Ball (1 Run)</Text>
          <View style={styles.checkboxContainer}>
          
        </View>
          <View style={styles.runsContainer}>
            {wideRuns.map((run) => {
                if (run === 'WD+W') {
                  return (
                    <TouchableOpacity
                      key={run}
                      style={styles.runButton}
                      onPress={handleWDW}
                    >
                      <Text style={styles.runButtonTextWicket}>{run}</Text>
                    </TouchableOpacity>
                  );
                }
                return (
                  <TouchableOpacity
                    key={run}
                    style={styles.runButton}
                    // onPress={() => onSelectRun(run , batsmanHitBall)}
                    onPress={() => {
                      onSelectRun(run);
                    }}
                  >
                    <Text style={styles.runButtonText}>{run}</Text>
                  </TouchableOpacity>
                );
              })}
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
        // onClose={() => setWicketModalVisible(false)}
        onClose={() => {
          setWicketModalVisible(false);
        }}
        onSubmit={(data) => {
          const selectedData = data.strikerOrNonstriker === 'Non-striker' 
            ? nonStrikerData 
            : strikerData;
        
          const FullData = {
            ...data,
            Striker: strikerData, 
            NonStriker: nonStrikerData,
            SelectedBatter: selectedData
          };
        
          onSelectRun('WD+W', FullData, null);
          setWicketModalVisible(false);
        }}
        strikerName={striker}
        nonStrikerName={nonStriker}
        bowlerName={bowler}
        nonStrikerId={nonStrikerId}
        strikerId={strikerId}
        modalType="wide" 
        batsmenCrossed={false} 
        strikerOnStrike = {strikerOnStrike}
        batsmanHitBall={false}
        setBatsmanHitBall={() => {}}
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
    alignItems: 'center',
    width: '100%',
    paddingVertical:25,
    paddingHorizontal:10,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    marginBottom: 15,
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
    borderRadius: 5,
    width:100,
  },
  runButtonText: {
    color: '#000',
    textAlign:'center',
    fontFamily:'SairaRegular'
  },
  runButtonTextWicket: {
    color: 'red',
    textAlign:'center',
    fontFamily:'SairasemiBold'
  },
  closeButton: {
    borderRadius: 20,
    marginTop: 15,
    width:'100%'
  },
  closeButtonText: {
    color: 'white',
    fontFamily:'SairaBold',
    textAlign: 'center',
    fontSize:16
  },
  gradientButton: {
    borderRadius: 30,
    overflow: 'hidden',
    width:'90%',
    marginHorizontal:'auto',
    paddingVertical:10
  }, 
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 11,
    display: 'none',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#888',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkboxTick: {
    color: '#fff',
    fontSize: 16,
    fontFamily:'SairaRegular'
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    fontFamily:'SairaRegular'
  },
});

export default WideballModal;