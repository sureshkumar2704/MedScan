import React, { useState } from 'react';
import { View, Text, Button, Image, StyleSheet, ActivityIndicator, ScrollView, Alert, TouchableOpacity, Linking, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../api/client';

const ScanPrescriptionScreen = ({ navigation }) => {
  const [image, setImage] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const imageMediaType =
    ImagePicker?.MediaType?.Images ??
    ImagePicker?.MediaTypeOptions?.Images;

  const pickImage = async () => {
    try {
      console.log('Opening gallery picker...');

      // On some Android versions Photo Picker may work without permissions,
      // but permission denial can also cause the picker to do nothing.
      const current = await ImagePicker.getMediaLibraryPermissionsAsync();
      let permission = current;

      if (!current.granted && current.canAskAgain) {
        permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }

      if (!permission.granted) {
        Alert.alert(
          'Permission needed',
          'Gallery access is required to upload a photo. Please allow Photos/Media permission in Settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        ...(imageMediaType ? { mediaTypes: imageMediaType } : {}),
        allowsEditing: true,
        quality: 0.6,
        selectionLimit: 1,
      });

      console.log('Gallery picker result:', { canceled: result?.canceled, assetsCount: result?.assets?.length });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
        setScanResult(null);
        processImage(result.assets[0]);
      }
    } catch (e) {
      console.error('Gallery picker failed:', e?.message || e);
      Alert.alert('Gallery Error', 'Unable to open gallery. Please try again.');
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Camera access is required to scan medicine.");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.6,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setScanResult(null);
      processImage(result.assets[0]);
    }
  };

  const processImage = async (asset) => {
    setLoading(true);
    console.log('Scan asset:', { uri: asset?.uri, fileName: asset?.fileName, fileSize: asset?.fileSize, mimeType: asset?.mimeType });
    const formData = new FormData();

    if (Platform.OS === 'web') {
      // On web, the uri is a data-URI or blob-URL. We must convert it to a
      // real Blob/File so the browser FormData can serialise it properly.
      try {
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const fileName = asset.fileName || 'scan.jpg';
        const file = new File([blob], fileName, { type: asset.mimeType || 'image/jpeg' });
        formData.append('image', file);
      } catch (blobErr) {
        console.error('Failed to convert image URI to blob:', blobErr?.message);
        Alert.alert('Scan Error', 'Could not read the selected image.');
        setLoading(false);
        return;
      }
    } else {
      // React Native: the {uri, type, name} shorthand is supported natively.
      formData.append('image', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: asset.fileName || 'scan.jpg',
      });
    }

    try {
      const token = await AsyncStorage.getItem('userToken');
      const res = await fetch(`${API_URL}/prescriptions/scan`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const text = await res.text();
      if (!res.ok) {
        console.error('Scan upload failed:', res.status, text.slice(0, 300));
        throw new Error(`Scan failed with status ${res.status}`);
      }
      setScanResult(JSON.parse(text));
    } catch (e) {
      console.error('Scan upload error:', e?.message);
      Alert.alert("Scan Error", "Failed to process image.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = (medicine) => {
    navigation.navigate('AddMedicine', {
      extractedName: medicine.name,
      extractedDosage: medicine.dosage, // "500 mg"
      extractedType: medicine.type,     // "TABLET"
      extractedFrequency: medicine.frequency,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Scan Medicine</Text>
      <Text style={styles.subtitle}>
        Take a clear photo of your prescription or the medicine packaging/strip to scan details.
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={takePhoto}>
          <Text style={styles.actionBtnText}>📷 Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={pickImage}>
          <Text style={styles.actionBtnText}>🖼️ Gallery</Text>
        </TouchableOpacity>
      </View>

      {image && <Image source={{ uri: image }} style={styles.image} />}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498db" />
          <Text style={styles.loadingText}>Analyzing & Verifying...</Text>
        </View>
      )}

      {scanResult && scanResult.success && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>✅ Verified Medicines</Text>
          <Text style={styles.resultMeta}>Matched against our database</Text>

          {scanResult.medicines.map((med, index) => (
            <View key={index} style={styles.medicineCard}>
              <View style={styles.medicineInfo}>
                <Text style={styles.medicineName}>{med.name}</Text>
                <Text style={styles.medicineType}>{med.type} • {med.dosage}</Text>
                <Text style={styles.medicineDesc}>{med.description}</Text>
                {med.frequency && (
                  <Text style={styles.medicineExtra}>Rx: {med.frequency}, {med.duration}</Text>
                )}
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => handleAddMedicine(med)}
              >
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          ))}

          {scanResult.medicines.length === 0 && (
            <Text style={styles.noMatchText}>No medicines matched from our database. Please try searching manually.</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f6f9fc' },
  heading: { fontSize: 24, fontWeight: '800', color: '#2c3e50', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#7f8c8d', marginBottom: 20, lineHeight: 20 },

  buttonRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  actionBtn: {
    flex: 1, backgroundColor: '#3498db', paddingVertical: 14,
    borderRadius: 12, alignItems: 'center', shadowColor: '#3498db', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 4 }
  },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  image: { width: '100%', height: 200, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#eee' },

  loadingContainer: { alignItems: 'center', marginVertical: 20 },
  loadingText: { marginTop: 10, color: '#7f8c8d', fontSize: 14 },

  resultContainer: { marginTop: 10 },
  resultTitle: { fontSize: 18, fontWeight: '700', color: '#27ae60', marginBottom: 2 },
  resultMeta: { fontSize: 12, color: '#95a5a6', marginBottom: 15 },

  medicineCard: {
    flexDirection: 'row', backgroundColor: '#fff',
    padding: 16, borderRadius: 12, marginBottom: 12,
    alignItems: 'center', elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4,
  },
  medicineInfo: { flex: 1, paddingRight: 10 },
  medicineName: { fontSize: 17, fontWeight: '700', color: '#2c3e50' },
  medicineType: { fontSize: 13, color: '#7f8c8d', marginTop: 2, fontWeight: '600', textTransform: 'uppercase' },
  medicineDesc: { fontSize: 12, color: '#95a5a6', marginTop: 4, fontStyle: 'italic' },
  medicineExtra: { fontSize: 12, color: '#2980b9', marginTop: 6, fontWeight: '500' },

  addBtn: {
    backgroundColor: '#3498db', paddingVertical: 10, paddingHorizontal: 18,
    borderRadius: 20,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  noMatchText: { color: '#e74c3c', fontSize: 14, textAlign: 'center', marginTop: 10 }
});

export default ScanPrescriptionScreen;
