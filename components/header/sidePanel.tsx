import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, ActivityIndicator  } from 'react-native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginOut } from '@/app/services/service';
import { isLoggedIn } from '@/app/services/authservice';
import { checkUserRoleAndTeamStatus, getCurrentUser } from '@/app/services/service';
import { LinearGradient } from 'expo-linear-gradient';
import addNewPlayer from '@/app/add-new-player';
import axios from 'axios';
import { Stats } from 'fs';
import { start } from 'repl';
import Login from '../login';
import { Standings } from '../standings';
import Teams from '../teams';

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

const { width, height } = Dimensions.get('window');
const PANEL_WIDTH = width;

const SidePanel: React.FC<SidePanelProps> = ({ isOpen, onClose, userName }) => {
  const translateX = useRef(new Animated.Value(PANEL_WIDTH)).current;
  const [isVisible, setIsVisible] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const router = useRouter();
  const [userId, setUserId] = useState<number | any>(null);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSendingNotification, setIsSendingNotification] = useState(false);


  const handleTestNotification = async () => {
    setIsSendingNotification(true);
    try {
      await sendTestNotification();
    } finally {
      setIsSendingNotification(false);
    }
  };

  useEffect(() => {
    const fetchUserId = async () => {
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.id);
      }
    };
    fetchUserId();
  }, []);

  useEffect(() => {
    if (userId) {
      const fetchRoleAndTeamStatus = async () => {
        const data = await checkUserRoleAndTeamStatus(userId);
        setShowAdminMenu(data.showMenuForAdmin || false);
        setShowUserMenu(data.showMenuForUser || false);
      };
      fetchRoleAndTeamStatus();
    }
  }, [userId]);

  useEffect(() => {
    const checkAuthStatus = async () => {
      const loggedIn = await isLoggedIn();
      if (loggedIn) {
        const user:any = await getCurrentUser();
        const data = await checkUserRoleAndTeamStatus(user.id);
        setShowAdminMenu(data.showMenuForAdmin || false)
        if (data.showMenuForAdmin) {
          await AsyncStorage.setItem('isAdmin', 'true');
        } else {
          await AsyncStorage.setItem('isAdmin', 'false');
        }
      }
      setAuthenticated(loggedIn);
    };
    checkAuthStatus();
  }, [authenticated]);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    }
  }, [isOpen]);

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isOpen ? 0 : PANEL_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  if (!isVisible) return null;

  const handleClose = () => {
    Animated.timing(translateX, {
      toValue: PANEL_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      setIsVisible(false);
    });
  };

  const gotoLogin = () => {
    if (!authenticated) {
      router.push('/login');
      handleClose();
    }
  };

  const gotoTeams = () => {
    router.push('/teams');
    handleClose();
  };

  const addNewPlayer = () => {
    if (authenticated && (showUserMenu)) {
      router.push('/add-new-player');
      handleClose();
    }
  };

  const goToDashboard = () => {
    if (authenticated && showAdminMenu) {
      router.push('/dashboard');
      handleClose();
    }
  };

  const logout = async () => {
    if (authenticated) {
      try {
        setIsLoggingOut(true);
        const data = await LoginOut();
        if (data.success) {
          await AsyncStorage.removeItem('isAdmin');
          await AsyncStorage.removeItem('authToken');
          setAuthenticated(false);
          handleClose();
          router.push('/');
        }
      } catch (error) {
        console.error('Logout error:', error);
      }finally{
        setIsLoggingOut(false);
      }
    }
  };

  const redirectToScoreCard = () => {
    router.push('/score/3');
  };

  const goToStartMatch = () => {
    if (authenticated && showAdminMenu) {
      router.push('/startmatch');
      handleClose();
    }
  };

  const goToMatches =() =>{
    // if (!authenticated) {
      router.push('/matches');
      handleClose();
    // }
  }

  const goToVenues = () =>{
    router.push('/venues');
    handleClose();
  }

  const goToStandings = () => {
    router.push('/standings');
    handleClose();
  }

  const goToStats = () => {
    router.push('/stats');
    handleClose();
  }

  const goToWinners = () => {
    router.push('/winners');
    handleClose();
  }

  const goToGallery = () => {
    router.push('/gallery');
    handleClose();
  }

  const goToPartners = () => {
    router.push('/partners');
    handleClose();
  }

  const clearAsyncStorage = async () => {
    try {
      await AsyncStorage.clear();
      handleClose();
      console.log('All data removed from AsyncStorage');
    } catch (error) {
      console.error('Error clearing AsyncStorage', error);
    }
  };

