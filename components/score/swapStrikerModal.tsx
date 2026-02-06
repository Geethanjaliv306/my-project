import { LinearGradient } from "expo-linear-gradient";
import { Modal, TouchableOpacity, View, Text, StyleSheet } from "react-native"
import NetworkChecker from "../common/networkChecker";

const SwapStrikerModal = ({ visible, closeModal, confirmSwap }:any) => {
    return (
        <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        >
        <NetworkChecker/>

        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Swap Batsmen</Text>
            <Text style={styles.modalText}>
                Do you want to swap the striker and non-striker?
            </Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.noButton]}
                onPress={closeModal}
              >
                <Text style={styles.noButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.yesButton]}
                onPress={confirmSwap}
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
        </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
      },
      modalContent: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        width: '80%',
        alignItems: 'center',
      },
      modalTitle: {
        fontSize: 18,
        fontFamily:'SairaSemiBold',
        marginBottom: 10,
      },
      modalText: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily:'SairaRegular'
      },
      modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
      },
      modalButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        minWidth: 100,
        alignItems: 'center',
      },
      modalButtonNo: {
        backgroundColor: '#f44336',
      },
      modalButtonYes: {
        backgroundColor: '#4CAF50',
      },
      modalButtonText: {
        color: 'white',
        fontFamily:'SairaSemiBold',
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
})

export default SwapStrikerModal;