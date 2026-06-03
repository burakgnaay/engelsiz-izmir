import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { fetchStations } from '../data/firestoreService';
import StationCard from '../components/StationCard';
import { useApp } from '../data/AppContext';

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function HomeScreen() {
  const { bildirimler, bildirimlerTemizle, checkFavoriNotifications } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Hepsi');
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nearbyMode, setNearbyMode] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const loadStations = useCallback(async () => {
    try {
      const data = await fetchStations();
      setStations(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadStations();
    checkFavoriNotifications();
  }, [loadStations, checkFavoriNotifications]));

  const handleNearby = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    // Önce loading state'i aç, konum bekleniyor göster
    setNearbyMode(true);
    setFilter('Hepsi');
    setUserLocation(null);
    setLocationLoading(true);
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserLocation(loc.coords);
    } finally {
      setLocationLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let list = stations.filter(s => {
      const matchesSearch = s.name.toLocaleLowerCase("tr-TR").includes(search.toLocaleLowerCase("tr-TR"));
      const matchesFilter = filter === 'Hepsi' || s.type === filter;
      return matchesSearch && matchesFilter;
    });
    if (nearbyMode && userLocation) {
      list = [...list].sort((a, b) => {
        if (!a.lat || !b.lat) return 0;
        const da = haversineDistance(userLocation.latitude, userLocation.longitude, a.lat, a.lng);
        const db = haversineDistance(userLocation.latitude, userLocation.longitude, b.lat, b.lng);
        return da - db;
      });
    }
    return list;
  }, [stations, search, filter, nearbyMode, userLocation]);

  const quickCards = [
    { label: 'Yakınımdaki Duraklar', icon: 'location', color: '#0891b2', bg: '#e0f7fa' },
    { label: 'Metro Durakları', icon: 'subway', color: '#1e3a5f', bg: '#e8eef7' },
    { label: 'İZBAN Durakları', icon: 'train', color: '#0e7490', bg: '#e0f7fa' },
  ];

  const sectionTitle = nearbyMode
    ? 'Yakınımdaki Duraklar'
    : search
    ? `"${search}" için sonuçlar`
    : filter === 'Hepsi'
    ? 'Tüm Duraklar'
    : `${filter} Durakları`;

  const showLocationLoading = nearbyMode && locationLoading;
  const showStations = !loading && !showLocationLoading;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.welcome}>Hoş Geldiniz 👋</Text>
            <Text style={styles.welcomeSub}>Durak durumlarını görüntüleyin</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => {
                if (bildirimler.length === 0) return;
                Alert.alert(
                  "Favori Durak Güncellemeleri",
                  bildirimler.join("\n"),
                  [{ text: "Tamam", onPress: bildirimlerTemizle }]
                );
              }}
            >
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              {bildirimler.length > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {bildirimler.length > 9 ? "9+" : bildirimler.length}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#64748b" style={{ marginLeft: 14 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Metro veya İZBAN durağı arayın"
              placeholderTextColor="#94a3b8"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')} style={{ marginRight: 12 }}>
                <Ionicons name="close-circle" size={18} color="#94a3b8" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {!search && (
          <>
            <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
              {quickCards.map((card, i) => (
                <TouchableOpacity key={i} style={[styles.quickCard, { backgroundColor: card.bg }]}
                  onPress={() => {
                    if (card.label.includes('Metro')) { setFilter('Metro'); setNearbyMode(false); setUserLocation(null); }
                    else if (card.label.includes('İZBAN')) { setFilter('İZBAN'); setNearbyMode(false); setUserLocation(null); }
                    else handleNearby();
                  }}>
                  <View style={[styles.quickIcon, { backgroundColor: card.color }]}>
                    <Ionicons name={card.icon} size={24} color="#fff" />
                  </View>
                  <Text style={[styles.quickLabel, { color: card.color }]}>{card.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <Text style={styles.sectionTitle}>
          {sectionTitle}
          {showStations && <Text style={styles.count}> ({filtered.length})</Text>}
        </Text>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#0f2444" />
            <Text style={styles.emptyText}>Duraklar yükleniyor...</Text>
          </View>
        ) : showLocationLoading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#0891b2" />
            <Text style={styles.emptyText}>Konum alınıyor...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={48} color="#cbd5e1" />
            <Text style={styles.emptyText}>Sonuç bulunamadı</Text>
          </View>
        ) : (
          filtered.map(s => {
            const distance = nearbyMode && userLocation && s.lat
              ? haversineDistance(userLocation.latitude, userLocation.longitude, s.lat, s.lng)
              : null;
            return <StationCard key={s.id} station={s} distance={distance} onVoteCast={loadStations} />;
          })
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f2444' },
  header: { backgroundColor: '#0f2444', paddingBottom: 20 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 },
  welcome: { fontSize: 22, fontWeight: '800', color: '#fff' },
  welcomeSub: { fontSize: 13, color: '#93c5fd', marginTop: 2 },
  headerIcons: { flexDirection: 'row', gap: 10 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#dc2626', borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: '#0f2444' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  searchRow: { flexDirection: 'row', paddingHorizontal: 16, alignItems: 'center' },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 50, height: 50, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4 },
  searchInput: { flex: 1, paddingHorizontal: 10, fontSize: 14, color: '#0f172a' },
  body: { flex: 1, backgroundColor: '#f1f5f9' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', paddingHorizontal: 16, marginTop: 20, marginBottom: 12 },
  count: { fontSize: 14, fontWeight: '400', color: '#94a3b8' },
  quickCard: { width: 140, padding: 16, borderRadius: 18, alignItems: 'flex-start', gap: 12 },
  quickIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 16, color: '#94a3b8', fontWeight: '500' },
});
