import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, Button, StyleSheet, FlatList, Alert, TouchableOpacity, Platform } from 'react-native';
import * as Contacts from 'expo-contacts';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

const AddGroupScreen = ({ navigation }) => {
  const { userInfo } = useContext(AuthContext);
  const [groupName, setGroupName] = useState('');
  const [hasPermission, setHasPermission] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [registeredContacts, setRegisteredContacts] = useState([]);

  useEffect(() => {
    (async () => {
      if (Platform.OS === 'web') {
        setHasPermission(false);
        return;
      }

      const { status } = await Contacts.requestPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status === 'granted') {
          const { data } = await Contacts.getContactsAsync({
            fields: [Contacts.Fields.PhoneNumbers],
          });
          setContacts(data);
      }
    })();
  }, []);

  const checkContacts = async () => {
    if (contacts.length === 0) return;
    
    // Extract phone numbers
    // Note: Phone number normalization is tricky (removing spaces, dashes, country codes).
    // For this MVP we send raw and assume backend might fuzzy match or user entered plain +123456...
    const phones = contacts
        .flatMap(c => c.phoneNumbers || [])
        .map(p => p.number?.replace(/\D/g,'')) // Remove non-digits
        .filter(p => p);

    try {
        const response = await api.post('/groups/contacts/check', phones);
        setRegisteredContacts(response.data); // List of Users
        if (response.data.length === 0) {
            Alert.alert("Info", "No contacts found who use MedScan.");
        }
    } catch (e) {
        console.error(e);
        Alert.alert("Error", "Failed to check contacts");
    }
  };

  const createGroup = async () => {
    if (!groupName) return Alert.alert("Error", "Enter group name");
    
    try {
        const res = await api.post(`/groups/create?adminId=${userInfo.id}&groupName=${groupName}`);
        const groupId = res.data.id;
        
        // Add selected members (Logic simplified: assume all 'checked' are added)
        // ideally UI would have checkboxes.
        // For MVP: Auto-add all discovered registered contacts
        for (const user of registeredContacts) {
            await api.post(`/groups/${groupId}/join?userId=${user.id}`);
        }
        
        Alert.alert("Success", "Group created and members added!");
        navigation.goBack();
    } catch (e) {
        console.error(e);
        Alert.alert("Error", "Failed to create group");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Group Name</Text>
      <TextInput style={styles.input} value={groupName} onChangeText={setGroupName} placeholder="e.g. Family Care" />
      
      <Button title="Find Members from Contacts" onPress={checkContacts} disabled={!hasPermission} />
      
      {registeredContacts.length > 0 && (
          <View style={styles.list}>
              <Text style={styles.subTitle}>Found Users:</Text>
              <FlatList
                data={registeredContacts}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => <Text style={styles.userItem}>{item.fullName} ({item.username})</Text>}
              />
              <Text style={styles.hint}>These users will be added to the group.</Text>
          </View>
      )}

      <View style={{marginTop: 20}}>
          <Button title="Create Group" onPress={createGroup} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 16, marginBottom: 5, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 15, backgroundColor: '#fff' },
  list: { marginTop: 20, maxHeight: 200 },
  subTitle: { fontWeight: 'bold', marginBottom: 10 },
  userItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  hint: { color: '#666', fontSize: 12, marginTop: 5, fontStyle: 'italic' }
});

export default AddGroupScreen;
