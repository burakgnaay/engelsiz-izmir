import React, { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, TouchableWithoutFeedback,
  StyleSheet, Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStatusColor, getStatusText } from "../data/mockData";
import { oyKullan, hesaplaDurum } from "../data/firestoreService";
import { useApp } from "../data/AppContext";

function StatusItem({ icon, label, sonuc }) {
  return (
    <View style={styles.statusItem}>
      <View style={styles.statusMainRow}>
        <Ionicons name={icon} size={18} color={getStatusColor(sonuc.durum)} />
        <Text style={styles.statusLabel}>{label}</Text>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(sonuc.durum) }]} />
        <Text style={[styles.statusText, { color: getStatusColor(sonuc.durum) }]}>
          {getStatusText(sonuc.durum)}
        </Text>
      </View>
      {sonuc.dogrulanmis ? (
        <Text style={styles.dogrulandiText}>✓ Doğrulandı</Text>
      ) : (
        <Text style={styles.dogrulanmadiText}>(doğrulanmadı)</Text>
      )}
    </View>
  );
}

function VoteSection({ label, icon, ekipman, kullanilmisOy, onOy }) {
  return (
    <View style={styles.voteSection}>
      <View style={styles.voteLabelRow}>
        <Ionicons name={icon} size={16} color="#0f2444" />
        <Text style={styles.voteLabel}>{label}</Text>
      </View>
      {kullanilmisOy ? (
        <View style={styles.oyKullanildiRow}>
          <Ionicons name="checkmark-circle" size={16} color="#16a34a" />
          <Text style={styles.oyKullanildiText}>
            Oyunuzu kullandınız:{" "}
            {kullanilmisOy === "calisiyor" ? "Çalışıyor" : "Çalışmıyor"}
          </Text>
        </View>
      ) : (
        <View style={styles.voteButtons}>
          <TouchableOpacity
            style={[styles.voteBtn, styles.voteBtnGreen]}
            onPress={() => onOy(ekipman, "calisiyor")}
          >
            <Ionicons name="checkmark" size={16} color="#fff" />
            <Text style={styles.voteBtnText}>Çalışıyor</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.voteBtn, styles.voteBtnRed]}
            onPress={() => onOy(ekipman, "calismiyor")}
          >
            <Ionicons name="close" size={16} color="#fff" />
            <Text style={styles.voteBtnText}>Çalışmıyor</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function StationCard({ station, distance, onVoteCast }) {
  const { isFavorite, addFavorite, removeFavorite, user } = useApp();
  const fav = isFavorite(station.id);
  const [modalVisible, setModalVisible] = useState(false);
  const [kullanilmisOylar, setKullanilmisOylar] = useState({
    asansor: null,
    yuruyenMerdiven: null,
  });
  const [sonOyZamani, setSonOyZamani] = useState(null);
  const [localAsansorOylar, setLocalAsansorOylar] = useState(station.asansorOylar);
  const [localMerdivenOylar, setLocalMerdivenOylar] = useState(station.yuruyenMerdivenOylar);
  const [localAsansorTarih, setLocalAsansorTarih] = useState(station.asansorOylarTarihi);
  const [localMerdivenTarih, setLocalMerdivenTarih] = useState(station.yuruyenMerdivenOylarTarihi);

  const oyAnahtari = `oy_${user.phone}_${station.id}`;

  useEffect(() => {
    const kontrolEt = async () => {
      // Oylar süresi dolduysa yerel oyu da sıfırla
      const asansorDoldu = station.asansorOylarTarihi &&
        Date.now() - station.asansorOylarTarihi > 60 * 60 * 1000;
      const merdivenDoldu = station.yuruyenMerdivenOylarTarihi &&
        Date.now() - station.yuruyenMerdivenOylarTarihi > 60 * 60 * 1000;

      const raw = await AsyncStorage.getItem(oyAnahtari);
      const kayitli = raw ? JSON.parse(raw) : { asansor: null, yuruyenMerdiven: null };

      const guncellendi = {
        asansor: asansorDoldu ? null : kayitli.asansor,
        yuruyenMerdiven: merdivenDoldu ? null : kayitli.yuruyenMerdiven,
      };

      if (asansorDoldu || merdivenDoldu) {
        await AsyncStorage.setItem(oyAnahtari, JSON.stringify(guncellendi));
      }
      setKullanilmisOylar(guncellendi);
    };
    kontrolEt();
  }, [oyAnahtari]);

  const handleOy = async (ekipman, oy) => {
    const updated = { ...kullanilmisOylar, [ekipman]: oy };
    setKullanilmisOylar(updated);
    const simdi = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    const simdiStr = `Bugün ${simdi}`;
    setSonOyZamani(simdiStr);
    await AsyncStorage.setItem(oyAnahtari, JSON.stringify(updated));

    // Lokal oy sayacını hemen güncelle — Firestore cevabı beklemeden "✓ Doğrulandı" görünsün
    const now = Date.now();
    if (ekipman === "asansor") {
      setLocalAsansorOylar((prev) => {
        const base = prev || { calisiyor: 0, calismiyor: 0 };
        return { ...base, [oy]: (base[oy] || 0) + 1 };
      });
      setLocalAsansorTarih(now);
    } else {
      setLocalMerdivenOylar((prev) => {
        const base = prev || { calisiyor: 0, calismiyor: 0 };
        return { ...base, [oy]: (base[oy] || 0) + 1 };
      });
      setLocalMerdivenTarih(now);
    }

    setModalVisible(false);

    // Firestore'a yaz, tamamlanınca üst bileşeni yenile
    await oyKullan(station.id, ekipman, oy);
    if (onVoteCast) onVoteCast();
  };

  const asansorSonuc = hesaplaDurum(station.asansor, localAsansorOylar, localAsansorTarih);
  const merdivenSonuc = hesaplaDurum(station.yuruyenMerdiven, localMerdivenOylar, localMerdivenTarih);

  return (
    <>
      <TouchableOpacity
        style={styles.card}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.badge,
                { backgroundColor: station.type === "Metro" ? "#1e3a5f" : "#0e7490" },
              ]}
            >
              <Text style={styles.badgeText}>{station.type}</Text>
            </View>
            <Text style={styles.stationName}>{station.name}</Text>
          </View>
          <TouchableOpacity
            onPress={() => (fav ? removeFavorite(station.id) : addFavorite(station))}
          >
            <Ionicons
              name={fav ? "heart" : "heart-outline"}
              size={24}
              color={fav ? "#dc2626" : "#9ca3af"}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.statusRow}>
          <StatusItem icon="accessibility" label="Asansör" sonuc={asansorSonuc} />
          <View style={styles.divider} />
          <StatusItem icon="trending-up" label="Y. Merdiven" sonuc={merdivenSonuc} />
        </View>

        <View style={styles.footer}>
          <View style={styles.footerTime}>
            <Ionicons name="time-outline" size={13} color="#9ca3af" />
            <Text style={styles.updateText}>
              Son güncelleme: {sonOyZamani ?? station.sonGuncelleme}
            </Text>
          </View>
          {distance != null && (
            <Text style={styles.distanceText}>📍 {distance.toFixed(1)} km uzakta</Text>
          )}
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalBox}>
                <View style={styles.modalHeader}>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: station.type === "Metro" ? "#1e3a5f" : "#0e7490" },
                    ]}
                  >
                    <Text style={styles.badgeText}>{station.type}</Text>
                  </View>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {station.name}
                  </Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={22} color="#64748b" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalSub}>Bu istasyondaki durumu doğrulayın</Text>

                <VoteSection
                  label="Asansör"
                  icon="accessibility"
                  ekipman="asansor"
                  kullanilmisOy={kullanilmisOylar.asansor}
                  onOy={handleOy}
                />

                <View style={styles.modalDivider} />

                <VoteSection
                  label="Yürüyen Merdiven"
                  icon="trending-up"
                  ekipman="yuruyenMerdiven"
                  kullanilmisOy={kullanilmisOylar.yuruyenMerdiven}
                  onOy={handleOy}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  stationName: { fontSize: 16, fontWeight: "700", color: "#0f172a", flex: 1 },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  statusItem: { flex: 1, gap: 3 },
  statusMainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
  },
  statusLabel: { fontSize: 12, color: "#64748b", fontWeight: "500" },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: "700" },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: "#e2e8f0",
    marginHorizontal: 10,
  },
  dogrulandiText: { fontSize: 10, color: "#16a34a", fontWeight: "700" },
  dogrulanmadiText: { fontSize: 10, color: "#94a3b8" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerTime: { flexDirection: "row", alignItems: "center", gap: 4 },
  updateText: { fontSize: 12, color: "#9ca3af" },
  distanceText: { fontSize: 12, color: "#0891b2", fontWeight: "600" },

  // Modal
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "100%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  modalTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: "#0f172a" },
  modalSub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  modalDivider: { height: 1, backgroundColor: "#e2e8f0", marginVertical: 16 },

  // Vote section
  voteSection: {},
  voteLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  voteLabel: { fontSize: 14, fontWeight: "700", color: "#0f2444" },
  voteButtons: { flexDirection: "row", gap: 10 },
  voteBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  voteBtnGreen: { backgroundColor: "#16a34a" },
  voteBtnRed: { backgroundColor: "#dc2626" },
  voteBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  oyKullanildiRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "#f0fdf4",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  oyKullanildiText: { fontSize: 13, color: "#16a34a", fontWeight: "600" },
});
