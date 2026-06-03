import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { fetchStations, hesaplaDurum } from "../data/firestoreService";
import { getStatusColor, getStatusText } from "../data/mockData";
import { useApp } from "../data/AppContext";

const getDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export default function MapScreen() {
  const [selected, setSelected] = useState(null);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const webviewRef = useRef(null);
  const { isFavorite, addFavorite, removeFavorite } = useApp();

  const loadData = useCallback(async () => {
    try {
      const data = await fetchStations();
      setStations(data);
      setSelected(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadData();
    getLocation();
  }, [loadData]));

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation(loc.coords);
    } catch (e) {}
  };

  const goToNearest = () => {
    if (!userLocation || stations.length === 0) return;
    let nearest = null;
    let minDist = Infinity;
    stations.forEach((s) => {
      const d = getDistance(
        userLocation.latitude,
        userLocation.longitude,
        s.lat,
        s.lng,
      );
      if (d < minDist) {
        minDist = d;
        nearest = s;
      }
    });
    if (nearest) {
      webviewRef.current?.injectJavaScript(`
        map.setView([${nearest.lat}, ${nearest.lng}], 16);
      `);
      setSelected(nearest);
    }
  };

  const fav = selected ? isFavorite(selected.id) : false;
  const selectedAsansor = selected
    ? hesaplaDurum(selected.asansor, selected.asansorOylar, selected.asansorOylarTarihi)
    : null;
  const selectedMerdiven = selected
    ? hesaplaDurum(selected.yuruyenMerdiven, selected.yuruyenMerdivenOylar, selected.yuruyenMerdivenOylarTarihi)
    : null;

  const buildHTML = () => {
    const markersJS = stations
      .map((s) => {
        const a = hesaplaDurum(s.asansor, s.asansorOylar, s.asansorOylarTarihi);
        const m = hesaplaDurum(s.yuruyenMerdiven, s.yuruyenMerdivenOylar, s.yuruyenMerdivenOylarTarihi);
        const color =
          a.durum === "calismıyor" || m.durum === "calismıyor"
            ? "#dc2626"
            : a.durum === "bilinmiyor" || m.durum === "bilinmiyor"
              ? "#d97706"
              : s.type === "Metro"
                ? "#1e3a5f"
                : "#0e7490";

        const label = s.type === "Metro" ? "M" : "İ";
        const data = JSON.stringify(s).replace(/'/g, "\\'");

        return `
        var icon_${s.id} = L.divIcon({
          html: '<div style="background:${color};color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${label}</div>',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          className: ''
        });
        L.marker([${s.lat}, ${s.lng}], {icon: icon_${s.id}})
          .addTo(map)
          .on('click', function() {
            window.ReactNativeWebView.postMessage('${data}');
          });
      `;
      })
      .join("\n");

    const centerLat = userLocation?.latitude ?? 38.42;
    const centerLng = userLocation?.longitude ?? 27.14;
    const zoom = userLocation ? 14 : 11;

    const userMarker = userLocation
      ? `
      var userIcon = L.divIcon({
        html: '<div style="background:#2563eb;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        className: ''
      });
      L.marker([${centerLat}, ${centerLng}], {icon: userIcon}).addTo(map);
    `
      : "";

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([${centerLat}, ${centerLng}], ${zoom});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map);
    ${userMarker}
    ${markersJS}
  </script>
</body>
</html>
    `;
  };

  const handleMessage = (event) => {
    try {
      const station = JSON.parse(event.nativeEvent.data);
      setSelected(station);
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <SafeAreaView style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#0f2444" />
          <Text style={styles.loadingText}>Duraklar yükleniyor...</Text>
        </SafeAreaView>
      ) : (
        <WebView
          ref={webviewRef}
          style={styles.map}
          source={{ html: buildHTML() }}
          onMessage={handleMessage}
          javaScriptEnabled
          originWhitelist={["*"]}
        />
      )}

      {/* Header */}
      <SafeAreaView style={styles.headerWrap} pointerEvents="box-none">
        <View style={styles.header}>
          <Text style={styles.title}>Harita</Text>
          <Text style={styles.subtitle}>
            Durağa tıklayarak detay görüntüleyin
          </Text>
        </View>
      </SafeAreaView>

      {/* En yakın durağa git */}
      {!loading && (
        <TouchableOpacity style={styles.locationBtn} onPress={goToNearest}>
          <Ionicons name="navigate" size={22} color="#0f2444" />
        </TouchableOpacity>
      )}

      {/* Bilgi kartı */}
      {selected && (
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      selected.type === "Metro" ? "#1e3a5f" : "#0e7490",
                  },
                ]}
              >
                <Text style={styles.badgeText}>
                  {selected.type} · {selected.line}
                </Text>
              </View>
              <Text style={styles.sheetTitle}>{selected.name}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <Ionicons name="close-circle" size={28} color="#cbd5e1" />
            </TouchableOpacity>
          </View>

          <View style={styles.sheetStatus}>
            <View style={styles.sheetStatusItem}>
              <Ionicons
                name="accessibility"
                size={20}
                color={getStatusColor(selectedAsansor.durum)}
              />
              <View>
                <Text style={styles.sheetStatusLabel}>Asansör</Text>
                <Text style={[styles.sheetStatusVal, { color: getStatusColor(selectedAsansor.durum) }]}>
                  {getStatusText(selectedAsansor.durum)}
                </Text>
                {selectedAsansor.dogrulanmis
                  ? <Text style={styles.dogrulandiText}>✓ Doğrulandı</Text>
                  : <Text style={styles.dogrulanmadiText}>(doğrulanmadı)</Text>
                }
              </View>
            </View>
            <View style={styles.sheetStatusItem}>
              <Ionicons
                name="trending-up"
                size={20}
                color={getStatusColor(selectedMerdiven.durum)}
              />
              <View>
                <Text style={styles.sheetStatusLabel}>Yürüyen Merdiven</Text>
                <Text style={[styles.sheetStatusVal, { color: getStatusColor(selectedMerdiven.durum) }]}>
                  {getStatusText(selectedMerdiven.durum)}
                </Text>
                {selectedMerdiven.dogrulanmis
                  ? <Text style={styles.dogrulandiText}>✓ Doğrulandı</Text>
                  : <Text style={styles.dogrulanmadiText}>(doğrulanmadı)</Text>
                }
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.sheetBtn, fav && styles.sheetBtnActive]}
            onPress={() =>
              fav ? removeFavorite(selected.id) : addFavorite(selected)
            }
          >
            <Ionicons
              name={fav ? "heart" : "heart-outline"}
              size={18}
              color={fav ? "#fff" : "#dc2626"}
            />
            <Text style={[styles.sheetBtnText, fav && { color: "#fff" }]}>
              {fav ? "Favoride" : "Favoriye Ekle"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {!selected && !loading && (
        <View style={styles.tip}>
          <Ionicons name="information-circle-outline" size={16} color="#fff" />
          <Text style={styles.tipText}>
            Bir durağa tıklayarak detayları görüntüleyin
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#f1f5f9",
  },
  loadingText: { fontSize: 16, color: "#94a3b8" },
  headerWrap: { position: "absolute", top: 0, left: 0, right: 0, zIndex: 20 },
  header: {
    backgroundColor: "rgba(15,36,68,0.85)",
    padding: 16,
    paddingBottom: 14,
  },
  title: { fontSize: 22, fontWeight: "800", color: "#fff" },
  subtitle: { fontSize: 12, color: "#93c5fd", marginTop: 2 },
  locationBtn: {
    position: "absolute",
    right: 16,
    bottom: 200,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
    zIndex: 20,
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingTop: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#e2e8f0",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: "#0f172a" },
  sheetStatus: {
    flexDirection: "row",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    padding: 14,
    gap: 20,
    marginBottom: 14,
  },
  sheetStatusItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sheetStatusLabel: { fontSize: 12, color: "#64748b" },
  sheetStatusVal: { fontSize: 13, fontWeight: "700", marginTop: 2 },
  dogrulandiText: { fontSize: 10, color: "#16a34a", fontWeight: "700", marginTop: 2 },
  dogrulanmadiText: { fontSize: 10, color: "#94a3b8", marginTop: 2 },
  sheetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#dc2626",
  },
  sheetBtnActive: { backgroundColor: "#dc2626", borderColor: "#dc2626" },
  sheetBtnText: { fontSize: 14, fontWeight: "700", color: "#dc2626" },
  tip: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    zIndex: 20,
  },
  tipText: { fontSize: 13, color: "#fff" },
});
