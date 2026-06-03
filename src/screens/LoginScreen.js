import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../data/AppContext";

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState("");
  const { setUser } = useApp();

  const handleSend = () => {
    if (phone.length < 10) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası girin.");
      return;
    }
    setUser((prev) => ({ ...prev, phone }));
    navigation.navigate("OTP", { phone });
  };

  const formatPhone = (text) => {
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.length === 1 && cleaned !== "5") return;
    setPhone(cleaned);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.top}>
            <View style={styles.logoContainer}>
              <Ionicons name="train" size={40} color="#fff" />
            </View>
            <Text style={styles.appName}>Engelsiz İzmir</Text>
            <Text style={styles.appTagline}>
              İzmir Metro & İZBAN Erişilebilirlik
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Hoş Geldiniz</Text>
            <Text style={styles.subtitle}>
              Giriş yapmak için telefon numaranızı girin. Size doğrulama kodu
              göndereceğiz.
            </Text>

            <View style={styles.inputContainer}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>🇹🇷 +90</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="5XX XXX XX XX"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={formatPhone}
                maxLength={11}
                autoFocus
              />
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleSend}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>Kod Gönder</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.disclaimer}>
              Devam ederek Kullanım Koşulları ve Gizlilik Politikasını kabul
              etmiş olursunuz.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0f2444" },
  top: { alignItems: "center", paddingTop: 60, paddingBottom: 40 },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#dc2626",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  appTagline: {
    fontSize: 14,
    color: "#93c5fd",
    marginTop: 6,
    fontWeight: "400",
  },
  card: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 32,
    paddingTop: 40,
    paddingBottom: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 22,
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: "row",
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 20,
  },
  countryCode: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    borderRightWidth: 1.5,
    borderRightColor: "#e2e8f0",
  },
  countryCodeText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 16,
    fontSize: 18,
    color: "#0f172a",
    fontWeight: "500",
    letterSpacing: 1,
  },
  button: {
    backgroundColor: "#dc2626",
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#dc2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonText: { fontSize: 17, fontWeight: "700", color: "#fff" },
  disclaimer: {
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 24,
    lineHeight: 18,
  },
});
