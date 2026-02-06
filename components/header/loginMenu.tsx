import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LoginOut } from '@/app/services/service';
import { isLoggedIn } from '@/app/services/authservice';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LoginMenu = ({ redirectAndCloseMenu }: any) => {
    const router = useRouter();
    const [authenticated, setAuthenticated] = useState(false);

    useEffect(() => {
        const checkAuthStatus = async () => {
            const loggedIn = await isLoggedIn();
            setAuthenticated(loggedIn);
        };
    
        checkAuthStatus();
    }, []);

    const gotoLogin = () => {
        if (!authenticated) {
            router.push('/login');
            redirectAndCloseMenu();
        }
    };

    const logout = async () => {
        if (authenticated) {
            try {
                const data = await LoginOut();
                if (data.success) {
                    await AsyncStorage.removeItem('authToken');
                    router.push('/');
                    setAuthenticated(false);
                }
            } catch (error) {
                console.error('Logout error:', error);
            }
        }
    };

    return (
        <View style={styles.menuContainer}>
            {!authenticated ? (
                <TouchableOpacity onPress={gotoLogin} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <Text style={styles.menuItem}>Login</Text>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity onPress={logout} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <Text style={styles.menuItem}>Logout</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    menuContainer: {
        position: 'absolute',
        top: 50,
        right: 2,
        paddingVertical: 8,
        backgroundColor: 'rgba(97, 64, 146, 1.00)',
        borderRadius: 5,
        width: 200,
        borderColor: 'rgba(0, 0, 0, 0.17)',
        borderWidth: 1,
    },
    menuItem: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        color: 'white',
        fontFamily:'SairaSemiBold'
    },
});
