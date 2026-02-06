import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const LiveStatusBadge = ({ status, userCount }: { status: string, userCount: number }) => {
  if (!['active' , 'Live'].includes(status) ) return null;

  return (
    <LinearGradient
      colors={['#8542D8', '#9D3ADF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.userContainer}
    >
      <Ionicons name="eye" size={14} color="#fff" />
      <Text style={styles.activeUsersText}>
        {userCount > 999 ? `${(userCount / 1000).toFixed(1)}k` : userCount}
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 20,
    elevation: 2,
  },
  activeUsersText: {
    fontSize: 10,
    marginLeft: 6,
    color: '#fff',
    fontFamily: 'SairaRegular',
  },
});

export default LiveStatusBadge;
