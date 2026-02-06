import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated, Dimensions } from 'react-native';
import ExtraRunWicketModal from './extraRunWicketModal';
import { Ionicons } from '@expo/vector-icons';
import NetworkChecker from '../common/networkChecker';

const { height } = Dimensions.get('window');

const NoBallModal = ({ visible, onClose, onSelectRun , striker , nonStriker , bowler , strikerId , nonStrikerId , strikerOnStrike , strikerData , nonStrikerData, fielders}: any) => {
  const noBallRuns = ['NB+0', 'NB+1', 'NB+2', 'NB+3', 'NB+4', 'NB+5', 'NB+6', 'NB+7', 'NB+8', 'NB+W'];
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [wicketModalVisible, setWicketModalVisible] = useState(false);
  const [batsmanHitBall, setBatsmanHitBall] = useState<boolean>(false);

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
          <Text style={styles.modalTitle}>No Ball (1 Run)</Text>
          <View style={styles.checkboxContainer}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={()=>setBatsmanHitBall(!batsmanHitBall)}
          >
            <View style={[styles.checkboxBox, batsmanHitBall && styles.checkboxBoxSelected]}>
              {batsmanHitBall && 
              <Ionicons name="checkmark" size={18} color="white" />
              }
            </View>
            <Text style={styles.checkboxLabel}>Batsman Hit the ball</Text>
          </TouchableOpacity>
        </View>
          <View style={styles.runsContainer}>
            {noBallRuns.map((run) => {
                if (run === 'NB+W') {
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
                    onPress={() => {
                      onSelectRun(run, '', batsmanHitBall);
                      setBatsmanHitBall(false);
                    }}
                  >
                    <Text style={styles.runButtonText}>{run}</Text>
                  </TouchableOpacity>
                );
              })}
          </View>
          <TouchableOpacity
                style={[styles.closeButton]}
                onPress={() => {
                  onClose();
                  setBatsmanHitBall(false);
                }}  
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
        onClose={() => {
          setWicketModalVisible(false);
          setBatsmanHitBall(false);
        } }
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

          // console.log("dataoffffffffffffff" , data);
          onSelectRun('NB+W', FullData, batsmanHitBall);
          setWicketModalVisible(false);
        } }
        strikerName={striker}
        nonStrikerName={nonStriker}
        bowlerName={bowler}
        nonStrikerId={nonStrikerId}
        strikerId={strikerId}
        modalType="noball"
        batsmenCrossed={false}
        strikerOnStrike={strikerOnStrike}
        batsmanHitBall={batsmanHitBall}
        setBatsmanHitBall={setBatsmanHitBall}
         keeper={undefined}  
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
    fontFamily:'SairaRegular'
  },
  runButtonText: {
    color: '#000',
    textAlign:'center',
    fontFamily:'SairaRegular'
  },
  runButtonTextWicket: {
    color: 'red',
    textAlign:'center',
    fontFamily:'SairaRegular'
  },
  closeButton: {
    borderRadius: 20,
    marginTop: 15,
    width:'100%'
  },
  closeButtonText: {
    color: 'white',
    fontFamily:'SairaSemiBold',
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
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 1,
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

export default NoBallModal;