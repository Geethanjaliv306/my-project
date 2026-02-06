import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Dimensions, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import NetworkChecker from '../common/networkChecker';

const { height, width } = Dimensions.get('window');

const ManualRunsModal = ({ visible, inputManualRun, setInputManulaRun, closeModal, submitRun }: any) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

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
    <View style={styles.modalOverlay}>
    <NetworkChecker/>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <Animated.View 
           style={[
            styles.modalContainer, 
            { transform: [{ translateY: slideAnim }] },
            keyboardOpen && styles.modalContainerOpen
          ]}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Runs Scored by running</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={inputManualRun}
                onChangeText={setInputManulaRun}
              />
              <Text style={styles.runsText}>Runs</Text>
            </View>

            <Text style={styles.description}>*4 and 6 will not be considered boundaries</Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.noButton]}
                onPress={closeModal}
              >
                <Text style={styles.noButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.yesButton]}
                onPress={submitRun}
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
    </View>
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
  keyboardAvoidingView: {
    width: '100%',
    justifyContent: 'flex-end',
    top:Platform.OS === 'ios' ? 30 : 0,
    position: Platform.OS === 'ios' ? 'relative' : 'relative' 
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: width,
    paddingBottom: Platform.OS === 'ios' ? 30 : 0,
  },
  modalContainerOpen:{
    paddingBottom: Platform.OS === 'ios' ? 50 : 0,
  },
  modalContent: {
    alignItems: 'center',
    padding: 20,
  },
  modalHeader: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    marginBottom: 20,
    color: '#333',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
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
  },
  runsText: {
    fontSize: 16,
    color: '#333',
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
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 25,
    height: 40,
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

export default ManualRunsModal;