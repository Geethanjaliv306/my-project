// import React, { useEffect, useState } from 'react';
// import { Modal, View, Text, StyleSheet, Linking, Platform, Dimensions, TouchableOpacity } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import Constants from 'expo-constants';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Image } from 'expo-image';

// const CURRENT_VERSION = Constants.expoConfig?.version || '1.0.0';
// const STORAGE_KEY = '@last_update_check';
// const CHECK_INTERVAL = 24 * 60 * 60 * 1000;

// const LATEST_VERSION = '1.0.1';

// const VersionCheckModal: React.FC = () => {
//   const [showModal, setShowModal] = useState<boolean>(false);
//   const getStoreUrl = () => {
//     const configStoreUrl = Platform.select({
//       ios: Constants.expoConfig?.ios?.appStoreUrl,
//       android: Constants.expoConfig?.android?.playStoreUrl,
//     });

//     if (configStoreUrl) return configStoreUrl;

//     return Platform.select({
//       ios: 'https://apps.apple.com/us/app/pitch-burners/id6740053781',
//       android: 'https://play.google.com/store/apps/details?id=com.dsignzmedia.pitchBurnersCricketLeague'
//     });
//   };

//   const compareVersions = (currentVersion: string, latestVersion: string): boolean => {
//     const current = currentVersion.split('.').map(Number);
//     const latest = latestVersion.split('.').map(Number);
    
//     for (let i = 0; i < Math.max(current.length, latest.length); i++) {
//       const currentPart = current[i] || 0;
//       const latestPart = latest[i] || 0;
      
//       if (latestPart > currentPart) return true;
//       if (latestPart < currentPart) return false;
//     }
//     return false;
//   };

//   const shouldCheckForUpdates = async () => {
//     try {
//       const lastCheck = await AsyncStorage.getItem(STORAGE_KEY);
//       if (!lastCheck) return true;
      
//       const lastCheckTime = parseInt(lastCheck, 10);
//       const now = Date.now();
      
//       return now - lastCheckTime >= CHECK_INTERVAL;
//     } catch (error) {
//       console.log('Error checking last update time:', error);
//       return true;
//     }
//   };

//   const checkForUpdates = async () => {
//     try {
//       const shouldCheck = await shouldCheckForUpdates();
//       if (!shouldCheck) {
//         console.log('Skipping update check - checked recently');
//         return;
//       }

//       console.warn('Checking for updates...', {
//         currentVersion: CURRENT_VERSION,
//         latestVersion: LATEST_VERSION
//       });

//       if (compareVersions(CURRENT_VERSION, LATEST_VERSION)) {
//         console.log('Update available!');
//         setShowModal(true);
//       } else {
//         console.log('App is up to date');
//       }

//       await AsyncStorage.setItem(STORAGE_KEY, Date.now().toString());
//     } catch (error) {
//       console.error('Error in checkForUpdates:', error);
//     }
//   };

//   const handleUpdate = async () => {
//     const url = getStoreUrl();
//     if (url) {
//       try {
//         const supported = await Linking.canOpenURL(url);
//         if (supported) {
//           await Linking.openURL(url);
//         } else {
//           console.log('Cannot open URL:', url);
//         }
//       } catch (error) {
//         console.error('Error opening store:', error);
//       }
//     }
//   };

//   const handleLater = async () => {
//     setShowModal(false);
//     await AsyncStorage.setItem(STORAGE_KEY, Date.now().toString());
//   };

//   useEffect(() => {
//     checkForUpdates();
//   }, []);

//   if (!showModal) return null;

//   return (
//     <Modal
//       transparent
//       animationType="fade"
//       visible={showModal}
//       onRequestClose={handleLater}
//     >
//       <View style={styles.overlay}>
//         <View style={styles.modalContent}>
//           <LinearGradient
//             colors={['#614092', '#8559c8']}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 1 }}
//             style={styles.gradient}
//           >
//             <Image
//               source={require('../../assets/images/splash_logo_1.png')}
//               style={styles.logo}
//               contentFit="contain"
//             />
            
//             <Text style={styles.title}>New Update Available!</Text>
//             <Text style={styles.version}>Version {LATEST_VERSION}</Text>
            