// Add this in your SidePanel component
const sendTestNotification = async () => {
  try {
    const API_URL = 'https://pitchburners.geohomefinder.com/api';
    
    const notificationData = {
      title: 'Test Notification',
      body: 'This is a test notification from PitchBurners',
      data: {
        type: 'test_notification',
        message: 'Test notification triggered manually',
        color: '#4CAF50',
        icon: '🏏'
      }
    };
    
    console.log('Sending test notification request:', notificationData);
    
    const response = await axios.post(`${API_URL}/send-notification`, notificationData, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    console.log('Test notification response:', response.data);
    
    if (response.data.status === 'success') {
      alert('Test notification sent successfully!');
    } else {
      alert('Failed to send test notification: ' + response.data.message);
    }
  } catch (error) {
    console.error('Error sending test notification:', error.response?.data || error);
    alert('Failed to send test notification: ' + (error.response?.data?.message || error.message));
  }
};


  return (
    <View style={styles.container}>
      <Animated.View style={[styles.panel, { transform: [{ translateX }] }]}>
      <View style={styles.menuHeader}>
          <View style={styles.headerContent}>
            <Text style={styles.menuHeaderText}>{userName}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
        <LinearGradient
        colors={['#8542D8', '#9D3ADF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientContainer}
      >
        {/* <Text style={styles.title}>Menu</Text> */}
          <TouchableOpacity style={styles.menuItem} onPress={gotoTeams} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="people-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Teams</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToMatches} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="calendar-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Matches</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToStandings} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="podium-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Standings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToStats} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <MaterialCommunityIcons name="chart-line" size={24} color="#FFD700"  style={styles.menuIcon}/>
            <Text style={styles.menuText}>Stats</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToWinners} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <MaterialIcons name="emoji-flags" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Winners</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToVenues} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="location-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Venues</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToGallery} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons style={styles.menuIcon}  name="images-outline" size={24} color="#FFD700" />
            <Text style={styles.menuText}>Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={goToPartners} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <MaterialCommunityIcons style={styles.menuIcon}  name="handshake-outline" size={24} color="#FFD700" />
            <Text style={styles.menuText}>Our Partners</Text>
          </TouchableOpacity>

        {/* {!authenticated && (
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="pulse-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Live Scores</Text>
          </TouchableOpacity>
        )} */}

         {/* {showAdminMenu && (
        <TouchableOpacity style={styles.menuItem} onPress={redirectToScoreCard}>
          <Ionicons name="bar-chart-outline" size={24} color="#FFD700" style={styles.menuIcon} />
          <Text style={styles.menuText}>Score Card</Text>
        </TouchableOpacity>
        )} */}
        
        {/* <TouchableOpacity style={styles.menuItem} onPress={clearAsyncStorage}>
          <MaterialIcons name="storage" size={24} color="#FFD700" style={styles.menuIcon}/>
          <Text style={styles.menuText}>Remove Local Storge</Text>
        </TouchableOpacity> */}

        {!authenticated && (
          <TouchableOpacity style={styles.menuItem} onPress={gotoLogin} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="log-in-outline" size={24} color="#FFD700" style={styles.menuIcon} />
            <Text style={styles.menuText}>Login</Text>
          </TouchableOpacity>
        )}
        {authenticated && (
          <>
            {(showUserMenu) && (
              <TouchableOpacity style={styles.menuItem} onPress={addNewPlayer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Ionicons name="people-outline" size={24} color="#FFD700" style={styles.menuIcon} />
                <Text style={styles.menuText}>Team Players</Text>
              </TouchableOpacity>
            )}
    

            {showAdminMenu && (
            <TouchableOpacity style={styles.menuItem} onPress={goToStartMatch} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Ionicons name="play-outline" size={24} color="#FFD700" style={styles.menuIcon} />
              <Text style={styles.menuText}>Start Match</Text>
            </TouchableOpacity>
             )}

          <TouchableOpacity style={styles.menuItem}  disabled={isLoggingOut} onPress={logout} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              {isLoggingOut ? (
                <ActivityIndicator size="small" color="#FFD700" style={styles.menuIcon} />
              ) : (
                <Ionicons name="log-out-outline" size={24} color="#FFD700" style={styles.menuIcon} />
              )}
              <Text style={styles.menuText}>
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </Text>
            </TouchableOpacity>
          </>
        )}
        {/* <TouchableOpacity 
              style={styles.menuItem} 
              onPress={handleTestNotification}
              disabled={isSendingNotification}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              {isSendingNotification ? (
                <ActivityIndicator size="small" color="#FFD700" style={styles.menuIcon} />
              ) : (
                <Ionicons name="notifications-outline" size={24} color="#FFD700" style={styles.menuIcon} />
              )}
              <Text style={styles.menuText}>
                {isSendingNotification ? 'Sending...' : 'Test Notification'}
              </Text>
            </TouchableOpacity>  */}
         {/* {showAdminMenu && (
        <TouchableOpacity style={styles.menuItem} onPress={redirectToScoreCard}>
          <Ionicons name="bar-chart-outline" size={24} color="#FFD700" style={styles.menuIcon} />
          <Text style={styles.menuText}>Score Card</Text>
        </TouchableOpacity>
        )} */}
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 1000,
  },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: PANEL_WIDTH,
    height: height,
    backgroundColor: '#614092',
  },
  menuHeader: {
    backgroundColor: "#614092",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuHeaderText: {
    color: "#FFD700",
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
  },
  closeButton: {
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#fff',
    width:36,
    height:36
  },
  title: {
    fontSize: 20,
    fontFamily:'SairaBold',
    color: '#E2D2F4',
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#7C5BB1',
  },
  menuIcon: {
    marginRight: 15,
  },
  menuText: {
    fontSize: 16,
    color: '#FFFFFF', 
    fontFamily:'SairaRegular'
  },
  gradientContainer: {
    flex: 1,
  },
});

export default SidePanel;
