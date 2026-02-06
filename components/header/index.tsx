import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, StatusBar, ImageBackground, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, SimpleLineIcons } from '@expo/vector-icons';
import { LoginMenu } from './loginMenu';
import { router } from 'expo-router';
import SidePanel from './sidePanel';
import { getCurrentUser } from '@/app/services/service';

export default function HeaderLayout({contentRef}:any) {
  const [userId, setUserId] = useState(null);
  const [userInitials, setUserInitials] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginMenu , setIsLoginMenu] = useState(false)
  const [showToggleMenu, setShowToggleMenu] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const userName = await getCurrentUser(); 
        if (userName) {
          const initials = getInitials(userName.name);
          setUserInitials(initials);
        }
      } catch (error) {
        console.error('Error fetching user name:', error);
      }
    };

    fetchUserName();
  }, []);

  const getInitials = (name:any) => {
    // const initials = name.split(' ')[0].charAt(0).toUpperCase();
    const initials = name.toUpperCase();
    return initials;
  };


  const toggleLoginMenu = () => {
    setIsLoginMenu(!isLoginMenu);
  };


  const navigateHome = () => {
    router.push('/matches');
  };

  return (
    <View  style={styles.headerWrapper}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
        <TouchableOpacity style={styles.logoContainer} onPress={navigateHome} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <Image
            source={require('../../assets/images/logo/pitchburners-new-logo1.png')}
            style={[styles.logo, Platform.OS === 'ios' && styles.logo]}
          />
        </TouchableOpacity>
        </View>
      </View>
      <View style={styles.rightIcons}>
          <TouchableOpacity onPress={toggleMenu} style={styles.menuBar} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            {/*<Ionicons name={isMenuOpen ? "close" : "menu"} size={24} color="white" />*/}
            {
              !isMenuOpen ?
              <SimpleLineIcons  name="menu" size={24} color="white" />
              :
              <Ionicons name="close-outline" size={30} color="white" />
            }
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.avatarButton} onPress={toggleLoginMenu}>
            {userInitials ? 
            <Text style={styles.avatarText}>{userInitials || ''}</Text>
              :
            <MaterialCommunityIcons style={styles.avatar} name="account-circle" size={44} color="#7449D3" />
            }
            {isLoginMenu && <LoginMenu redirectAndCloseMenu={toggleLoginMenu} />}
          </TouchableOpacity> */}
      </View>
      <SidePanel isOpen={isMenuOpen} onClose={toggleMenu} userName={userInitials}/>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    backgroundColor: '#614092',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 60,
    zIndex:2,
    position:'relative',
    paddingHorizontal:16
  },
  header: {
    position:'relative'
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 60,
    marginRight: 16,
    resizeMode: 'contain',
    ...(Platform.OS === 'ios' && { transform: [{ rotate: '0deg' }] }),
  },
  // logoIOS: {
  //   width: 200, 
  //   height: 200,
  //   marginRight: 16,
  //   resizeMode: 'contain',
  //   transform: [{ rotate: '-90deg' }],
  // },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    backgroundColor: '#8250C4',
    borderRadius: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  menuIcon: {
    opacity: 0.9,
  },
  avatarButton: {
    backgroundColor: 'white',
    width: 40,
    height: 40,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
    borderWidth:1.5,
    borderColor:'#FBC638',
    position:'relative'
  },
  avatarText: {
    color: '#7449D3',
    fontFamily:'SairaBold',
    fontSize:20,
    textAlign:'center',
    alignContent:'center'
  },
  avatar:{
    width: 44,
    height: 44,
    borderRadius: 30,
  },
  menuBar:{
    // borderWidth: 1,
    // borderColor: '#FFFFFF',
    // paddingVertical: 4,
    // paddingHorizontal: 12,
    // borderRadius: 4,
  },
  bodyBackgroundImage:{
  }
});
