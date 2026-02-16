import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, FlatList } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { scheduleMedicationReminder } from '../services/NotificationService';

const AddMedicineScreen = ({ navigation, route }) => {
  const { userInfo } = useContext(AuthContext);
  
  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('TABLET');
  const [doseAmount, setDoseAmount] = useState('1');  
  const [doseUnit, setDoseUnit] = useState('Tablet'); 
  const [currentStock, setCurrentStock] = useState('');
  const [times, setTimes] = useState([new Date()]); // Array of date objects
  
  // Search State
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // Date Picker State
  const [showPicker, setShowPicker] = useState(false);
  const [currentPickerIndex, setCurrentPickerIndex] = useState(0);

  useEffect(() => {
    // If we came from Scan Screen with a VERIFIED medicine
    if (route.params?.extractedName) {
      setName(route.params.extractedName);
      if (route.params.extractedType) setType(route.params.extractedType);
      if (route.params.extractedDosage) {
          // Attempt to parse dosage: "500 mg" -> amount=500, unit=mg
          const parts = route.params.extractedDosage.split(' ');
          if (parts.length > 0 && !isNaN(parts[0])) setDoseAmount(parts[0]);
          if (parts.length > 1) setDoseUnit(parts[1]);
      }
    }
  }, [route.params]);

  // Typeahead Logic
  const handleNameChange = async (text) => {
    setName(text);
    if (text.length > 2) {
        try {
            const res = await api.get(`/medicines/search?query=${text}`);
            setSearchResults(res.data);
            setShowResults(true);
        } catch (e) {
            console.log(e);
        }
    } else {
        setSearchResults([]);
        setShowResults(false);
    }
  };

  const selectMedicine = (med) => {
      setName(med.name);
      setType(med.type);
      // setDoseUnit(med.dosageStrength); // Optional: could parse strength
      setSearchResults([]);
      setShowResults(false);
      // Hide keyboard?
  };

  const handleAddTime = () => {
    setTimes([...times, new Date()]);
  };

  const onTimeChange = (event, selectedDate) => {
    const currentDate = selectedDate || times[currentPickerIndex];
    setShowPicker(Platform.OS === 'ios');
    
    const newTimes = [...times];
    newTimes[currentPickerIndex] = currentDate;
    setTimes(newTimes);
  };

  const showTimepicker = (index) => {
    setCurrentPickerIndex(index);
    setShowPicker(true);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const removeTime = (index) => {
    const newTimes = [...times];
    newTimes.splice(index, 1);
    setTimes(newTimes);
  };

  const handleSave = async () => {
    if (!name || !doseAmount) {
        Alert.alert("Error", "Please fill in medicine name and dosage.");
        return;
    }
    try {
        // 1. Save Medicine (or Find existing if we want de-duplication)
        // For MVP, we just create a new record or rely on name matching in backend if implemented.
        const medResponse = await api.post('/medicines', {
            name,
            dosageStrength: `${doseAmount} ${doseUnit}`, 
            type,
            manufacturer: 'Unknown' 
        });
        
        const medicineId = medResponse.data.id;
        
        // 2. Schedule
        const formattedTimes = times.map(t => {
            return t.getHours().toString().padStart(2, '0') + ":" + t.getMinutes().toString().padStart(2, '0') + ":00";
        });

        const schedulePayload = {
            startDate: new Date().toISOString().split('T')[0],
            frequencyType: 'DAILY',
            times: formattedTimes,
            doseAmount: parseFloat(doseAmount) || 0,
            doseUnit: doseUnit,
            currentStock: parseInt(currentStock) || 0
        };

        await api.post(`/schedules/user/${userInfo.id}/medicine/${medicineId}`, schedulePayload);
        
        // 3. Schedule Local Notifications
        for (const t of times) {
            await scheduleMedicationReminder(name, t.getHours(), t.getMinutes());
        }

        Alert.alert("Success", "Medicine scheduled and reminders set!");
        navigation.navigate('Dashboard');

    } catch (e) {
        console.error(e);
        Alert.alert("Error", "Failed to save medicine");
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        
        <Text style={styles.label}>Medicine Name</Text>
        <View style={styles.autocompleteContainer}>
            <TextInput 
                style={styles.input} 
                value={name} 
                onChangeText={handleNameChange} 
                placeholder="Type to search (e.g. Para...)" 
            />
            {showResults && searchResults.length > 0 && (
                <View style={styles.resultsList}>
                    {searchResults.map(item => (
                        <TouchableOpacity key={item.id} onPress={() => selectMedicine(item)} style={styles.resultItem}>
                            <Text style={styles.resultMainText}>{item.name}</Text>
                            <Text style={styles.resultSubText}>{item.description}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>

        <Text style={styles.label}>Type</Text>
        <View style={styles.row}>
            {['TABLET', 'SYRUP', 'INJECTION', 'OTHER'].map(t => (
                <TouchableOpacity 
                    key={t} 
                    style={[styles.typeBtn, type === t && styles.typeBtnActive]} 
                    onPress={() => setType(t)}>
                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>{t}</Text>
                </TouchableOpacity>
            ))}
        </View>

        <Text style={styles.label}>Dosage per Dose</Text>
        <View style={styles.row}>
            <TextInput 
              style={[styles.input, {flex:1, marginRight:5}]} 
              value={doseAmount} 
              onChangeText={setDoseAmount} 
              placeholder="Amount (e.g. 1)" 
              keyboardType="numeric"
            />
            <TextInput 
              style={[styles.input, {flex:1, marginLeft:5}]} 
              value={doseUnit} 
              onChangeText={setDoseUnit} 
              placeholder="Unit (e.g. Tablet)" 
            />
        </View>

        <Text style={styles.label}>Current Stock / Inventory</Text>
        <TextInput 
          style={styles.input} 
          value={currentStock} 
          onChangeText={setCurrentStock} 
          placeholder="Total count or volume (e.g. 30)" 
          keyboardType="numeric"
        />

        <Text style={styles.label}>Reminder Times</Text>
        {times.map((time, index) => (
          <View key={index} style={styles.timeRow}>
              {Platform.OS === 'web' ? (
                <Text style={styles.timeText}>{formatTime(time)} (Web Picker Not Implemented)</Text>
              ) : (
                <TouchableOpacity onPress={() => showTimepicker(index)} style={styles.timeButton}>
                    <Text style={styles.timeText}>
                        {formatTime(time)}
                    </Text>
                </TouchableOpacity>
              )}
              {times.length > 1 && (
                  <Button title="X" onPress={() => removeTime(index)} color="#e74c3c" />
              )}
          </View>
        ))}
        <Button title="+ Add Another Time" onPress={handleAddTime} />

        {showPicker && Platform.OS !== 'web' && (
          <DateTimePicker
            testID="dateTimePicker"
            value={times[currentPickerIndex]}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={onTimeChange}
          />
        )}

        <View style={styles.spacer} />
        <Button title="Save Schedule" onPress={handleSave} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f9fc' },
  scrollContent: { padding: 20, paddingBottom: 50 },
  label: { fontSize: 15, marginBottom: 8, fontWeight: '600', color: '#34495e', marginTop: 10 },
  input: { 
      borderWidth: 1, borderColor: '#bdc3c7', borderRadius: 8, 
      padding: 12, marginBottom: 15, backgroundColor: '#fff', fontSize: 16 
  },
  
  // Autocomplete
  autocompleteContainer: { zIndex: 10 }, // Ensure it floats above
  resultsList: {
      position: 'absolute', top: 55, left: 0, right: 0,
      backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd',
      borderRadius: 8, elevation: 5, maxHeight: 200
  },
  resultItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  resultMainText: { fontWeight: '700', fontSize: 16, color: '#2c3e50' },
  resultSubText: { fontSize: 12, color: '#7f8c8d' },

  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  
  typeBtn: { 
      flex: 1, padding: 10, borderWidth: 1, borderColor: '#bdc3c7', 
      borderRadius: 20, marginHorizontal: 2, alignItems: 'center' 
  },
  typeBtnActive: { backgroundColor: '#3498db', borderColor: '#3498db' },
  typeText: { fontSize: 10, fontWeight: '600', color: '#7f8c8d' },
  typeTextActive: { color: '#fff' },

  timeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  timeButton: { flex: 1, padding: 14, backgroundColor: '#ecf0f1', borderRadius: 8, marginRight: 10 },
  timeText: { fontSize: 16, fontWeight: '600', color: '#2c3e50', textAlign: 'center' },
  spacer: { marginVertical: 20 }
});

export default AddMedicineScreen;
