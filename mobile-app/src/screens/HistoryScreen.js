import React, { useContext, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import api from '../api/client';

const STATUS_COLORS = {
  TAKEN: '#2ecc71',
  MISSED: '#e74c3c',
  SNOOZED: '#f39c12',
};

const STATUS_ICONS = {
  TAKEN: '✅',
  MISSED: '❌',
  SNOOZED: '⏰',
};

const FILTER_OPTIONS = ['All', 'TAKEN', 'MISSED', 'SNOOZED'];

const HistoryScreen = () => {
  const { userInfo } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/adherence/user/${userInfo.id}`);
        const sorted = res.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setHistory(sorted);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredHistory = filter === 'All'
    ? history
    : history.filter(item => item.status === filter);

  // Group by date
  const groupedByDate = filteredHistory.reduce((groups, item) => {
    const date = new Date(item.timestamp).toLocaleDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
    return groups;
  }, {});

  const sections = Object.entries(groupedByDate);

  const renderItem = (item) => {
    const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const statusColor = STATUS_COLORS[item.status] || '#999';
    const icon = STATUS_ICONS[item.status] || '📋';
    const verb = item.status === 'TAKEN' ? 'took' : item.status === 'MISSED' ? 'missed' : 'snoozed';

    return (
      <View style={styles.messageRow} key={item.id}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <View style={styles.messageBubble}>
          <Text style={styles.messageText}>
            {icon} You {verb} <Text style={styles.medicineName}>{item.medicineName || 'medication'}</Text>
          </Text>
          <Text style={styles.messageTime}>{time}</Text>
          {item.reason && <Text style={styles.messageReason}>{item.reason}</Text>}
        </View>
      </View>
    );
  };

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#3498db" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication History</Text>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        {FILTER_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.filterBtn, filter === opt && styles.filterBtnActive]}
            onPress={() => setFilter(opt)}
          >
            <Text style={[styles.filterText, filter === opt && styles.filterTextActive]}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Timeline */}
      {sections.length === 0 ? (
        <Text style={styles.empty}>No history recorded.</Text>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(item) => item[0]}
          renderItem={({ item }) => (
            <View style={styles.dateSection}>
              <View style={styles.dateBadge}>
                <Text style={styles.dateText}>{item[0]}</Text>
              </View>
              {item[1].map(log => renderItem(log))}
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f9fc', padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: '#2c3e50', marginBottom: 15 },

  // Filters
  filterBar: { flexDirection: 'row', marginBottom: 15 },
  filterBtn: {
    paddingVertical: 6, paddingHorizontal: 14,
    borderRadius: 20, backgroundColor: '#ecf0f1', marginRight: 8,
  },
  filterBtnActive: { backgroundColor: '#3498db' },
  filterText: { color: '#7f8c8d', fontWeight: '600', fontSize: 13 },
  filterTextActive: { color: '#fff' },

  // Timeline
  dateSection: { marginBottom: 20 },
  dateBadge: {
    alignSelf: 'center', backgroundColor: '#dfe6e9',
    paddingVertical: 4, paddingHorizontal: 16, borderRadius: 12, marginBottom: 10,
  },
  dateText: { color: '#636e72', fontSize: 12, fontWeight: '700' },

  messageRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 8, marginRight: 10 },
  messageBubble: {
    flex: 1, backgroundColor: '#fff',
    padding: 12, borderRadius: 12, borderTopLeftRadius: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  messageText: { fontSize: 15, color: '#2d3436' },
  medicineName: { fontWeight: '700', color: '#2c3e50' },
  messageTime: { fontSize: 11, color: '#b2bec3', marginTop: 4 },
  messageReason: { fontSize: 12, color: '#636e72', fontStyle: 'italic', marginTop: 4 },

  list: { paddingBottom: 20 },
  empty: { textAlign: 'center', marginTop: 40, color: '#b2bec3', fontSize: 16 },
});

export default HistoryScreen;
