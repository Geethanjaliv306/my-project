import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const DateTimePickerComponent = () => {
  const [date, setDate] = useState(new Date());
  const [mode, setMode] = useState('date');
  const [show, setShow] = useState(false);

  const onChange = (event, selectedDate:any) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const showMode = (currentMode:any) => {
    setShow(true);
    setMode(currentMode);
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  return (
    <View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={showDatepicker} style={styles.button} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <Text style={styles.buttonText}>Show date picker</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={showTimepicker} style={styles.button} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <Text style={styles.buttonText}>Show time picker</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.dateTimeText}>
        Selected: {date.toLocaleString()}
      </Text>
      {(show || Platform.OS === 'ios') && (
        <DateTimePicker
          testID="dateTimePicker"
          value={date}
          mode={mode}
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChange}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#8542D8',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontFamily: 'SairaSemiBold',
  },
  dateTimeText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default DateTimePickerComponent;