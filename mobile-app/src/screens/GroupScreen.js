import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Button, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

const GroupScreen = ({ navigation }) => {
  const { userInfo } = useContext(AuthContext);
  const [groups, setGroups] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGroups = async () => {
    if (!userInfo?.id) return;
    try {
      const response = await api.get(`/groups/user/${userInfo.id}`);
      setGroups(response.data);
    } catch (error) {
      console.error('Failed to fetch groups', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  }, [userInfo]);

  useFocusEffect(
    useCallback(() => {
      fetchGroups();
    }, [userInfo])
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('GroupDetails', { groupId: item.id, groupName: item.groupName })}
    >
      <View>
        <Text style={styles.cardTitle}>{item.groupName}</Text>
        <Text style={styles.cardSubtitle}>Admin: {item.admin.id === userInfo.id ? 'You' : 'Other'}</Text>
      </View>
      <Text style={styles.arrow}>{'>'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>My Care Groups</Text>
      <FlatList
        data={groups}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={<Text style={styles.emptyText}>You are not in any groups yet.</Text>}
        contentContainerStyle={styles.listContent}
      />
      <View style={styles.buttonContainer}>
        <Button title="Create New Group" color="#4a90e2" onPress={() => navigation.navigate('AddGroup')} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#f5f7fa',
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    color: '#34495e' 
  },
  listContent: {
    paddingBottom: 80,
  },
  card: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20, 
    backgroundColor: '#ffffff', 
    marginBottom: 15, 
    borderRadius: 15, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 4,
  },
  arrow: {
    fontSize: 20,
    color: '#bdc3c7',
  },
  emptyText: { 
    textAlign: 'center', 
    marginTop: 50, 
    color: '#95a5a6', 
    fontSize: 16 
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  }
});

export default GroupScreen;
