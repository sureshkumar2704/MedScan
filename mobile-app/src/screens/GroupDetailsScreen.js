import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

const GroupDetailsScreen = ({ route, navigation }) => {
  const { groupId, groupName } = route.params;
  const { userInfo } = useContext(AuthContext);
  const [members, setMembers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [membersRes, logsRes] = await Promise.all([
          api.get(`/groups/members/${groupId}`),
          api.get(`/adherence/group/${groupId}`)
        ]);
        setMembers(membersRes.data);
        // Sort logs by time descending
        const sortedLogs = logsRes.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setLogs(sortedLogs);
      } catch (error) {
        console.error("Failed to fetch group details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [groupId]);

  const getUserName = (id) => {
    const member = members.find(m => m.id === id);
    return member ? member.username : `User ${id}`;
  };

  const renderLogItem = ({ item }) => (
    <View style={styles.logItem}>
      <View style={styles.logHeader}>
        <Text style={styles.logUser}>{getUserName(item.userId)}</Text>
        <Text style={styles.logTime}>{new Date(item.timestamp).toLocaleString()}</Text>
      </View>
      <View style={styles.logBody}>
         <Text style={[styles.logStatus, 
            item.status === 'TAKEN' ? styles.statusTaken : styles.statusMissed
         ]}>
           {item.status}
         </Text>
         {item.reason ? <Text style={styles.reason}>Note: {item.reason}</Text> : null}
      </View>
    </View>
  );

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#4a90e2" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{groupName}</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Members ({members.length})</Text>
        <View style={styles.memberList}>
            {members.map(m => (
                <Text key={m.id} style={styles.memberTag}>{m.username}</Text>
            ))}
        </View>
      </View>

      <View style={styles.sectionExpanded}>
        <Text style={styles.sectionTitle}>Recent Adherence Activity</Text>
        <FlatList
            data={logs}
            keyExtractor={item => item.id || Math.random().toString()}
            renderItem={renderLogItem}
            ListEmptyComponent={<Text style={styles.emptyText}>No recent activity recorded.</Text>}
            contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f7fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 26, fontWeight: 'bold', color: '#2c3e50', marginBottom: 20 },
  section: { marginBottom: 20 },
  sectionExpanded: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#34495e', marginBottom: 10 },
  memberList: { flexDirection: 'row', flexWrap: 'wrap' },
  memberTag: { 
      backgroundColor: '#e1e8ed', 
      paddingVertical: 5, 
      paddingHorizontal: 12, 
      borderRadius: 15, 
      marginRight: 8, 
      marginBottom: 8,
      color: '#2c3e50'
  },
  logItem: { 
      backgroundColor: 'white', 
      borderRadius: 10, 
      padding: 15, 
      marginBottom: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2
  },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  logUser: { fontWeight: 'bold', fontSize: 16, color: '#2c3e50' },
  logTime: { fontSize: 12, color: '#7f8c8d' },
  logBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logStatus: { fontWeight: 'bold', fontSize: 14 },
  statusTaken: { color: '#2ecc71' },
  statusMissed: { color: '#e74c3c' },
  reason: { fontStyle: 'italic', color: '#95a5a6', fontSize: 12 },
  emptyText: { textAlign: 'center', color: '#bdc3c7', marginTop: 20 }
});

export default GroupDetailsScreen;
