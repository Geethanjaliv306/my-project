import React, { useEffect, useState , useRef, useCallback, useTransition} from "react";
import { View, Image, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Switch , RefreshControl , ActivityIndicator,CheckBox, ImageBackground, ToastAndroid, Alert, Vibration } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import AppModal from "../common/AppModal";
import RNPickerSelect from "react-native-picker-select";
import * as ImagePicker from 'expo-image-picker';  
import { addPlayers, updatePlayers ,fetchTeamNameandLogo, updateUserRoles, fetchPlayers} from '@/app/services/service'; 
import CustomToast from "../common/toaster";
import PlayerTable from "./players";
import AntDesign from '@expo/vector-icons/AntDesign';
import { API_URL } from '@/app/services/service';
import { ASSESTS_URL } from "@/app/services/service";
import { router } from "expo-router";
import { SkeletonLoader, playerCardSkeleton } from "../common/skeletonLoader";
// import Toast from 'react-native-simple-toast';
import PrimaryToast from 'react-native-toast-message';
import {toastConfig} from '../common/toaster';

export default function AddPlayers() {
    const [isModalVisible, setModalVisible] = useState(false);
    const [logo, setLogo] = useState({uri: '' , name: '' , type: ''});
    const [toastVisible, setToastVisible] = useState(false); 
    const [isEditing, setIsEditing] = useState(false);
    const [players, setPlayers] = useState<any[]>([]);
    const [toastVisiblePlayer, setToastVisiblePlayer] = useState(false); 
    const [captainExists, setCaptainExists] = useState(false);
    const [currentCaptain, setCurrentCaptain] = useState<string | null>(null);
    const [teamDetails, setTeamDetails] = useState({ name: '', logo: '' });
    const playerTableRef = useRef<any>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isTransitionPendig, setIsTransitionPending] = useTransition();
    const [loader, setLoader] = useState(false);
    const logoUrl = `${ASSESTS_URL}/team_logos/${teamDetails.logo}`;  

    console.log("logoUrl" , logoUrl);
    interface playerForm {
        id: string;
        playerName: string;
        email: string;
        employeeID: string;
        phoneNumber: string
        battingStyle: string;
        bowlingStyle: string;
        playerRole: string;
        playerImage: string;
        isCaptain: boolean;
    }
    interface playerImage {
        name: string;
        uri: string;
        type: string;
        base64: string | null | undefined;
    }
    useEffect(() => {
        const loadPlayers = async () => {
            try {
                const data = await fetchPlayers();

                if (data && data.players) {
                    setPlayers(data.players);
                    const captain = data.players.find((player: { is_captain: any; }) => player.is_captain);
                    setCurrentCaptain(captain ? captain.id : null);
                } else {
                    console.error("No players found in the response.");
                }
            } catch (error) {
                console.error('Error fetching players:', error);
            }
        };

        loadPlayers();
    }, []);
    
    const [form, setForm] = useState<playerForm>({
        id:'',
        playerName: '',
        email: '',
        employeeID: '',
        phoneNumber: '',
        battingStyle: '',
        bowlingStyle: '',
        playerRole: '',
        playerImage: '',
        isCaptain: false,
    });
    const [errors, setErrors] = useState({
        id:false,
        playerName: false,
        email: false,
        employeeID: false,
        phoneNumber: false,
        battingStyle: false,
        bowlingStyle: false,
        playerRole: false,
        playerImage: false,
    });

    const toggleModal = () => {
        if (!isModalVisible) {
            setModalVisible(true);
        } else {
           setModalVisible(false);
            setIsEditing(false);
            setForm({
                id:'',
                playerName: '',
                email: '',
                employeeID: '',
                phoneNumber: '',
                battingStyle: '',
                bowlingStyle: '',
                playerRole: '',
                playerImage: '',
                isCaptain: false,
            });
            setLogo({uri: '' , name: '' , type: ''});
        }
    };
    const validateForm = () => {
        const newErrors = {
            id: form.id === '' ? false: false,
            playerName: form.playerName === '',
            email: !/\S+@\S+\.\S+/.test(form.email),
            employeeID: form.employeeID === '',
            phoneNumber: !/^\d{10}$/.test(form.phoneNumber),
            battingStyle: form.battingStyle === '',
            bowlingStyle: form.bowlingStyle === '',
            playerRole: form.playerRole === '',
            playerImage: !logo,
        };
        setErrors(newErrors);
        return !Object.values(newErrors).includes(true);
    };

    const handleImagePick = async () => {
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
          base64: true,
        });
      
        if (!result.canceled) {
            let {uri, fileName, base64} = result.assets[0];
            fileName = fileName?.replace(/\s+/g, '_').slice(0, fileName.lastIndexOf('.')) + '.jpg';
            
            setLogo({
            uri: uri,
            name: fileName,
            type: 'image/jpeg',
            base64: base64?.toString(),
            });
            // Toast.showWithGravity('Image selected',Toast.LONG, Toast.TOP);
            setErrors(prevErrors => ({ ...prevErrors, logo: '' }));
        } else {
            console.log('No logo selected');
            // Toast.showWithGravity('Image not selected',Toast.LONG, Toast.TOP);
        }
      };

   
      const handleAdd = async () => {
        let msg = '';
        setLoader(true);
        if (validateForm()) {
            try {
                const formData = new FormData();
                formData.append('id', form.id);
                formData.append('playerName', form.playerName);
                formData.append('email', form.email);
                formData.append('employeeID', form.employeeID);
                formData.append('phoneNumber', form.phoneNumber);
                formData.append('battingStyle', form.battingStyle);
                formData.append('bowlingStyle', form.bowlingStyle);
                formData.append('playerRole', form.playerRole);
                formData.append('isCaptain', form.isCaptain ? '1' : '0'); 
    
                if (logo.uri) { 
                    console.log("logo.uri" , logo.uri);
                    // formData.append('playerImage', logo.uri);
                    formData.append('playerImage', logo.base64);
                }
    
                let response;
                if (isEditing) {                       
                    response = await updatePlayers(form.id, formData);
                    msg = 'Changes updated';
                } else {
                    response = await addPlayers(formData);
                    msg = 'Player added';
                }
    
                if (form.isCaptain) {
                    setCurrentCaptain(form.id);
                    setCaptainExists(true);
                } else {
                    setCurrentCaptain(null);
                    setCaptainExists(false);
                }
                PrimaryToast.show({
                    type: 'success',
                    text1: msg,
                    onHide: () => {
                        toggleModal();
                    },
                    onPress() {
                        PrimaryToast.hide();
                    },
                });
                // setToastVisible(true);
                setLogo({ uri: "", name: '', type: '', base64: '' });
                setForm({
                    id: '',
                    playerName: '',
                    email: '',
                    employeeID: '',
                    phoneNumber: '',
                    battingStyle: '',
                    bowlingStyle: '',
                    playerRole: '',
                    playerImage: '',
                    isCaptain: false, 
                });
    
                // setToastVisible(true);
                if (playerTableRef.current) {
                    playerTableRef.current.loadPlayers();
                }
    
            } catch (error: any) {
                console.error('Error adding player:', error.response?.data || error.message);
                PrimaryToast.show({
                    type: 'error',
                    text1: error.message || '',
                    onPress() {
                        PrimaryToast.hide();
                    },
                });
            }
        } else {
            msg = 'Form is invalid';
            PrimaryToast.show({
                type: 'error',
                text1: msg,
                text2: 'Please, fill the below field correctly!!',
                onPress() {
                    PrimaryToast.hide();
                },
            });
            console.log('Form has errors');
        }
        setLoader(false);
    };    
    

