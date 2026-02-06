import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { View, Text, StyleSheet } from 'react-native';

const NoResults = ({ message }: { message: string }) => (
  <View style={styles.container}>
    <View style={styles.card}>
      <MaterialCommunityIcons
        name="calendar-blank"
        size={56}
        color="#8542D8"
      />
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.hint}>
        Try adjusting your filters or check back later
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 24,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    minWidth: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  message: {
    fontFamily: 'SairaSemiBold',
    fontSize: 18,
    color: '#8542D8',
    marginTop: 16,
    textAlign: 'center',
  },
  hint: {
    fontFamily: 'SairaRegular',
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default NoResults;
