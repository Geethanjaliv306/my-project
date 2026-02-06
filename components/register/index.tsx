import React, { useState } from 'react';
import { Image, View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, StatusBar, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import RegisterBannerComponent from './registerBanner';
import Toast from 'react-native-simple-toast';
import CustomToast from '../common/toaster';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { registerTeam } from '@/app/services/service';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('')
  const [toastVisible, setToastVisible] = useState(false); 
  const [logo, setLogo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // State for password validation
  const [isUppercase, setIsUppercase] = useState(false);
  const [isLowercase, setIsLowercase] = useState(false);
  const [isNumber, setIsNumber] = useState(false);
  const [isSpecialChar, setIsSpecialChar] = useState(false);
  const [isMinLength, setIsMinLength] = useState(false);

  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    logo: '' , 
  });


   const handleRegister = async () => {
    // Validate form
    let isValid = true;
    let newErrors = { ...errors };

    if (!name.trim()) {
      newErrors.name = 'Team name is required';
      isValid = false;
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }
    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
      isValid = false;
    }else if (!/^\d{10}$/.test(phoneNumber)) {
      newErrors.phoneNumber = 'Phone number is invalid';
      isValid = false;
    }


    if (!password.trim()) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirm Password is required';
      isValid = false;
    }

    if (!logo) {
      newErrors.logo = 'Company logo is required';
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      setIsLoading(true); 
      try {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('phoneNumber', phoneNumber);
  
        if (logo) {
          formData.append('companyLogo', logo.uri);
        }
        const response = await registerTeam(formData);
        setName('');
        setEmail('');
        setPhoneNumber('');
        setPassword('');
        setConfirmPassword('');
        setLogo(null);
        setErrors({}); 
        setToastVisible(true);

        setTimeout(() => {
          router.push('/login');
        }, 2000);
  
      } catch (error) {
        console.error('Registration error:', error.response?.data || error.message);
      }
    }
  };

  const reDirectToLogin = () => {
    router.push('/login')
  }

    const pickImage = async () => {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
      if (permissionResult.granted === false) {
        alert('Permission to access gallery is required!');
        return;
      }
    
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });
    
      if (!result.canceled) {
      const { uri } = result.assets[0];
      const fileInfo = await FileSystem.getInfoAsync(uri);
  
      if (fileInfo.size > 1000000) {  
        alert("The selected image is too large. Please choose an image under 1MB.");
        return;
      }
  
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      const fileExtension = uri.split('.').pop();
      const mimeType = `image/${fileExtension}`;
  
        setLogo({
          uri: `data:${mimeType};base64,${base64}`, // Correctly set base64 image data
          name: `logo_${name.replace(/\s+/g, '_')}.${fileExtension}`, // using the correct file extension
          type: mimeType, // setting the correct mime type
        });
        setErrors(prevErrors => ({ ...prevErrors, logo: '' }));
      } else {
        console.log('No logo selected');
      }
    };

  const validatePassword = (password:any) => {
    setIsUppercase(/[A-Z]/.test(password));
    setIsLowercase(/[a-z]/.test(password));
    setIsNumber(/\d/.test(password));
    setIsSpecialChar(/[~`!@#$%^&*()_\-+={[}\]|:;"'<,>.?/]/.test(password));
    setIsMinLength(password.length >= 4);
    setPassword(password);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setIsLoading(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setPhoneNumber('');
      setPassword('');
      setConfirmPassword('');
      setLogo(null);
      setErrors({name: '', email: '', phoneNumber: '', password: '', confirmPassword: '', logo:''});
      setRefreshing(false);
      setIsLoading(false);
    }, 10000);
  }, []);

  // const handleBackToHome = () => {
  //   router.push('/');
  // };

  return (
    <View style={styles.safeArea}>
      <RegisterBannerComponent />
      
      <ScrollView contentContainerStyle={styles.container} 
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {isRefreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#614092" />
            <Text style={styles.loadingText}>Loading, please wait...</Text>
          </View>
          
        ) :  (
        <View style={styles.form}>
          <Text style={styles.title}>PBSF Registration Form</Text>
          <TextInput
            style={[styles.input, errors.name ? styles.inputError : null]}
            placeholder="Enter your Team Name"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (text.trim()) {
                setErrors(prev => ({ ...prev, name: '' }));
              }
            }}
            placeholderTextColor="black"
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
          <TextInput
            style={[styles.input, errors.email ? styles.inputError : null]}
            placeholder="Enter your Official Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (text.trim()) {
                setErrors(prev => ({ ...prev, email: '' }));
              }
            }}
            keyboardType="email-address"
            placeholderTextColor="black"
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          <TextInput
            style={[styles.input, errors.phoneNumber ? styles.inputError : null]}
            placeholder="Phone Number"
            value={phoneNumber}
            onChangeText={(text) => {
              setPhoneNumber(text);
              if (text.trim()) {
                setErrors(prev => ({ ...prev, phoneNumber: '' }));
              }
            }}
            keyboardType="phone-pad"
            placeholderTextColor="black"
          />
          {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}
          <TouchableOpacity onPress={pickImage} style={styles.uploadContainer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Text style={styles.uploadText}>
              {logo ? 'Change Company Logo' : 'Upload Company Logo'}
            </Text>
            {logo ? (
              <Image source={{ uri: logo.uri }} style={styles.logo} />
            ) : (
              <Image
                style={styles.logo}
                source={require('../../assets/images/icons/upload.png')}
              />
            )}
          </TouchableOpacity>
          {errors.logo ? <Text style={styles.errorText}>{errors.logo}</Text> : null}
          <TextInput
            style={[styles.input, errors.password ? styles.inputError : null]}
            placeholder="Password"
            value={password}
            onChangeText={(text) => {
              validatePassword(text);
              if (text.trim()) {
                setErrors(prev => ({ ...prev, password: '' }));
              }
            }}
            secureTextEntry
            placeholderTextColor="black"
          />
          {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          <TextInput
            style={[styles.input, errors.confirmPassword ? styles.inputError : null]}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (text.trim()) {
                setErrors(prev => ({ ...prev, confirmPassword: '' }));
              }
            }}
            secureTextEntry
            placeholderTextColor="black"
          />
          {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}
          <View style={styles.passwordValidator}>
            <Text style={styles.validatorTextTitle}>Password must include:</Text>
            <Text style={[styles.validatorText, isUppercase ? styles.valid : (password ? styles.invalid : styles.default)]}>
              At least one uppercase letter
            </Text>
            <Text style={[styles.validatorText, isLowercase ? styles.valid : (password ? styles.invalid : styles.default)]}>
              At least one lowercase letter
            </Text>
            <Text style={[styles.validatorText, isNumber ? styles.valid : (password ? styles.invalid : styles.default)]}>
              At least one number
            </Text>
            <Text style={[styles.validatorText, isSpecialChar ? styles.valid : (password ? styles.invalid : styles.default)]}>
              At least one special character (e.g., !@#$%^&*)
            </Text>
            <Text style={[styles.validatorText, isMinLength ? styles.valid : (password ? styles.invalid : styles.default)]}>
              Minimum length of 5 characters
            </Text>
          </View>
          <TouchableOpacity onPress={handleRegister} style={styles.buttonContainer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <LinearGradient
              colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 1 }}
              style={styles.registerButton}
            >
              {isLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
            </LinearGradient>
          </TouchableOpacity>
          <View style={styles.alreadyHaveAccountWrapper}>
            <Text style={styles.alreadyHaveAccount}>
              Already signed up? 
            </Text>
            <TouchableOpacity onPress={reDirectToLogin} style={styles.buttonContainer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
              <Text style={styles.login}>Login Now</Text>
            </TouchableOpacity>
          </View>
        </View>
  )}
      </ScrollView>
      <CustomToast
        message="Registration successful! Please check your email for login credentials."
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />
    </View>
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
    fontFamily:'SairaSemiBold'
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
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    marginBottom: 15,
  },
  registerButton: {
    backgroundColor: '#614092',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily:'SairaSemiBold'
  },
  passwordValidator: {
    borderWidth: 1,
    borderColor: '#6f42c1',
    borderRadius: 4,
    padding: 10,
    marginBottom: 20,
    backgroundColor: 'rgba(111, 66, 193, 0.08)',
  },
  validatorTextTitle: {
    fontSize: 15,
    marginBottom: 8,
    color: '#333',
    fontFamily:'SairaSemiBold'
  },
  validatorText: {
    fontSize: 15,
    marginBottom: 8,
    color: '#333',
  },
  default: {
    color: 'black',
  },
  valid: {
    color: 'green',
  },
  invalid: {
    color: 'red',
  },
  uploadContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    backgroundColor: '#fff',
    position: 'relative',
  },
  uploadText: {
    fontSize: 16,
    color: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 25,
    height: 25,
    resizeMode: 'contain',
    position: 'absolute',
    right: 10,
  },
  alreadyHaveAccountWrapper: {
    marginVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  alreadyHaveAccount: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  login: {
    color: '#7449D3',
    textDecorationLine: 'underline',
    marginLeft: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#614092',
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    padding: 1,
    backgroundColor: '#7449D3',
    borderRadius: 5,
  },
});
