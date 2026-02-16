import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import api from '../api/client';
import MedicationItem from '../components/MedicationItem';
import { useFocusEffect } from '@react-navigation/native';

const DashboardScreen = ({ navigation }) => {
  const { userInfo, logout } = useContext(AuthContext);
  const [schedules, setSchedules] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lowStockItems, setLowStockItems] = useState([]);

  const fetchData = async () => {
    try {
        const [schResponse, statsResponse] = await Promise.all([
            api.get(`/schedules/user/${userInfo.id}`),
            api.get(`/stats/user/${userInfo.id}`)
        ]);
        setSchedules(schResponse.data);
        setStats(statsResponse.data);

        // Calculate Low Stock Locally (simple threshold)
        const low = schResponse.data.filter(s => {
            if (s.currentStock === null) return false;
            // Simple logic: < 5 days worth or < 10 units
            return s.currentStock < 10; 
        });
        setLowStockItems(low);

    } catch (e) {
        console.error("Fetch Data Error", e);
    } finally {
        setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
        fetchData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleTakeDose = async (scheduleId) => {
    try {
        await api.post(`/adherence/log`, {
            scheduleId,
            userId: userInfo.id,
            status: 'TAKEN',
            timestamp: new Date().toISOString()
        });
        Alert.alert("Great Job!", "Dose recorded as Taken.");
        fetchData(); 
    } catch (e) {
        console.error(e);
        Alert.alert("Error", "Failed to record dose");
    }
  };

  if (loading) {
     return <View style={styles.centered}><ActivityIndicator size="large" color="#4a90e2" /></View>;
  }

  const getAdherenceColor = (rate) => {
      if (rate >= 80) return '#2ecc71'; 
      if (rate >= 50) return '#f1c40f'; 
      return '#e74c3c'; 
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={styles.header}>
            <View>
                <Text style={styles.welcomeLabel}>Welcome Back,</Text>
                <Text style={styles.username}>{userInfo.fullName || userInfo.username}</Text>
            </View>
            <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
        </View>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
            <View style={styles.alertCard}>
                <Text style={styles.alertTitle}>⚠️ Restock Needed</Text>
                {lowStockItems.map(item => (
                    <Text key={item.id} style={styles.alertText}>
                        • {item.medicine ? item.medicine.name : 'Medication'} is running low ({item.currentStock} left)
                    </Text>
                ))}
            </View>
        )}

        {stats && (
            <View style={styles.statsCard}>
                <Text style={styles.statsTitle}>Weekly Adherence</Text>
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: getAdherenceColor(stats.adherenceRate) }]}>
                            {stats.adherenceRate}%
                        </Text>
                        <Text style={styles.statLabel}>Score</Text>
                    </View>
                    <View style={styles.verticalLine} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.takenCount}</Text>
                        <Text style={styles.statLabel}>Taken</Text>
                    </View>
                    <View style={styles.verticalLine} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.missedCount}</Text>
                        <Text style={styles.statLabel}>Missed</Text>
                    </View>
                </View>
            </View>
        )}

        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ScanPrescription')}>
                <Text style={styles.scanLink}>📷 Scan Medicine</Text>
            </TouchableOpacity>
        </View>
        
        {schedules.length === 0 ? (
           <View style={styles.emptyContainer}>
               <Text style={styles.emptyText}>No medications scheduled for today.</Text>
               <TouchableOpacity style={styles.addMedBtn} onPress={() => navigation.navigate('AddMedicine')}>
                   <Text style={styles.addMedText}>+ Add Medication</Text>
               </TouchableOpacity>
           </View>
        ) : (
            <View style={styles.listContainer}>
                {schedules.map(item => (
                    <MedicationItem key={item.id} schedule={item} onTaken={() => handleTakeDose(item.id)} />
                ))}
            </View>
        )}
      </ScrollView>

      {/* FAB */}
      <View style={styles.fabContainer}>
         <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddMedicine')}>
            <Text style={styles.fabIcon}>+</Text>
         </TouchableOpacity>
      </View>

      <View style={styles.bottomNav}>
         <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Groups')}>
             <Text style={styles.navText}>Groups</Text>
         </TouchableOpacity>
         <View style={styles.navDivider}/>
         <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('History')}>
             <Text style={styles.navText}>History</Text>
         </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f9fc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f6f9fc' },
  header: {
    padding: 25, paddingTop: 50, backgroundColor: '#ffffff',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 5, marginBottom: 20,
  },
  welcomeLabel: { color: '#95a5a6', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  username: { fontSize: 24, fontWeight: '800', color: '#2c3e50', marginTop: 2 },
  logoutBtn: { paddingVertical: 8, paddingHorizontal: 15, backgroundColor: '#fee', borderRadius: 20 },
  logoutText: { color: '#e74c3c', fontWeight: '700', fontSize: 12 },

  // Alerts
  alertCard: { marginHorizontal: 20, marginBottom: 20, padding: 15, backgroundColor: '#fff3cd', borderRadius: 12, borderLeftWidth: 5, borderLeftColor: '#f1c40f' },
  alertTitle: { color: '#856404', fontWeight: '700', marginBottom: 5 },
  alertText: { color: '#856404', fontSize: 13, marginBottom: 2 },

  statsCard: {
      marginHorizontal: 20, marginBottom: 20, backgroundColor: '#ffffff',
      borderRadius: 16, padding: 20,
      shadowColor: '#3498db', shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1, shadowRadius: 15, elevation: 8,
  },
  statsTitle: { fontSize: 16, fontWeight: '700', color: '#34495e', marginBottom: 15, textAlign: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 28, fontWeight: '800', color: '#2c3e50' },
  statLabel: { fontSize: 12, color: '#95a5a6', fontWeight: '600', marginTop: 4 },
  verticalLine: { width: 1, height: 30, backgroundColor: '#ecf0f1' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 20, marginBottom: 15 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#34495e' },
  scanLink: { color: '#3498db', fontWeight: '700', fontSize: 14 },

  listContainer: { paddingHorizontal: 20 },
  emptyContainer: { alignItems: 'center', marginTop: 30 },
  emptyText: { textAlign: 'center', color: '#bdc3c7', marginBottom: 15, fontSize: 16 },
  addMedBtn: { backgroundColor: '#3498db', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 25 },
  addMedText: { color: 'white', fontWeight: 'bold' },

  fabContainer: { position: 'absolute', bottom: 90, right: 25 },
  fab: {
      width: 56, height: 56, borderRadius: 28, backgroundColor: '#3498db',
      justifyContent: 'center', alignItems: 'center',
      shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3, shadowRadius: 5, elevation: 8,
  },
  fabIcon: { color: 'white', fontSize: 30, marginTop: -4 },

  bottomNav: {
      position: 'absolute', bottom: 20, left: 20, right: 20, height: 60,
      borderRadius: 30, backgroundColor: 'white',
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly',
      shadowColor: '#000', shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.1, shadowRadius: 10, elevation: 10,
  },
  navItem: { padding: 10 },
  navText: { color: '#34495e', fontWeight: '700', fontSize: 14 },
  navDivider: { width: 1, height: 20, backgroundColor: '#ecf0f1' }
});

export default DashboardScreen;