const handleEdit = (player: any) => {
    setForm({
        id: player.id,
        playerName: player.name,
        email: player.email,
        employeeID: player.empid,
        phoneNumber: player.phone,
        battingStyle: player.batting_style,
        bowlingStyle: player.bowling_style,
        playerRole: player.role,
        playerImage: player.image,
        isCaptain: player.is_captain,
    });
    setIsEditing(true);
    toggleModal();
};


    useEffect(() => {
        const getTeamDetails = async () => {
            try {
                const response = await fetchTeamNameandLogo(); 
                setTeamDetails({
                    name: response.teamName,
                    logo: response.TeamLogo,
                });
                setIsTransitionPending(() => setIsLoading(false));
                // setIsLoading(false);
            } catch (error: any) {
                console.error('Error fetching team details:', error.message);
            }
        };

        getTeamDetails();
    }, [refreshing]);

    const handleSubmit = async () => {

        if(players.length < 10){
            setToastVisiblePlayer(true);
            return;
        }

        console.log('Handle Submit Function Called');
        try {
            const teamIds = players.map(player => player.team_id);           
            await updateUserRoles(teamIds); 
            router.push('/')
        } catch (error) {
            console.error('Error in handleSubmit:', error);
        }
    };

    const onRefresh = useCallback(() => {
            setRefreshing(true);
            setIsLoading(true);
            setTimeout(() => {
                setModalVisible(false);
                setLogo({uri: '', name: '', type: ''});
                setToastVisible(false);
                setIsEditing(false);
                setForm({
                    id:'',
                    playerName: '',
                    email: '',
                    employeeID: '',
                    phoneNumber: '',
                    battingStyle: '',
                    bowlingStyle: '',
                    playerRole: '',
                    playerImage: '',
                    isCaptain: false,
                });
                setErrors({
                    id:false,
                    playerName: false,
                    email: false,
                    employeeID: false,
                    phoneNumber: false,
                    battingStyle: false,
                    bowlingStyle: false,
                    playerRole: false,
                    playerImage: false,
                });
                setRefreshing(false);
                setIsLoading(false);
            }, 2000);
    }, []);

    
    const renderSkeleton = () => (
        <ScrollView>
            <LinearGradient
                // colors={['#000', '#111', '#8542D8', '#9D3ADF']}
                // colors={['rgba(30, 33, 48, 1)', 'rgba(74, 98, 110,1)']}
                colors={['#fff', '#fff']}
                style={styles.gradientBackground}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
            <View style={styles.titleWrapper}>
               <SkeletonLoader style={styles.skeletonTeamLogo}></SkeletonLoader>
               <View>
                    <SkeletonLoader style={styles.skeletonTeamName}></SkeletonLoader>
                    <View style={styles.CTAcontainer}>
                        <SkeletonLoader style={styles.skeletonMainLabel}></SkeletonLoader>
                    </View>
               </View>
            </View>
           </LinearGradient>
            <>
            {playerCardSkeleton()}
            </>
        </ScrollView>
    );
    return (<>
        <ScrollView refreshControl={<RefreshControl refreshing= {refreshing} onRefresh={onRefresh}/>}> 
        {isLoading ?( renderSkeleton() ):
        (    
         <View style={styles.container} >
        {/* {refreshing ? <ActivityIndicator size="small" color="#fff"/>: null} */}
            <LinearGradient
                colors={['#8542D8', '#9D3ADF', '#8542D8', '#9D3ADF']}
                style={styles.gradientBackground}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.titleWrapper}>
                    <Image source={{ uri:`${logoUrl}` }} style={styles.teamLogo} />
                    <View>
                        <Text style={styles.teamName} numberOfLines={1} ellipsizeMode="tail">{teamDetails.name}</Text>
                        {/* <TouchableOpacity onPress={toggleModal} style={styles.CTAcontainer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                            <View style={styles.shadow} />
                            <View style={styles.mainLabel}>
                                <Text style={styles.addNewPlayer}>{isEditing ? 'Edit Player' : 'Add New Player'}</Text>
                            </View>
                        </TouchableOpacity> */}
                    </View>
                </View>
                
            </LinearGradient>
            
            <PlayerTable openEditModal={handleEdit } ref={playerTableRef}/>
            <CustomToast
                        message="Please add 16 Players!"
                        visible={toastVisiblePlayer}
                        onHide={() => setToastVisiblePlayer(false)}
                        backgroundColor="#fb4143"
                        textColor="#fff"
                        borderColor='#fb4143'
                    />
            <TouchableOpacity
                onPress={() => {
                    Vibration.vibrate(20);
                    handleSubmit();
                }}
                style={styles.submitCTAContainer}
            >
                {/* <LinearGradient
                    colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                    start={{ x: 0.1, y: 0.1 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.submiCta}
                >
                    <Text style={styles.submiCtaText}>Submit</Text>
                </LinearGradient> */}
            </TouchableOpacity>

            <SafeAreaView>
                <AppModal
                    isVisible={isModalVisible}
                    onBackdropPress={toggleModal}
                    onBackButtonPress={toggleModal}
                    style={styles.modal}
                >
                    <View style={styles.drawer}>
                        <LinearGradient
                            colors={['#8542D8', '#8542D8', '#8542D8', '#8542D8']}
                            start={{ x: 0.0, y: 0.0 }}
                            end={{ x: 1.0, y: 1.0 }}
                            style={styles.modalHeader}
                        >
                            <Text style={styles.modalTitle}>{isEditing ? 'Edit Player' : 'Add New Player'}</Text>
                            <TouchableOpacity style={styles.closeIconContainer} onPress={toggleModal} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                                <AntDesign name="closecircleo" size={28} color="white" />
                            </TouchableOpacity>
                        </LinearGradient>

                        <ScrollView style={styles.formFieldWrapper}>
                            <TextInput
                                placeholder="Player Name"
                                value={form.playerName}
                                onChangeText={(text) => setForm({ ...form, playerName: text })}
                                style={[styles.input, errors.playerName && styles.errorBorder]}
                                placeholderTextColor="black"
                            />
                            <TextInput
                                placeholder="Email"
                                value={form.email}
                                onChangeText={(text) => setForm({ ...form, email: text })}
                                keyboardType="email-address"
                                style={[styles.input, errors.email && styles.errorBorder]}
                                placeholderTextColor="black"
                            />
                            <TextInput
                                placeholder="Employee ID"
                                value={form.employeeID}
                                onChangeText={(text) => setForm({ ...form, employeeID: text })}
                                style={[styles.input, errors.employeeID && styles.errorBorder]}
                                placeholderTextColor="black"
                            />
                            <TextInput
                                placeholder="Phone Number"
                                value={form.phoneNumber}
                                onChangeText={(text) => setForm({ ...form, phoneNumber: text })}
                                keyboardType="phone-pad"
                                style={[styles.input, errors.phoneNumber && styles.errorBorder]}
                                placeholderTextColor="black"
                            />
                            <TouchableOpacity onPress={handleImagePick} style={styles.uploadButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                                <Text style={styles.uploadText}>
                                {!logo.uri ? 'Change Player Image' : 'Upload Player Image'}
                                </Text>
                                {logo.uri ? (
                                <Image source={{ uri: logo.uri }} style={styles.logo} />
                                ) : (
                                <Image
                                    style={styles.logo}
                                    source={require('../../assets/images/icons/upload.png')}
                                />
                                )}
                            </TouchableOpacity>

                            <RNPickerSelect
                                onValueChange={(value) => setForm({ ...form, battingStyle: value })}
                                items={[
                                    { label: 'Right-handed', value: 'right' },
                                    { label: 'Left-handed', value: 'left' },
                                ]}
                                placeholder={{ label: "Select Batting Style", value: '' }}
                                style={{
                                    inputIOS: [styles.selectDropdown, errors.battingStyle && styles.errorBorder],
                                    inputAndroid: [styles.selectDropdown, errors.battingStyle && styles.errorBorder]
                                }}
                                value={form.battingStyle}
                            />

                            <RNPickerSelect
                                onValueChange={(value) => setForm({ ...form, bowlingStyle: value })}
                                items={[
                                    { label: 'Fast', value: 'fast' },
                                    { label: 'Spin', value: 'spin' },
                                ]}
                                placeholder={{ label: "Select Bowling Style", value: '' }}
                                style={{
                                    inputIOS: [styles.selectDropdown, errors.bowlingStyle && styles.errorBorder],
                                    inputAndroid: [styles.selectDropdown, errors.bowlingStyle && styles.errorBorder]
                                }}
                                value={form.bowlingStyle}
                            />

                            <RNPickerSelect
                                onValueChange={(value) => setForm({ ...form, playerRole: value })}
                                items={[
                                    { label: 'Batsman', value: 'batsman' },
                                    { label: 'Bowler', value: 'bowler' },
                                    { label: 'All-Rounder', value: 'all-rounder' },
                                    { label: 'Wicket-Keeper', value: 'wicket-keeper' },
                                ]}
                                placeholder={{ label: "Select Player Role", value: '' }}
                                style={{
                                    inputIOS: [styles.selectDropdown, errors.playerRole && styles.errorBorder],
                                    inputAndroid: [styles.selectDropdown, errors.playerRole && styles.errorBorder]
                                }}
                                value={form.playerRole}
                            />

                            <View style={styles.captainContainer}>
                            <Text style={styles.captainLabel}>Captain</Text>
                            {/* <CheckBox
                                    value={form.isCaptain}
                                    onValueChange={(newValue: any) => {
                                        if (newValue && currentCaptain !== null && form.id !== currentCaptain) {
                                            return;
                                        }
                                        setForm({ ...form, isCaptain: newValue });
                                    }}
                                    disabled={currentCaptain !== null && form.id !== currentCaptain}
                                /> */}
                                <Switch
                                    value={form.isCaptain}
                                    onValueChange={(newValue:any) => {
                                        if (newValue && currentCaptain !== null && form.id !== currentCaptain) {
                                        alert('A captain is already selected.');
                                        return;
                                        }
                                        setForm({ ...form, isCaptain: newValue });
                                    }}
                                    />
                                </View>

                            <TouchableOpacity style={styles.addButton} onPress={handleAdd} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                                { loader ? (<ActivityIndicator size='small' color="#fff" style={{paddingTop: 6, paddingBottom: 6}}/>) : <Text style={styles.addButtonText}>{isEditing ? 'Save Changes' : 'Add Player'} </Text> }
                            </TouchableOpacity>
                        </ScrollView>
                        {/* <CustomToast
                            message="Added successful!"
                            visible={toastVisible}
                            onHide={() => setToastVisible(false)}
                        /> */}
                    <PrimaryToast config={toastConfig} visibilityTime={2000}/>
                    </View>
                </AppModal>
            </SafeAreaView>
        </View>)
    }
    </ScrollView>
   </>);
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBackground: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
        paddingHorizontal: 12,
        paddingVertical: 20,
        
    },
    titleWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal:4
    },
    teamLogo: {
        width: 100,
        height: 100,
        resizeMode: 'contain',
        backgroundColor: '#fff',
        borderRadius: 100,
        overflow: 'hidden',
    },
    skeletonTeamLogo: {
        width: 100,
        height: 100,
        borderRadius: 100,
        resizeMode: 'contain',
    },
    teamName: {
        fontSize: 20,
        color: '#fff',
        fontFamily: 'SairaSemiBold',
        textAlign:'center',
        marginLeft:12
    },
    skeletonTeamName: {
        width: '70%',
        height: 15,
        marginBottom: 15,
    },
    CTAcontainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: 200,
        height: 40,
        marginHorizontal: 'auto',
        position: 'relative',
    },
    mainLabel: {
        backgroundColor: '#FBC638',
        paddingVertical: 6,
        paddingHorizontal: 10,
        transform: [{ skewX: '-20deg' }],
        zIndex: 1,
        width: '100%',
    },
    skeletonMainLabel: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        transform: [{ skewX: '-20deg' }],
        zIndex: 1,
        width: '100%',
        height: 28,
    },
    addNewPlayer: {
        color: 'black',
        fontFamily:'SairaBold',
        fontSize: 14,
        transform: [{ skewX: '10deg' }],
        textAlign: 'center',
        width: 'auto',
        height:'auto'
    },
    shadow: {
        position: 'absolute',
        left: 6,
        top: 6,
        width: '100%',
        height: '100%',
        backgroundColor: '#6225E6',
        transform: [{ skewX: '-20deg' }],
    },
    modal: {
        justifyContent: 'flex-end',
        margin: 0,
    },
    drawer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    modalHeader: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        flexDirection:'row',
        justifyContent:'space-between',
        alignContent:'center'
    },
    modalTitle: {
        fontFamily: 'SairaSemiBold',
        fontSize: 25,
        color: '#FBC638',
        textAlign: 'center'
    },
    formFieldWrapper: {
        marginTop: 10,
        padding: 12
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
    uploadButton: {
        backgroundColor: '#fdf7ff',
        paddingVertical: 10,
        alignItems: 'center',
        marginBottom: 20,
        borderRadius: 5,
        borderWidth:1,
        borderColor:'#fdf7ff',
        flexDirection:'row',
        justifyContent:'space-between',
        paddingHorizontal:12,
    },
    uploadText: {
        color: '#614092',
        fontSize: 16,
        fontFamily: 'SairaSemiBold',
    },
    addButton: {
        backgroundColor: '#FBC638',
        padding: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    addButtonText: {
        color: '#000',
        fontSize: 20,
        fontFamily: 'SairaSemiBold',
    },
    errorBorder:{
        borderWidth:2,
        borderColor:'red'
    },
    selectDropdown:{
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 5,
        marginBottom: 15,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    logo: {
        width: 25,
        height: 25,
        resizeMode: 'contain',
      },
      closeIconContainer:{
       marginTop:6
      },
      submitCTAContainer: {
        overflow: 'hidden',
        borderRadius: 30,
        margin:10,
    },
    submiCta: {
        backgroundColor: '#614092',
        paddingVertical: 12,
        alignItems: 'center',
        margin:0
    },
    submiCtaText: {
        color: '#fff',
        fontSize: 20,
        fontFamily: 'SairaSemiBold',
    },
    captainContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
        paddingHorizontal: 10,
        justifyContent: 'center'
      },
      captainLabel: {
        fontSize: 16,
        color: '#333',
        marginRight: 10,
      },
      captainCheckbox: {
        width: 20,
        height: 20,
        borderWidth: 2,
        borderColor: '#8542D8',
        backgroundColor: '#fff',
      },
    skeletonPlayerContainer: {
        padding: 10,
    },
    skeletonPlayerCard: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
        width: "100%",
        height: 402,
    },
    skeletonBgImage: {
        opacity: 0.1,
        resizeMode: 'cover',
    },
    skeletonBgImageContainer: {
        flex: 1,
    },
    skeletonPlayerImageContainer: {
        width: 120,
        height: 120,
        borderRadius: 100,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    skeletonRow:{
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    skeletonLabel: {
        width: '100%',
        // width: "47%",
        height: 16,
    },
    skeletonCTA_Container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20,
        marginVertical: 10,
    },
    skeletonActionCTA: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        flex: 1,
        justifyContent: 'center',
        height: 40,
    },
});

