import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomToast from '../common/toaster';
import { UmpiresAndScorers } from '@/app/services/service';
import NetworkChecker from '../common/networkChecker';

type Scorer = {
  id: number;
  name: string;
  image: string;
};

type TabType = 'Scorer 1' | 'Scorer 2';

type SelectedScorers = {
  [key in TabType]: string | null;
};

interface SelectScorerProps {
  visible: boolean;
  onClose: () => void;
  scorersData: Scorer[];
}

const { width } = Dimensions.get('window');
const ANIMATION_DURATION = 300;

const OpenSelectScorer = ({ visible, onClose, scorersData }: SelectScorerProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('Scorer 1');
  const [selectedScorers, setSelectedScorers] = useState<SelectedScorers>({
    'Scorer 1': null,
    'Scorer 2': null,
  });
  const translateX = useRef(new Animated.Value(width)).current;
  const [showModal, setShowModal] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [ScorerData, setScorerData] = useState([]);

    useEffect(() => {
        const fetchUmpires = async () => {
            try {
                const data = await UmpiresAndScorers();
                setScorerData(data.UmpiresandScorers);
            } catch (error) {
                console.error('Failed to fetch umpires:', error);
            }
        };

        fetchUmpires();
    }, []);

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      Animated.timing(translateX, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateX, {
        toValue: width,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start(() => setShowModal(false));
    }
  }, [visible]);

  const selectScorer = (scorerName: string) => {
    setSelectedScorers(prev => ({
      ...prev,
      [activeTab]: scorerName,
    }));
  };

  const renderScorer = ({ item }: { item: Scorer }) => {
    return (
      <TouchableOpacity
        style={styles.umpireItem}
        onPress={() => selectScorer(item.name)}
      >
        <View style={styles.umpireInfo}>
          <View style={styles.avatarPlaceholder}>
            <Image source={{ uri: item.image }} style={styles.avatar} />
          </View>
          <View>
            <Text style={styles.ScorerName}>{item.name}</Text>
          </View>
        </View>
        {selectedScorers[activeTab] === item.name && (
          <Ionicons name="checkmark-circle" size={24} color="green" />
        )}
      </TouchableOpacity>
    );
  };

  const saveSelectedScorers = async () => {
    const { 'Scorer 1': firstScorer, 'Scorer 2': secondScorer } = selectedScorers;

    let errorMessages: string[] = [];

    if (!firstScorer) errorMessages.push('1st Scorer');
    if (!secondScorer) errorMessages.push('2nd Scorer');

    if (errorMessages.length > 0) {
      setToastMessage(`Please select ${errorMessages.join(', ')}`);
      setToastVisible(true);
      return;
    }
    try {
      await AsyncStorage.setItem('selectedScorers', JSON.stringify(selectedScorers));
      onClose();
      setActiveTab('Scorer 1');
    } catch (error) {
      console.error('Failed to save selected scorers:', error);
    }
  };

  const handleNextClick = () => {
    const { 'Scorer 1': firstScorer, 'Scorer 2': secondScorer } = selectedScorers;  
    if (!firstScorer) {
      setActiveTab('Scorer 2');
    }
  
    if (!secondScorer) {
      setToastMessage('Please select at least one scorer before submitting.');
      setToastVisible(true);
    }
  };
  
  const handleSubmitClick = () => {
    const { 'Scorer 1': firstScorer, 'Scorer 2': secondScorer } = selectedScorers;  
    if (!firstScorer && !secondScorer) {
      setToastMessage('Please select at least one scorer before submitting.');
      setToastVisible(true);
      return;
    }  
    saveSelectedScorers();
  };
  
  const showSubmitButton = () => {
    const { 'Scorer 1': firstScorer, 'Scorer 2': secondScorer } = selectedScorers;
    return firstScorer || secondScorer;
  };
  
  const handleClose = () => {
    setActiveTab('Scorer 1');  
    onClose(); 
  };

  return (
    <Modal
      visible={Platform.OS === 'ios' ? visible : showModal}
      animationType={Platform.OS === 'ios' ? 'slide' : 'none'}
      transparent={true}
      onRequestClose={onClose}
    >
    <NetworkChecker/>

    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.modalContent, { transform: [{ translateX }] }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Select Scorers</Text>
        </View>

        <View style={styles.tabContainer}>
          {['Scorer 1', 'Scorer 2'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab as TabType)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={ScorerData}
          renderItem={renderScorer}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.umpireListContainer}
          keyboardShouldPersistTaps="handled"
        />
        <CustomToast
            message={toastMessage}
            visible={toastVisible}
            onHide={() => setToastVisible(false)}
            backgroundColor="#D9534F"
            textColor="#fff"
            borderColor='#D9534F'
          />

        <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={{ width: '100%' }}
          onPress={showSubmitButton() ? handleSubmitClick : handleNextClick} 
        >
          <LinearGradient
            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextButton}
          >
            <Text style={styles.nextButtonText}>
            {showSubmitButton() ? 'Submit' : 'Next'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        </View>
      </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    flex:1,
    backgroundColor:'white'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#614092',
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'SairaBold',
    marginLeft: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#614092',
    paddingBottom: 0,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: 'white',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  tabText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
  },
  activeTabText: {
    color: '#614092',
    fontFamily: 'SairaBold',
  },
  umpireListContainer: {
    padding: 14,
  },
  umpireItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 4,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  umpireInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 30,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#d6d9de',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  ScorerName: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: '#fafafa',
    width: '100%',
  },
  nextButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 30,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'SairaBold',
    textAlign: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#614092',
  },
});

export default OpenSelectScorer;
