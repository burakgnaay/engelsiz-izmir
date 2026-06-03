import React, { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Alert, Platform, TextInput, Switch, KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useApp } from "../data/AppContext";

const showAlert = (title, message, buttons) => {
  if (Platform.OS === "web") {
    if (buttons && buttons.length > 1) {
      const confirmed = window.confirm(`${title}\n\n${message}`);
      if (confirmed) {
        const confirmBtn = buttons.find(
          (b) => b.style === "destructive" || b.text !== "İptal",
        );
        confirmBtn?.onPress?.();
      }
    } else {
      window.alert(`${title}\n\n${message}`);
    }
  } else {
    Alert.alert(title, message, buttons);
  }
};

const KVKK_TEXT = `Engelsiz İzmir uygulaması olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında kişisel verilerinizin işlenmesine ilişkin sizi bilgilendirmek istiyoruz.

VERİ SORUMLUSU
İzmir Büyükşehir Belediyesi ve bağlı kuruluşları veri sorumlusu sıfatıyla hareket etmektedir.

TOPLANAN VERİLER
- Telefon numarası (kimlik doğrulama amacıyla)
- Uygulama kullanım verileri
- Konum verisi (yakın durak tespiti için, isteğe bağlı)

AMAÇ VE HUKUKİ SEBEP
Verileriniz; uygulama hizmetlerinin sunulması, erişilebilirlik bilgilerinin iletilmesi ve hizmet kalitesinin iyileştirilmesi amacıyla işlenmektedir. İşleme, KVKK m.5/2-c kapsamında "sözleşmenin ifası" ve m.5/2-f kapsamında "meşru menfaat" hukuki sebeplerine dayanmaktadır.

HAKLARINIZ
KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:
- Kişisel verilerinizin işlenip işlenmediğini öğrenme
- İşlenmişse bilgi talep etme
- İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme
- Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri öğrenme
- Eksik veya yanlış işlenmesi halinde düzeltilmesini isteme
- Silinmesini veya yok edilmesini isteme
- İşlemin karşı tarafa bildirilmesini isteme

VERİ GÜVENLİĞİ
Verileriniz endüstri standardı şifreleme yöntemleriyle korunmaktadır. Üçüncü taraflarla paylaşılmamaktadır.

İLETİŞİM
kvkk@izmir.bel.tr adresinden tarafımıza ulaşabilirsiniz.`;

// ─── Alt ekranlar ────────────────────────────────────────────────────────────

