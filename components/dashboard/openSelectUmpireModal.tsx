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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from "@expo/vector-icons";
import CustomToast, { toastConfig } from '../common/toaster';
import { UmpiresAndScorers } from '@/app/services/service';
import PrimaryToast from 'react-native-toast-message';
import NetworkChecker from '../common/networkChecker';



type Umpire = {
  id: number;
  name: string;
  image: string;
};

type TabType = '1st Umpire' | '2nd Umpire' | '3rd Umpire';

type SelectedUmpires = {
  [key in TabType]: string | null;
};

interface SelectUmpiresProps {
  visible: boolean;
  onClose: () => void;
  umpiresData: Umpire[];
}

const { width } = Dimensions.get('window');
const ANIMATION_DURATION = 300;


const OpenSelectUmpire = ({ visible, onClose }: SelectUmpiresProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('1st Umpire');
  const [selectedUmpires, setSelectedUmpires] = useState<SelectedUmpires>({
    '1st Umpire': null,
    '2nd Umpire': null,
    '3rd Umpire': null,
  });
  const translateX = useRef(new Animated.Value(width)).current;
  const [showModal, setShowModal] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [umpiresData, setUmpiresData] = useState([]);

    useEffect(() => {
        const fetchUmpires = async () => {
            try {
                const data = await UmpiresAndScorers();
                setUmpiresData(data.UmpiresandScorers);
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

  const selectUmpire = (umpireName: string) => {
    setSelectedUmpires(prev => ({
      ...prev,
      [activeTab]: umpireName,
    }));
  };

  const renderUmpire = ({ item }: { item: Umpire }) => {
    return (
      <TouchableOpacity
        style={styles.umpireItem}
        onPress={() => selectUmpire(item.name)}
      >
        <View style={styles.umpireInfo}>
          <View style={styles.avatarPlaceholder}>
            <Image source={{ uri: item.image }} style={styles.avatar} />
          </View>
          <View>
            <Text style={styles.umpireName}>{item.name}</Text>
          </View>
        </View>
        {selectedUmpires[activeTab] === item.name && (
          <Ionicons name="checkmark-circle" size={24} color="green" />
        )}
      </TouchableOpacity>
    );
  };

 
  const handleNext = async () => {
      const { '1st Umpire': firstUmpire, '2nd Umpire': secondUmpire, '3rd Umpire': thirdUmpire } = selectedUmpires;

      let errorMessages: string[] = [];

      if (activeTab === '1st Umpire') {
        setActiveTab('2nd Umpire');
      } else if (activeTab === '2nd Umpire') {
        setActiveTab('3rd Umpire');
      }else if(activeTab === '3rd Umpire'){
        if(!thirdUmpire || !secondUmpire || !firstUmpire){
          PrimaryToast.show({
            type: 'error',
            text1: 'Please select umpires before submitting.',
            text1Style: {
              textAlign: 'center',
            },
            onPress() {
              PrimaryToast.hide();
            },
          });
          return;
        }
      }
      if (!firstUmpire || !secondUmpire || !thirdUmpire) {
        PrimaryToast.show({
          type: 'error',
          text1: 'Please select umpires before submitting.',
          text1Style: {
            textAlign: 'center',
          },
          onPress() {
            PrimaryToast.hide();
          },
        });
        return;
      }
      try {
        await AsyncStorage.setItem('selectedUmpires', JSON.stringify(selectedUmpires));
        onClose();
      } catch (error) {
        console.error('Failed to save umpires:', error);
      }
      
    };


    const handleClose = () => {
      setActiveTab('1st Umpire');  
      onClose(); 
    };


  useEffect(() => {
    setShowModal(visible);
  }, [visible]);

  const isAnyUmpireSelected = Object.values(selectedUmpires).some(umpire => umpire !== null);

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
          <Text style={styles.title}>Select Umpires</Text>
        </View>

        <View style={styles.tabContainer}>
          {['1st Umpire', '2nd Umpire', '3rd Umpire'].map((tab) => (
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
          data={umpiresData}
          renderItem={renderUmpire}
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

        <TouchableOpacity style={styles.buttonContainer} onPress={handleNext} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <LinearGradient
            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextButton}
          >
            <Text style={styles.nextButtonText}>{ isAnyUmpireSelected ? 'Submit' : 'Next' }</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
      <PrimaryToast config={toastConfig}/>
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
  umpireName: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
  },
  buttonContainer: {
    padding: 16,
    alignItems: 'center',
  },
  nextButton: {
    width: '100%',
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'SairaBold',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#614092',
  },
});

export default OpenSelectUmpire;
