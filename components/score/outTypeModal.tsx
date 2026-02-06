import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import NetworkChecker from '../common/networkChecker';

const lightGrayColor = '#F5F5F5';

const outTypes = [
  { name: 'Bowled', icon: require('../../assets/images/out-type/bowled.png'), color: lightGrayColor },
  { name: 'Caught', icon: require('../../assets/images/out-type/cricket-catch.png'), color: lightGrayColor },
  { name: 'Caught Behind', icon: require('../../assets/images/out-type/lbw.png'), color: lightGrayColor },
  { name: 'Caught & Bowled', icon: require('../../assets/images/out-type/runout.png'), color: lightGrayColor },
  { name: 'Run Out', icon: require('../../assets/images/out-type/cricket-catch.png'), color: lightGrayColor },
  { name: 'LBW', icon: require('../../assets/images/out-type/lbw.png'), color: lightGrayColor },
  { name: 'Stumped', icon: require('../../assets/images/out-type/bowled.png'), color: lightGrayColor },
  { name: 'Retired Hurt', icon: require('../../assets/images/out-type/runout.png'), color: lightGrayColor },
  { name: 'Run Out (Mankaded)', icon: require('../../assets/images/out-type/cricket-catch.png'), color: lightGrayColor },
  { name: 'Hit Wicket', icon: require('../../assets/images/out-type/lbw.png'), color: lightGrayColor },
  { name: 'Retired Out', icon: require('../../assets/images/out-type/cricket-catch.png'), color: lightGrayColor },
];

const OutTypeModal = ({ visible, onClose, onSelectOutType }: any) => {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
      <NetworkChecker/>

        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Out Type</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.outTypesContainer}>
              {outTypes.map((type, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.outTypeItem, { backgroundColor: type.color }]}
                  onPress={() => onSelectOutType(type.name)}
                >
                  <Image source={type.icon} style={styles.outTypeIcon} />
                  <Text style={styles.outTypeName}>{type.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 15,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 5,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0', 
  },
  modalTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  outTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  outTypeItem: {
    width: '31%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    borderRadius: 12,
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  outTypeIcon: {
    width: 40,
    height: 40,
    marginBottom: 8,
  },
  outTypeName: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily:'SairaSemiBold',
    color: '#333',
  },
});

export default OutTypeModal;