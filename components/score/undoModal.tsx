import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import NetworkChecker from '../common/networkChecker';

const { height } = Dimensions.get('window');

const UndoModal = ({ visible, confirmUndo, closeModal, submitRun }: any) => {
  const slideAnim = useRef(new Animated.Value(height)).current;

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
  }, [visible]);

  if (!visible) return null;

  return (
    <TouchableOpacity activeOpacity={1} style={styles.modalOverlay} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
    <NetworkChecker/>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <Animated.View style={[styles.modalContainer, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Undo?</Text>
            <View style={styles.inputRow}>
              <Text style={styles.runsText}>Do you want to undo last ball?</Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.noButton]}
                onPress={closeModal}
              >
                <Text style={styles.noButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.yesButton]}
                onPress={() => {
                    confirmUndo();
                    closeModal();
                  }}
              >
                <LinearGradient
                  colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  <Text style={styles.yesButtonText}>Yes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalContent: {
    alignItems: 'center',
  },
  modalHeader: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: '#981212',
    paddingVertical:10
  },
  inputRow: {
    paddingBottom:10,
    marginBottom: 20,
    borderBottomWidth:1,
    borderBlockColor:'#e9ecef',
    width:'100%',
    flexDirection:'row',
    justifyContent:'center'
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    paddingHorizontal: 10,
    marginRight: 10,
    width: 50,
    textAlign: 'center',
    fontSize: 18,
    fontFamily:'SairaRegular'
  },
  runsText: {
    fontSize: 16,
    color: 'rgb(18, 18, 18)',
    fontFamily:'SairaRegular'
  },
  description: {
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
    fontFamily:'SairaRegular'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal:20,
    paddingBottom:20
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noButton: {
    backgroundColor: '#a0a0a0',
  },
  yesButton: {
    overflow: 'hidden',
  },
  gradientButton: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaSemiBold',
  },
  yesButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaSemiBold',
  },
});

export default UndoModal;