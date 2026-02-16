import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const MedicationItem = ({ schedule, onTaken }) => {
  const { medicine, scheduleTimes } = schedule;
  
  // For simplicity, just showing the medicine name and first time
  // In reality, this would filter for "Today" and show specific times
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.medName}>{medicine.name}</Text>
        <Text style={styles.details}>Take: {schedule.doseAmount} {schedule.doseUnit} ({medicine.type})</Text>
        <Text style={[styles.stock, schedule.currentStock <= 5 ? styles.lowStock : null]}>
            Stock: {schedule.currentStock} left
        </Text>
        <Text style={styles.time}>{scheduleTimes && scheduleTimes.map(t => t.scheduledTime).join(', ')}</Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={onTaken}>
        <Text style={styles.buttonText}>Take</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  medName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  details: {
    color: '#666',
  },
  time: {
    marginTop: 5,
    fontWeight: '600',
    color: '#007AFF',
  },
  stock: {
    fontSize: 12,
    marginTop: 2,
    color: 'green'
  },
  lowStock: {
    color: 'red',
    fontWeight: 'bold'
  },
  button: {
    backgroundColor: '#4CD964',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});

export default MedicationItem;