function KVKKScreen({ onClose }) {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>KVKK Aydınlatma Metni</Text>
      </View>
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.kvkkBody}>
        <Text style={styles.kvkkText}>{KVKK_TEXT}</Text>
        <Text style={styles.kvkkDate}>Son güncelleme: Nisan 2026</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfilBilgileriScreen({ onClose }) {
  const { user, profilBilgileri, setProfilBilgileri } = useApp();
  const [adSoyad, setAdSoyad] = useState(profilBilgileri.adSoyad);
  const [eposta, setEposta] = useState(profilBilgileri.eposta);
  const [dogumTarihi, setDogumTarihi] = useState(profilBilgileri.dogumTarihi);
  const [kaydediyor, setKaydediyor] = useState(false);

  const handleKaydet = async () => {
    if (!adSoyad.trim()) {
      Alert.alert("Uyarı", "Ad Soyad alanı zorunludur.");
      return;
    }
    setKaydediyor(true);
    await setProfilBilgileri({ adSoyad: adSoyad.trim(), eposta, dogumTarihi });
    setKaydediyor(false);
    Alert.alert("Kaydedildi", "Profil bilgileriniz güncellendi.", [
      { text: "Tamam", onPress: onClose },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil Bilgileri</Text>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.formBody} keyboardShouldPersistTaps="handled">
        <Text style={styles.fieldLabel}>Ad Soyad *</Text>
        <TextInput
          style={styles.input}
          placeholder="Adınızı ve soyadınızı girin"
          placeholderTextColor="#94a3b8"
          value={adSoyad}
          onChangeText={setAdSoyad}
        />

        <Text style={styles.fieldLabel}>Telefon</Text>
        <View style={[styles.input, styles.inputReadonly]}>
          <Text style={styles.inputReadonlyText}>+90 {user.phone}</Text>
        </View>

        <Text style={styles.fieldLabel}>E-posta</Text>
        <TextInput
          style={styles.input}
          placeholder="E-posta adresiniz"
          placeholderTextColor="#94a3b8"
          value={eposta}
          onChangeText={setEposta}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.fieldLabel}>Doğum Tarihi</Text>
        <TextInput
          style={styles.input}
          placeholder="GG/AA/YYYY"
          placeholderTextColor="#94a3b8"
          value={dogumTarihi}
          onChangeText={setDogumTarihi}
          keyboardType="numeric"
        />

        <TouchableOpacity
          style={[styles.saveBtn, kaydediyor && { opacity: 0.6 }]}
          onPress={handleKaydet}
          disabled={kaydediyor}
        >
          <Ionicons name="checkmark" size={18} color="#fff" />
          <Text style={styles.saveBtnText}>
            {kaydediyor ? "Kaydediliyor..." : "Kaydet"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function BildirimAyarlariScreen({ onClose }) {
  const { user } = useApp();
  const [favoriToggle, setFavoriToggle] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(`bildirim_favori_${user.phone}`).then((val) => {
      if (val === "true") setFavoriToggle(true);
    });
  }, [user.phone]);

  const handleToggle = async (val) => {
    setFavoriToggle(val);
    await AsyncStorage.setItem(`bildirim_favori_${user.phone}`, val ? "true" : "false");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bildirim Ayarları</Text>
      </View>
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.formBody}>
        <View style={styles.toggleCard}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.toggleTitle}>Favori durak bildirimleri</Text>
            <Text style={styles.toggleDesc}>
              Uygulamayı açtığınızda favorilerdeki değişiklikler ana sayfadaki zil ikonunda gösterilir
            </Text>
          </View>
          <Switch
            value={favoriToggle}
            onValueChange={handleToggle}
            trackColor={{ false: "#e2e8f0", true: "#0f2444" }}
            thumbColor={favoriToggle ? "#fff" : "#f4f4f5"}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Ana ekran ────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { user, setIsLoggedIn, favorites, profilBilgileri } = useApp();
  const [activeScreen, setActiveScreen] = useState(null);

  if (activeScreen === "kvkk") return <KVKKScreen onClose={() => setActiveScreen(null)} />;
  if (activeScreen === "profil") return <ProfilBilgileriScreen onClose={() => setActiveScreen(null)} />;
  if (activeScreen === "bildirim") return <BildirimAyarlariScreen onClose={() => setActiveScreen(null)} />;

  const handleLogout = () => {
    showAlert("Çıkış Yap", "Hesabınızdan çıkmak istediğinizden emin misiniz?", [
      { text: "İptal", style: "cancel" },
      { text: "Çıkış Yap", style: "destructive", onPress: () => setIsLoggedIn(false) },
    ]);
  };

  const menuItems = [
    { icon: "person-outline", label: "Profil Bilgileri", onPress: () => setActiveScreen("profil") },
    { icon: "notifications-outline", label: "Bildirim Ayarları", onPress: () => setActiveScreen("bildirim") },
    { icon: "language-outline", label: "Uygulama Dili", onPress: () => showAlert("Dil", "Şu an yalnızca Türkçe desteklenmektedir.") },
    { icon: "document-text-outline", label: "KVKK Aydınlatma Metni", onPress: () => setActiveScreen("kvkk") },
  ];

  const gosterilecekIsim = profilBilgileri.adSoyad || user.name;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profilim</Text>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.body}>
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Merhaba 👋</Text>
            <Text style={styles.userName}>{gosterilecekIsim}</Text>
            <Text style={styles.userPhone}>+90 {user.phone}</Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#16a34a" />
            <Text style={styles.verifiedText}>Doğrulandı</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favori</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>İzmir</Text>
            <Text style={styles.statLabel}>Şehir</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>v1.0</Text>
            <Text style={styles.statLabel}>Sürüm</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Hesap Ayarları</Text>
        <View style={styles.menuCard}>
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.menuItem, i < menuItems.length - 1 && styles.menuItemBorder]}
              onPress={item.onPress}
            >
              <View style={styles.menuIconContainer}>
                <Ionicons name={item.icon} size={20} color="#0f2444" />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0f2444" },
  scrollArea: { flex: 1, backgroundColor: "#f1f5f9" },
  header: { backgroundColor: "#0f2444", padding: 20, paddingBottom: 24 },
  backBtn: { marginBottom: 12 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#fff" },
  body: { padding: 16, paddingBottom: 100 },
  userCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    borderRadius: 20, padding: 20, marginBottom: 14, gap: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 4,
  },
  avatar: {
    width: 60, height: 60, borderRadius: 20, backgroundColor: "#0f2444",
    alignItems: "center", justifyContent: "center",
  },
  greeting: { fontSize: 13, color: "#64748b" },
  userName: { fontSize: 18, fontWeight: "800", color: "#0f172a" },
  userPhone: { fontSize: 13, color: "#94a3b8", marginTop: 2 },
  verifiedBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "#f0fdf4", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10,
  },
  verifiedText: { fontSize: 11, color: "#16a34a", fontWeight: "700" },
  statsRow: {
    flexDirection: "row", backgroundColor: "#fff", borderRadius: 16,
    padding: 16, marginBottom: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 20, fontWeight: "800", color: "#0f2444" },
  statLabel: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  statDivider: { width: 1, backgroundColor: "#f1f5f9" },
  sectionLabel: {
    fontSize: 13, fontWeight: "700", color: "#94a3b8",
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10, marginLeft: 4,
  },
  menuCard: {
    backgroundColor: "#fff", borderRadius: 20, overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  menuIconContainer: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: "#f1f5f9",
    alignItems: "center", justifyContent: "center",
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: "#0f172a" },
  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 16,
    borderWidth: 1.5, borderColor: "#fecaca",
  },
  logoutText: { fontSize: 16, fontWeight: "700", color: "#dc2626" },

  // Form ekranları
  formBody: { padding: 20, paddingBottom: 60 },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: "#0f172a", borderWidth: 1.5, borderColor: "#e2e8f0",
  },
  inputReadonly: { justifyContent: "center", backgroundColor: "#f8fafc" },
  inputReadonlyText: { fontSize: 15, color: "#94a3b8" },
  saveBtn: {
    backgroundColor: "#0f2444", borderRadius: 14, paddingVertical: 16,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 28,
  },
  saveBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },

  // Bildirim ekranı
  toggleCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    borderRadius: 16, padding: 18, gap: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  toggleTitle: { fontSize: 15, fontWeight: "700", color: "#0f172a" },
  toggleDesc: { fontSize: 12, color: "#64748b", lineHeight: 18 },
  testBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, backgroundColor: "#fff", borderRadius: 14, paddingVertical: 14,
    marginTop: 14, borderWidth: 1.5, borderColor: "#0f2444",
  },
  testBtnText: { fontSize: 15, fontWeight: "700", color: "#0f2444" },

  // KVKK
  kvkkBody: { padding: 20, paddingBottom: 60 },
  kvkkText: { fontSize: 14, color: "#374151", lineHeight: 24 },
  kvkkDate: { marginTop: 30, fontSize: 12, color: "#94a3b8", textAlign: "center" },
});
