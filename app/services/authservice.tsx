import AsyncStorage from '@react-native-async-storage/async-storage';

export const isLoggedIn = async (): Promise<boolean> => {
    try {
        const token = await AsyncStorage.getItem('authToken');
        return token !== null;
    } catch (error) {
        console.error('Error checking login status:', error);
        return false;
    }
};