import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { createPenalty, deletePenalty, listPenalty, updatePenalty } from '@/app/services/service';

interface PenaltyRunsModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (team: { id: any, name: any }, runs: number, reason: any) => void;
  teamA: { id: any, name: any };
  teamB: { id: any, name: any };
  matchId: number;
  inning: number;
  scoring: (value: any) => void;
  onSaveData: () => void;
}

const PenaltyRunsModal: React.FC<PenaltyRunsModalProps> = ({ 
  visible, 
  onClose, 
  onSubmit, 
  teamA, 
  teamB,
  matchId,
  inning,
  scoring,
  onSaveData,
}) => {
  const [selectedTeam, setSelectedTeam] = useState<{ id: any, name: any } | null>(null);
  const [penaltyRuns, setPenaltyRuns] = useState([]);
  const [runs, setRuns] = useState('1');
  const [reason, setReason] = useState('');
  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [editingPenalty, setEditingPenalty] = useState(null);
  const [teamScore, setTeamScore] = useState(0);

  const handleTeamSelection = (team: { id: any, name: any }) => {
    setSelectedTeam(team);
  };

  const handleReasonChange = (text: string) => {
    setReason(text);
    updateSubmitButtonState(selectedTeam, runs, text);
  };

  const handleRunsChange = (text: string) => {
    setRuns(text);
    updateSubmitButtonState(selectedTeam, text, reason);
  };

  const updateSubmitButtonState = (team: any, runsValue: string, reasonText: string) => {
    const isDisabled = !team || !parseInt(runsValue) || reasonText.trim() === '';
    setIsSubmitButtonDisabled(isDisabled);
  };

  const handleEdit = (penalty: any) => {
    setEditingPenalty(penalty);
    setSelectedTeam(penalty.team);
    setRuns(penalty.runs.toString());
    setReason(penalty.reason);
  };

  const handleDelete = async (penaltyId: any) => {
    Alert.alert(
      'Delete Penalty',
      'Are you sure you want to delete this penalty?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            const updatedPenalties = penaltyRuns.filter(p => p.id !== penaltyId);
            await deletePenalty(penaltyId);
            setPenaltyRuns(updatedPenalties);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleSubmit = async () => {
    if (selectedTeam && !isSubmitButtonDisabled && !isLoading) {
      setIsLoading(true);
      try {
        const runsNumber = parseInt(runs);
        
        if (editingPenalty) {
          const updatedPenalties = penaltyRuns.map(p => 
            p.id === editingPenalty.id 
              ? {
                  ...p,
                  team: selectedTeam,
                  runs: runsNumber,
                  reason
                }
              : p
          );

          const data = {
            team_id: selectedTeam.id,
            runs: runsNumber,
            reason,
          };
          scoring((prev: any) => {
            const sum = updatedPenalties.reduce((prev, curr) => (prev + curr.runs), 0);
            const score = prev.split('/');

           const value = `${Number(teamScore) + Number(sum)}/${score[1]}`;
           return value;
          });

          setPenaltyRuns(updatedPenalties);
          setEditingPenalty(null);

          await updatePenalty(editingPenalty.id, data);
          await onSaveData()
        } else {
          const newPenalty = {
            id: Date.now().toString(),
            team: selectedTeam,
            runs: runsNumber,
            reason,
            timestamp: new Date().toISOString(),
            // rowId: Number.MAX_SAFE_INTEGER
          };

          const data = {
            match_id: matchId,
            team_id: selectedTeam.id,
            runs: runsNumber,
            reason,
            inning,
          };

          const {penalty} = await createPenalty(data);
          newPenalty.id = penalty.id;

          const penalties = [...penaltyRuns, newPenalty];
          scoring((prev: any) => {
            const sum = penalties.reduce((prev, curr) => (prev + curr.runs), 0);
            const score = prev.split('/');
            
            return `${Number(teamScore) + Number(sum)}/${score[1]}`;

          });
          setPenaltyRuns(penalties);
        }

        await onSubmit(selectedTeam, parseInt(runs), reason);
        await onSaveData()
        resetModal();
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetModal = () => {
    setSelectedTeam(null);
    setRuns('1');
    setReason('');
    setIsSubmitButtonDisabled(true);
    setEditingPenalty(null);
  };

  const fetchPenalties = async () => {
    const {penalties, teamScore} = await listPenalty(matchId, inning);
    setPenaltyRuns(penalties);
    setTeamScore(teamScore);
  };

  useEffect(() => {
    if (visible) {
      fetchPenalties();
    }
  }, [visible]);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={() => {
        resetModal();
        onClose();
      }}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <View style={styles.modalHeader}>
            <TouchableOpacity style={styles.closeButton} onPress={() => {
              resetModal();
              onClose();
            }}>
              <MaterialIcons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingPenalty ? 'Edit Penalty Run' : 'Add Penalty Run'}
            </Text>
          </View>
          
          <ScrollView style={styles.contentScroll}>
            <View style={styles.formSection}>
              <Text style={styles.label}>Select team which is facing penalty:</Text>
              <View style={styles.teamContainer}>
                <TouchableOpacity
                  style={[
                    styles.teamButton,
                    selectedTeam?.id === teamA.id ? styles.selectedTeam : null,
                  ]}
                  onPress={() => handleTeamSelection(teamA)}
                >
                  <Text style={[
                    styles.teamButtonText, 
                    selectedTeam?.id === teamA.id ? styles.selectedTeamText : null
                  ]}>
                    {teamA.name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.teamButton,
                    selectedTeam?.id === teamB.id ? styles.selectedTeam : null,
                  ]}
                  onPress={() => handleTeamSelection(teamB)}
                >
                  <Text style={[
                    styles.teamButtonText, 
                    selectedTeam?.id === teamB.id ? styles.selectedTeamText : null
                  ]}>
                    {teamB.name}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>How many penalty runs?</Text>
                <TextInput
                  style={styles.input}
                  value={runs}
                  onChangeText={handleRunsChange}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Reason for Penalty</Text>
                <TextInput
                  style={[styles.input, styles.reasonInput]}
                  value={reason}
                  onChangeText={handleReasonChange}
                  placeholder="Enter reason for penalty"
                  multiline
                />
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.button, 
                    styles.submitButton, 
                    isSubmitButtonDisabled ? styles.disabledSubmitButton : null
                  ]}
                  onPress={handleSubmit}
                  disabled={isSubmitButtonDisabled}
                >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={[
                    styles.buttonText, 
                    (isSubmitButtonDisabled || isLoading) ? styles.disabledSubmitButtonText : null
                  ]}>
                    {editingPenalty ? 'Update' : 'Submit'}
                  </Text>
                )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.historySection}>
              <Text style={styles.historyTitle}>Penalty History</Text>
              <ScrollView style={styles.penaltyListScroll} contentContainerStyle={styles.penaltyListContainer}>
                {penaltyRuns.map((penalty) => (
                  <View key={penalty.id} style={styles.penaltyItem}>
                    <View style={styles.penaltyInfo}>
                      <Text style={styles.penaltyTeam}>{penalty.team.name}</Text>
                      <Text style={styles.penaltyRuns}>{penalty.runs} runs</Text>
                      <Text style={styles.penaltyReason}>{penalty.reason}</Text>
                    </View>
                    <View style={styles.penaltyActions}>
                      <TouchableOpacity 
                        onPress={() => handleEdit(penalty)}
                        style={styles.actionButton}
                      >
                        <MaterialIcons name="edit" size={20} color="#614092" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => handleDelete(penalty.id)}
                        style={styles.actionButton}
                      >
                        <MaterialIcons name="delete" size={20} color="#d84315" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};


const styles = StyleSheet.create({
  contentScroll: {
    flex: 1,
    width: '100%',
    padding: 16,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    backgroundColor: 'white',
    width: '100%',
    height: '90%',
    position: 'relative',
    borderTopLeftRadius: 32,
    overflow: 'hidden',
    borderTopRightRadius: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#614092',
  },
  closeButton: {
    padding: 8,
    marginRight: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
    color: '#fff',
    flex: 1,
  },
  formSection: {
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontFamily: 'SairaRegular',
    marginBottom: 4,
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: '#fff',
    marginTop: 4,
  },
  reasonInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    elevation: 2,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'SairaRegular',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  submitButton: {
    backgroundColor: '#614092',
  },
  teamContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 4
  },
  teamButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  teamButtonText: {
    color: '#333',
    fontSize: 14,
    fontFamily: 'SairaRegular',
    textAlign: 'center',
  },
  selectedTeam: {
    backgroundColor: '#614092',
    borderColor: '#614092',
  },
  selectedTeamText: {
    color: 'white',
  },
  disabledSubmitButton: {
    backgroundColor: '#614092',
    opacity: 0.5
  },
  disabledSubmitButtonText: {
    color: '#fff',
  },
  historySection: {
    marginTop: 16,
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    paddingBottom:40
  },
  historyTitle: {
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    marginBottom: 8,
    color: '#614092',
  },
  penaltyListScroll: {
    flex: 1,
  },
  penaltyListContainer: {
    flexGrow: 1,
  },
  penaltyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
    marginBottom: 4,
    borderRadius: 6,
  },
  penaltyInfo: {
    flex: 1,
    marginRight: 8,
  },
  penaltyTeam: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
    color: '#333',
  },
  penaltyRuns: {
    fontSize: 13,
    fontFamily: 'SairaRegular',
    color: '#614092',
  },
  penaltyReason: {
    fontSize: 12,
    fontFamily: 'SairaRegular',
    color: '#666',
    fontStyle: 'italic',
  },
  penaltyActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
});

export default PenaltyRunsModal;