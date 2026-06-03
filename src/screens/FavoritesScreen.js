import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../data/AppContext';
import { fetchStations, hesaplaDurum } from '../data/firestoreService';
import { getStatusColor, getStatusText } from '../data/mockData';

export default function FavoritesScreen() {
  const { favorites, removeFavorite } = useApp();
  const [activeTab, setActiveTab] = useState('Metro');
  const [stationMap, setStationMap] = useState({});
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchStations();
        const map = {};
        data.forEach(s => { map[s.id] = s; });
        setStationMap(map);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []));

  const filtered = favorites.filter(f => f.type === activeTab);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorilerim</Text>
        <Text style={styles.subtitle}>{favorites.length} durak kaydedildi</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.tabRow}>
          {['Metro', 'İZBAN'].map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Ionicons
                name={tab === 'Metro' ? 'subway' : 'train'}
                size={18}
                color={activeTab === tab ? '#fff' : '#64748b'}
              />
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#0f2444" />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={60} color="#e2e8f0" />
            <Text style={styles.emptyTitle}>Henüz favori yok</Text>
            <Text style={styles.emptyDesc}>
              {activeTab} durağı eklemek için Ana Sayfa'dan bir durak kartındaki kalp ikonuna tıklayın.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            renderItem={({ item }) => {
              const guncel = stationMap[item.id] || item;
              const asansorSonuc = hesaplaDurum(guncel.asansor, guncel.asansorOylar, guncel.asansorOylarTarihi);
              const merdivenSonuc = hesaplaDurum(guncel.yuruyenMerdiven, guncel.yuruyenMerdivenOylar, guncel.yuruyenMerdivenOylarTarihi);

              return (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardLeft}>
                      <View style={[styles.badge, { backgroundColor: item.type === 'Metro' ? '#1e3a5f' : '#0e7490' }]}>
                        <Text style={styles.badgeText}>{item.type}</Text>
                      </View>
                      <Text style={styles.cardName}>{item.name}</Text>
                    </View>
                    <TouchableOpacity onPress={() => removeFavorite(item.id)} style={styles.removeBtn}>
                      <Ionicons name="heart" size={22} color="#dc2626" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.statusRow}>
                    <View style={styles.statusItem}>
                      <Ionicons name="accessibility" size={16} color={getStatusColor(asansorSonuc.durum)} />
                      <Text style={styles.statusLabel}>Asansör</Text>
                      <View>
                        <Text style={[styles.statusVal, { color: getStatusColor(asansorSonuc.durum) }]}>
                          {getStatusText(asansorSonuc.durum)}
                        </Text>
                        {asansorSonuc.dogrulanmis
                          ? <Text style={styles.dogrulandiText}>✓ Doğrulandı</Text>
                          : <Text style={styles.dogrulanmadiText}>(doğrulanmadı)</Text>
                        }
                      </View>
                    </View>
                    <View style={styles.sep} />
                    <View style={styles.statusItem}>
                      <Ionicons name="trending-up" size={16} color={getStatusColor(merdivenSonuc.durum)} />
                      <Text style={styles.statusLabel}>Y. Merdiven</Text>
                      <View>
                        <Text style={[styles.statusVal, { color: getStatusColor(merdivenSonuc.durum) }]}>
                          {getStatusText(merdivenSonuc.durum)}
                        </Text>
                        {merdivenSonuc.dogrulanmis
                          ? <Text style={styles.dogrulandiText}>✓ Doğrulandı</Text>
                          : <Text style={styles.dogrulanmadiText}>(doğrulanmadı)</Text>
                        }
                      </View>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f2444' },
  header: { backgroundColor: '#0f2444', padding: 20, paddingTop: 20, paddingBottom: 24 },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: '#93c5fd', marginTop: 4 },
  body: { flex: 1, backgroundColor: '#f1f5f9' },
  tabRow: { flexDirection: 'row', margin: 16, gap: 10 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e2e8f0' },
  tabActive: { backgroundColor: '#0f2444', borderColor: '#0f2444' },
  tabText: { fontSize: 15, fontWeight: '700', color: '#64748b' },
  tabTextActive: { color: '#fff' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#94a3b8' },
  emptyDesc: { fontSize: 14, color: '#cbd5e1', textAlign: 'center', lineHeight: 20 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardName: { fontSize: 16, fontWeight: '700', color: '#0f172a', flex: 1 },
  removeBtn: { padding: 4 },
  statusRow: { flexDirection: 'row', backgroundColor: '#f8fafc', borderRadius: 12, padding: 12 },
  statusItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusLabel: { fontSize: 12, color: '#64748b', flex: 1 },
  statusVal: { fontSize: 12, fontWeight: '700' },
  dogrulandiText: { fontSize: 10, color: '#16a34a', fontWeight: '700' },
  dogrulanmadiText: { fontSize: 10, color: '#94a3b8' },
  sep: { width: 1, height: 20, backgroundColor: '#e2e8f0', marginHorizontal: 10 },
});
