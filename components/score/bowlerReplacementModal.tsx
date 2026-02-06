import React from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import NetworkChecker from '../common/networkChecker';

interface BowlerReplacementModalProps {
    visible: boolean;
    onClose: () => void;
    onReplace: () => void;  
    currentBowler: string;
  }

const BowlerReplacementModal: React.FC<BowlerReplacementModalProps> = ({
  visible, 
  onClose, 
  onReplace,
  currentBowler
}) => {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="slide"
      statusBarTranslucent={true}
    >
    <NetworkChecker/>

      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.iconContainer}>
            <Feather name="alert-circle" size={45} color="rgb(226 15 15)" />
          </View>
          
          <Text style={styles.titleText}>Bowler Replacement</Text>
          
          <Text style={styles.descriptionText}>
            {`Is ${currentBowler} injured or unable to continue bowling?`}
          </Text>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]} 
              onPress={onClose}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Text style={styles.buttonTextCancel}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.confirmButton]} 
              onPress={onReplace}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Text style={styles.buttonTextConfirm}>Replace</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  iconContainer: {
    marginBottom: 15,
    padding: 15,
    borderRadius: 50,
    backgroundColor: 'rgba(255,107,107,0.1)'
  },
  titleText: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    marginBottom: 10,
    color: '#333'
  },
  descriptionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    paddingHorizontal: 10,
    fontFamily:'SairaRegular'
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%'
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center'
  },
  cancelButton: {
    backgroundColor: '#f0f0f0'
  },
  confirmButton: {
    backgroundColor: 'rgb(96 52 161)'
  },
  buttonTextCancel: {
    color: '#333',
    fontFamily:'SairaSemiBold'
  },
  buttonTextConfirm: {
    color: 'white',
    fontFamily:'SairaSemiBold'
  }
});

export default BowlerReplacementModal;