import { getDlsParScore } from '@/app/services/service';
import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Pressable
} from 'react-native';

interface DLSMethodModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyDLS: (overs: string, target: string , remainingOvers : any , changedOvers : any , isSecondInnings: any) => void;
  onApplyVJD: () => void;
  score : any ,
  overs : any,
  matchid : any,
  isSecondInnings : any
}

const DLSMethodModal: React.FC<DLSMethodModalProps> = ({
  visible,
  onClose,
  onApplyDLS,
  onApplyVJD,
  score ,
  overs ,
  matchid,
  isSecondInnings,
}) => {
  const [oversLost, setOversLost] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'DLS' | 'VJD'>('DLS');
  const [showCalculateButton, setShowCalculateButton] = useState(false);
  const [showTarget, setShowTarget] = useState(false);
  const [DLSTarget, setDLSTarget] = useState('');
  const [DLSovers, setDLSovers] = useState(0);
  const [dlsFullTarget, setDlsTaregtRuns] = useState('');
  const [remainingOvers, setRemainingOvers] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [changedOvers , setchangedovers] = useState('');

  const handleCalculate = async () => {
    setErrorMessage(''); // Clear any existing error messages
    if (selectedMethod === 'DLS') {
      try {
        const response = await getDlsParScore(matchid, oversLost, score, overs);
        console.log("Response of DLS", response);


        // Validation check
        if (response.data.revised_overs >= response.data.initial_overs) {
          setErrorMessage('Revised overs must be less than initial overs. Please check the input values.');
          setShowTarget(false);
          return;

        } else if(response.data.message == 'First innings data not found'){ 
          console.warn("firstinnings")
          const [oversFacedFull, oversFacedBalls] = overs.split('/')[0].split('.').map(Number);
          const [fullOvers] = overs.split('/')[1].split('.').map(Number); 
          const totalBallsFaced = oversFacedFull * 6 + (oversFacedBalls || 0);
          const totalBallsInFullOvers = fullOvers * 6; 
          const ballsLost = parseFloat(oversLost) * 6; 
          const remainingBalls = totalBallsInFullOvers - totalBallsFaced - ballsLost; 
          const remainingOvers = Math.floor(remainingBalls / 6); 
          const remainingBallsOnly = remainingBalls % 6; 
          const changedOvers = `${remainingOvers}.${remainingBallsOnly}`;

          setchangedovers(changedOvers)
          const DlsTargetText = `Revised overs applied: ${changedOvers}. Click OK to confirm and proceed.`;
          setDLSTarget(DlsTargetText);
          setShowTarget(true);

        } else {
          console.warn('secondinnings')
          const DlsTarget = response.data.target;
          const remainingOversB = parseFloat(response.data.remaining_overs);
          const formattedOvers = convertToOversAndBalls(remainingOversB);

          const oversDisplay = formattedOvers;
      
          const DlsTargetText = `DLS Target: ${DlsTarget} in ${oversDisplay}`;
          setDLSTarget(DlsTargetText);
          const DlsOvers = response.data.initial_overs - response.data.revised_overs;
          setDLSovers(DlsOvers);
          setDlsTaregtRuns(DlsTarget);
          setRemainingOvers(response.data.remaining_overs);
          setShowTarget(true);
      }
       

      } catch (error) {
        console.log("Error", error);
        setErrorMessage('In valid detail. Please try again.');
        setShowTarget(false);
      }
    } else {
      onApplyVJD();
    }
  };

  const handleOversChange = (text: string) => {
    setOversLost(text);
    setShowCalculateButton(text.length > 0);
    setShowTarget(false);
  };

  const convertToOversAndBalls = (remainingOvers: string | number) => {

    const [wholeOvers, decimalPart = 0] = remainingOvers.toString().split('.').map(Number);
    const ballsFromDecimal = Math.floor(decimalPart);

    if (wholeOvers === 0 && ballsFromDecimal === 0) {
        return "0 balls";
    } else if (wholeOvers === 0) {
        return `${ballsFromDecimal} balls`;
    } else if (ballsFromDecimal === 0) {
        return `${wholeOvers} over${wholeOvers > 1 ? 's' : ''}`;
    } else {
        return `${wholeOvers} over${wholeOvers > 1 ? 's' : ''} and ${ballsFromDecimal} balls`;
    }
};

  
    
  const handleApply =() => {
    setOversLost('');
    onApplyDLS(DLSovers.toString() , dlsFullTarget , remainingOvers , changedOvers , isSecondInnings);
    setShowCalculateButton(false);
    setShowTarget(false);
    setDLSTarget('');
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Revise Target (Second Innings)</Text>
          
          <TouchableOpacity 
            style={[
              styles.methodButton,
              selectedMethod === 'DLS' && styles.selectedMethod
            ]}
            onPress={() => setSelectedMethod('DLS')}
          >
            <View style={styles.radioButton}>
              {selectedMethod === 'DLS' && <View style={styles.radioButtonSelected} />}
            </View>
            <View style={styles.methodTextContainer}>
              <Text style={styles.methodText}>Apply in-built DLS method</Text>
              <Text style={styles.subText}>*Based on DLS 5.0</Text>
            </View>
          </TouchableOpacity>

          {selectedMethod === 'DLS' && (
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Enter overs lost for this innings.</Text>
              <TextInput
                style={styles.input}
                value={oversLost}
                onChangeText={handleOversChange}
                keyboardType="decimal-pad"
                placeholder="Enter overs"
              />
              {errorMessage !== '' && (
                <Text style={styles.errorText}>{errorMessage}</Text>
              )}
              {showCalculateButton && (
                <TouchableOpacity 
                  style={styles.calculateButton}
                  onPress={handleCalculate} // Ensure handleCalculate handles both scenarios
                >
                  <Text style={styles.calculateButtonText}>
                    {isSecondInnings ? 'Calculate' : 'Apply'}
                  </Text>
                </TouchableOpacity>
              )}
              {showTarget && (
                <View style={styles.targetContainer}>
                  <Text style={styles.targetText}>
                    {DLSTarget}
                  </Text>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity 
            style={[
              styles.VJDoption ,
              styles.methodButton,
              selectedMethod === 'VJD' && styles.selectedMethod
            ]}
            onPress={() => setSelectedMethod('VJD')}
          >
            <View style={styles.radioButton}>
              {selectedMethod === 'VJD' && <View style={styles.radioButtonSelected} />}
            </View>
            <Text style={styles.methodText}>Apply VJD or any other method</Text>
          </TouchableOpacity>

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.button} 
              onPress={onClose}
            >
              <Text style={styles.buttonText}>CANCEL</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.okButton]}
              onPress={()=>handleApply()}
              disabled={selectedMethod === 'DLS' && (!oversLost || errorMessage !== '')}
            >
              <Text style={[styles.buttonText, styles.okButtonText]}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center'
    },
     errorText: {
    color: '#f44336',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 4,
    fontWeight: '500'
  },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: 8,
      padding: 20,
      width: '90%',
      maxWidth: 400
    },
    title: {
      fontSize: 18,
      fontWeight: '500',
      color: 'rgb(97, 64, 146)',
      marginBottom: 20
    },
    methodButton: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      marginVertical: 5,
      borderRadius: 4
    },
    selectedMethod: {
      backgroundColor: '#f5f5f5'
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: 'rgb(97, 64, 146)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10
    },
    radioButtonSelected: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: 'rgb(97, 64, 146)'
    },
    methodTextContainer: {
      flex: 1
    },
    methodText: {
      fontSize: 14,
      color: '#333'
    },
    VJDoption:{
      display: 'none',
    },
    subText: {
      fontSize: 10,
      color: '#666',
      marginTop: 2
    },
    inputContainer: {
      marginLeft: 30,
      marginVertical: 10
    },
    inputLabel: {
      fontSize: 14,
      color: '#666',
      marginBottom: 5
    },
    input: {
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 4,
      padding: 8,
      fontSize: 15
    },
    calculateButton: {
        backgroundColor: 'rgb(97, 64, 146)',
        padding: 10,
        borderRadius: 4,
        marginTop: 10,
        alignSelf: 'flex-start'
      },
      calculateButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500'
      },
      targetContainer: {
        marginTop: 10,
        padding: 10,
        backgroundColor: '#f5f5f5',
        borderRadius: 4
      },
      targetText: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500'
      },
    buttonContainer: {
      marginTop: 20,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 15
    },
    button: {
      paddingVertical: 10,
      paddingHorizontal: 20,
    },
    buttonText: {
      fontSize: 13,
      color: '#666',
      fontWeight: '500'
    },
    okButton: {
      backgroundColor: 'rgba(244, 67, 54, 1.00)',
      borderRadius: 4,
    },
    okButtonText: {
      color: 'white'
    },  
  });

export default DLSMethodModal;