//             <TouchableOpacity
//               style={styles.updateButton}
//               onPress={handleUpdate}
//               activeOpacity={0.8}
//             >
//               <LinearGradient
//                 colors={['#ffffff', '#f8f8f8']}
//                 style={styles.updateButtonGradient}
//               >
//                 <Text style={styles.updateButtonText}>Update Now</Text>
//               </LinearGradient>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.laterButton}
//               onPress={handleLater}
//               activeOpacity={0.6}
//             >
//               <Text style={styles.laterButtonText}>Maybe Later</Text>
//             </TouchableOpacity>
//           </LinearGradient>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   overlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.75)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     width: Dimensions.get('window').width * 0.85,
//     maxWidth: 400,
//     borderRadius: 20,
//     overflow: 'hidden',
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.25,
//     shadowRadius: 3.84,
//   },
//   gradient: {
//     padding: 24,
//     alignItems: 'center',
//   },
//   logo: {
//     width: 80,
//     height: 80,
//     marginBottom: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontFamily: 'SairaBold',
//     color: '#ffffff',
//     marginBottom: 8,
//     textAlign: 'center',
//   },
//   version: {
//     fontSize: 16,
//     fontFamily: 'SairaMedium',
//     color: '#ffffff',
//     opacity: 0.9,
//     marginBottom: 20,
//   },
//   updateButton: {
//     width: '100%',
//     marginBottom: 12,
//     borderRadius: 25,
//     overflow: 'hidden',
//   },
//   updateButtonGradient: {
//     paddingVertical: 12,
//     paddingHorizontal: 32,
//     alignItems: 'center',
//   },
//   updateButtonText: {
//     color: '#614092',
//     fontSize: 16,
//     fontFamily: 'SairaSemiBold',
//   },
//   laterButton: {
//     paddingVertical: 8,
//   },
//   laterButtonText: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontFamily: 'SairaMedium',
//     opacity: 0.8,
//   }
// });

// export default VersionCheckModal;



import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, Platform, Dimensions, TouchableOpacity, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';


const API_DEV_URL = 'https://pitchburners.com/api';
// const API_DEV_URL = 'https://pitchburners.geohomefinder.com/api';
const API_LOCAL_URL = 'http://192.168.29.217:9001/api';

const CURRENT_VERSION = Constants.expoConfig?.version || '1.0.0';
const CHECK_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours
const API_URL = `${API_DEV_URL}/version/check`;

const VersionCheckModal = () => {
  const [showModal, setShowModal] = useState(false);
  const [updateInfo, setUpdateInfo] = useState({
    latestVersion: '',
    forceUpdate: false,
    description: '',
    storeUrl: ''
  });

  const checkForUpdates = async () => {
    try {
      const lastCheck = await AsyncStorage.getItem('@last_update_check');
      if (lastCheck) {
        const lastCheckTime = parseInt(lastCheck, 10);
        if (Date.now() - lastCheckTime < CHECK_INTERVAL) {
          return;
        }
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_version: CURRENT_VERSION,
          platform: Platform.OS
        })
      });

      const data = await response.json();
      console.warn(data)

      if (data.update_required) {
        setUpdateInfo({
          latestVersion: data.latest_version,
          forceUpdate: data.force_update,
          description: data.description,
          storeUrl: data.store_url
        });
        setShowModal(true);
      }

      await AsyncStorage.setItem('@last_update_check', Date.now().toString());
    } catch (error) {
      console.error('Error checking for updates:', error);
    }
  };

  const handleUpdate = async () => {
    try {
      await Linking.openURL(updateInfo.storeUrl);
    } catch (error) {
      console.error('Error opening store:', error);
    }
  };

  const handleLater = () => {
    if (!updateInfo.forceUpdate) {
      setShowModal(false);
    }
  };

  useEffect(() => {
    checkForUpdates();
  }, []);

  if (!showModal) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={showModal}
      onRequestClose={handleLater}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <LinearGradient
            colors={['#614092', '#8559c8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <Image
              source={require('../../assets/images/splash_logo_1.png')}
              style={styles.logo}
              contentFit="contain"
            />
            
            <Text style={styles.title}>New Update Available!</Text>
            <Text style={styles.version}>Version {updateInfo.latestVersion}</Text>
            
            {updateInfo.description && (
              <Text style={styles.description}>{updateInfo.description}</Text>
            )}
            
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdate}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#ffffff', '#f8f8f8']}
                style={styles.updateButtonGradient}
              >
                <Text style={styles.updateButtonText}>Update Now</Text>
              </LinearGradient>
            </TouchableOpacity>

            {!updateInfo.forceUpdate && (
              <TouchableOpacity
                style={styles.laterButton}
                onPress={handleLater}
                activeOpacity={0.6}
              >
                <Text style={styles.laterButtonText}>Maybe Later</Text>
              </TouchableOpacity>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: Dimensions.get('window').width * 0.85,
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
  },
  gradient: {
    padding: 24,
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontFamily: 'SairaBold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  version: {
    fontSize: 16,
    fontFamily: 'SairaMedium',
    color: '#ffffff',
    opacity: 0.9,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: 'SairaMedium',
    color: '#ffffff',
    opacity: 0.9,
    textAlign: 'center',
    marginBottom: 20,
  },
  updateButton: {
    width: '100%',
    marginBottom: 12,
    borderRadius: 25,
    overflow: 'hidden',
  },
  updateButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#614092',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
  },
  laterButton: {
    paddingVertical: 8,
  },
  laterButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'SairaMedium',
    opacity: 0.8,
  }
});

export default VersionCheckModal;