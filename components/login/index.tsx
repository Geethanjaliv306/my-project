import React, { useEffect, useState } from 'react';
import { Image, View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import CustomToast from '../common/toaster';
import { router, useRootNavigationState } from 'expo-router';
import RegisterBannerComponent from '../register/registerBanner';
import { API_URL, LoginTeam ,ASSESTS_URL} from '@/app/services/service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastVisibleFailed, setToastVisibleFailed] = useState(false);
  const [toastVisibleExpired, setToastVisibleExpired] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('authToken');
      if (token && rootNavigationState?.key) {
        const userData = await AsyncStorage.getItem('userData');
        const user = userData ? JSON.parse(userData) : null;
        
        if (user?.admin) {
          router.replace('/matches');
        } else {
          router.replace('/matches');
        }
      }
    };

    checkAuth();
  }, [rootNavigationState?.key]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  
    const handleLogin = async () => {
      setEmailError('');
      setPasswordError('');
      setLoading(true);
      let isValid = true;

      if (!email) {
          setEmailError('Email is required');
          isValid = false;
      }else if (!validateEmail(email)) {
        setEmailError('Please enter a valid email address');
        isValid = false;
      }

      if (!password) {
          setPasswordError('Password is required');
          isValid = false;
      }else if (password.length < 6) {
        setPasswordError('Password must be at least 6 characters');
        isValid = false;
      }

      if (!isValid) {
        setLoading(false);
          return;
      }

      try {
          const data = await LoginTeam(email, password);
          console.log("data" , data);
          if (data.success && data.admin) {
              await AsyncStorage.setItem('authToken', data.token);
              await AsyncStorage.setItem('userData', JSON.stringify(data));
              setToastVisible(true);
              setTimeout(() => {
                  setLoading(false); 
                  if (data.admin) {
                    router.replace('/matches');
                  } else {
                    router.replace('/matches');
                  }
              }, 2000);
          }else if(data.success && data.user){
            await AsyncStorage.setItem('authToken', data.token);
            setToastVisible(true);
            setTimeout(() => {
                setLoading(false); 
                router.push('/matches');
            }, 2000);
          } else if (data.registered) {
              setLoading(false);
              if (data.message === 'You are already registered as a team. Please contact the admin for further details.') {
                  setToastVisibleExpired(true);
              } 
          } else if (data.failed){
            setLoading(false);
            if (data.message === 'Invalid credentials') {
                setToastVisibleFailed(true);
              } 
          }
          
      } catch (error) {
          console.error('Login error:', error.response ? error.response.data : error.message);
          setToastVisibleFailed(true);           
      }
  };

  // const reDirectToRegister = () => {
  //   router.push('/register');
  // };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.safeArea}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.safeArea}>
          <RegisterBannerComponent />
          <ScrollView 
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.form}>
              <Text style={styles.title}>Login</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your Official Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  placeholderTextColor="black"
                  returnKeyType="next"
                  autoCapitalize="none"
                />
                {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
              </View>
              
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor="black"
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity 
                  style={styles.passwordToggle}
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off' : 'eye'} 
                    size={18} 
                    color="#ddd"
                  />
                </TouchableOpacity>
                {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
              </View>

              <TouchableOpacity 
                onPress={handleLogin} 
                style={styles.buttonContainer}
                activeOpacity={0.7}
                hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
              >
                <LinearGradient
                  colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitButton}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Submit</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
          {/* <View style={styles.noAccountWrapper}>
            <Text style={styles.noAccount}>
              Not signed up?  
            </Text>
            <TouchableOpacity onPress={reDirectToRegister} style={styles.buttonContainer}><Text style={styles.register}>Register</Text></TouchableOpacity>
          </View> */}
            </View>
          </ScrollView>

          <CustomToast
            message="Login successful!"
            visible={toastVisible}
            onHide={() => setToastVisible(false)}
            backgroundColor="#5CB85C"
            textColor="#fff"
            borderColor='#5CB85C'
          />
          <CustomToast
            message="Invalid email or password. Please check your credentials."
            visible={toastVisibleFailed}
            onHide={() => setToastVisibleFailed(false)}
            backgroundColor="#D9534F"
            textColor="#fff"
            borderColor='#D9534F'
          />
          <CustomToast
            message="You are already registered as a team. Please contact the admin for further details."
            visible={toastVisibleExpired}
            onHide={() => setToastVisibleExpired(false)}
            backgroundColor="#D9534F"
            textColor="#fff"
            borderColor='#D9534F'
          />
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#614092',
  },
  container: {
    flexGrow: 1,
    padding: 15,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  form: {
    width: '100%',
    paddingHorizontal: 0,
    paddingVertical: 0,
    paddingTop: 25,
    fontFamily:'SairaRegular'
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
    fontFamily: 'SairaSemiBold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    fontFamily: 'SairaRegular'
  },
  inputContainer:{
    marginBottom:15
  },
  submitButton: {
    backgroundColor: '#614092',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'SairaBold'
  },
  noAccount: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  register: {
    color: '#7449D3',
    textDecorationLine: 'underline',
    marginLeft: 10,
  },
  noAccountWrapper:{
    marginVertical:10,
    flexDirection:'row',
    justifyContent:'center'

  } , 
  errorText :{
    color: 'red',
    marginLeft: 0,
  },
  backButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    padding: 1,
    backgroundColor: '#7449D3',
    borderRadius: 5,
  },
  passwordToggle: {
    position: 'absolute',
    right: 10,
    top:8,
    padding:8
  },

})
