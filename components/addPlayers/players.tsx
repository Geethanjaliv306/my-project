import React, { useEffect, useImperativeHandle, useState, forwardRef } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, ImageBackground, Vibration } from 'react-native';
import { API_URL, deletePlayer, fetchPlayers } from '@/app/services/service';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AppModal from '../common/AppModal';
import { ASSESTS_URL } from "@/app/services/service";
import { playerCardSkeleton } from '../common/skeletonLoader';

interface PlayerTableHandles {
    loadPlayers: () => void;
}

const PlayerTable = forwardRef<PlayerTableHandles, { openEditModal: (player: any) => void, refresh?: () => void, }>(({ openEditModal, refresh}, ref) => {
    const [players, setPlayers] = useState<any[]>([]);
    const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    console.log("full players" , players);

    players.map(player => {
        console.log(player.image);
        const image = `${ASSESTS_URL}/player_images/${player.image}`;

        console.log("full image" , image);
        return {
            ...player,
            image, 
        };
    });
    
    
    // Function to load players
    const loadPlayers = async () => {
        try {
            const data = await fetchPlayers(); 

            if (data && data.players) {
                setPlayers(data.players);
                setIsLoading(false);
            } else {
                console.error("No players found in the response.");
            }
        } catch (error) {
            console.error('Error fetching players:', error);
        }
    };

    useEffect(() => {
        loadPlayers();
    }, [refresh]);

    useImperativeHandle(ref, () => ({
        loadPlayers,
    }));

    const handleEdit = (player: any) => {
        Vibration.vibrate(20);
        openEditModal(player);
    };

    const handleDeleteConfirmation = (playerId: number) => {
        setSelectedPlayerId(playerId);
        setIsModalVisible(true);
    };

    const handleDelete = async () => {
        if (selectedPlayerId !== null) {
            try {
                await deletePlayer(selectedPlayerId);
                setPlayers(players.filter(player => player.id !== selectedPlayerId));
                setIsModalVisible(false);
            } catch (error) {
                console.error('Failed to delete player:', error);
            }
        }
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };
    return (
        <>
        {isLoading ? playerCardSkeleton() :
        (<ScrollView>
            <View style={styles.container}>
                {players.map(player => (
                    <View style={styles.card} key={player.id}>
                        <ImageBackground imageStyle={styles.bgImage} source={require('../../assets/images/backgrounds/batsman2.png')} style={styles.bgImagContainer}>
                            <View style={styles.imageContainer}>
                                <Image source={{ uri: `${ASSESTS_URL}/player_images/${player.image}` }} style={styles.image} accessibilityLabel={player.name} />
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Name of the Player:</Text>
                                <Text style={styles.value}>{player.name}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Email:</Text>
                                <Text style={styles.value}>{player.email}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Employee ID:</Text>
                                <Text style={styles.value}>{player.empid}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Phone Number:</Text>
                                <Text style={styles.value}>{player.phone}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Batting Style:</Text>
                                <Text style={styles.value}>{player.batting_style ? player.batting_style : '-'}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Bowling Style:</Text>
                                <Text style={styles.value}>{player.bowling_style ? player.bowling_style : '-'}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.label}>Player Role:</Text>
                                <Text style={styles.value}>{player.role}</Text>
                            </View>

                            {/* <View style={styles.CTA_Container}>
                                <TouchableOpacity style={[styles.actionCTA, styles.editBtn]} onPress={() => handleEdit(player)} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                                    <MaterialIcons name="edit" size={20} color="#fff" />
                                    <Text style={styles.actionCtaText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionCTA, styles.deleteBtn]} onPress={() => handleDeleteConfirmation(player.id)} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                                    <MaterialIcons name="delete" size={20} color="#fff" />
                                    <Text style={styles.actionCtaText}>Delete</Text>
                                </TouchableOpacity>
                            </View> */}
                        </ImageBackground>
                    </View>
                ))}
            </View>

            {/* Delete Confirmation Modal */}
            <AppModal isVisible={isModalVisible} onBackdropPress={handleCancel} onBackButtonPress={handleCancel}>
                <View style={styles.modalContainer}>
                    <Text style={styles.modalTitle}>Confirm Deletion</Text>
                    <Text style={styles.modalMessage}>Are you sure you want to delete this player?</Text>
                    <View style={styles.modalButtonsContainer}>
                        <TouchableOpacity onPress={handleDelete} style={styles.modalEditButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                            <Text style={styles.modalButtonEditText}>Yes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleCancel} style={styles.modalDeleteButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                            <Text style={styles.modalButtonDeleteText}>No</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </AppModal>
        </ScrollView>)}
        </>
    );
});

const styles = StyleSheet.create({
    container: {
        padding: 10,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    label: {
        flex: 1,
        fontFamily: 'SairaBold',
        color: '#333',
        flexWrap: 'wrap',
    },
    value: {
        flex: 1,
        color: '#555',
        fontFamily: 'SairaRegular',
        flexWrap: 'wrap',
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 100,
        // backgroundColor: 'transparent',
        backgroundColor: '#fff',
        borderColor:'#b0a8ba',
        borderWidth:1,
        marginBottom:10
    },
    imageContainer: {
        width: 120,
        height: 120,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bgImagContainer: {
        flex: 1,
    },
    bgImage: {
        opacity: 0.1,
        resizeMode: 'cover',
    },
    CTA_Container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20,
        marginVertical: 10,
    },
    actionCTA: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        flex: 1,
        justifyContent: 'center',
    },
    editBtn: {
        backgroundColor: '#5CB85C',
    },
    deleteBtn: {
        backgroundColor: '#D9534F',
    },
    actionCtaText: {
        color: '#fff',
        marginLeft: 8,
        fontSize: 16,
        fontFamily: 'SairaSemiBold',
    },
    modalContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 18,
        fontFamily: 'SairaSemiBold',
        marginBottom: 10,
    },
    modalMessage: {
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    modalButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    modalEditButton: {
        backgroundColor: '#D9534F',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 5,
    },
    modalDeleteButton: {
        backgroundColor: '#5CB85C',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 5,
    },
    modalButtonEditText: {
        color: '#fff',
        fontSize: 16,
    },
    modalButtonDeleteText: {
        color: '#fff',
        fontSize: 16,
    },
});

export default PlayerTable;
