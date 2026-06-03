import React, { useState, useRef } from "react";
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

export default function OTPScreen({ route, navigation }) {
  const { phone } = route.params;
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputs = useRef([]);
  const { setIsLoggedIn, setUser } = useApp();

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) inputs.current[index + 1]?.focus();
    if (!text && index > 0) inputs.current[index - 1]?.focus();
  };

  const handleLogin = () => {
    const code = otp.join("");
    if (code.length < 6) {
      Alert.alert("Hata", "Lütfen 6 haneli kodu eksiksiz girin.");
      return;
    }
    setUser((prev) => ({ ...prev, phone }));
    setIsLoggedIn(true);
  };
  const maskedPhone = phone.slice(0, 3) + " *** ** " + phone.slice(-2);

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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.back}
            >
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <View style={styles.logoContainer}>
              <Ionicons name="shield-checkmark" size={36} color="#fff" />
            </View>
            <Text style={styles.appName}>Doğrulama</Text>
            <Text style={styles.appTagline}>Güvenli giriş</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Kodu Girin</Text>
            <Text style={styles.subtitle}>
              <Text style={styles.phoneHighlight}>+90 {maskedPhone}</Text>{" "}
              numaralı telefona gönderilen 6 haneli kodu girin.
            </Text>

            <View style={styles.otpRow}>
              {otp.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={(r) => (inputs.current[i] = r)}
                  style={[
                    styles.otpInput,
                    digit ? styles.otpInputFilled : null,
                  ]}
                  value={digit}
                  onChangeText={(t) => handleChange(t.slice(-1), i)}
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                />
              ))}
            </View>

            <View style={styles.hint}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#64748b"
              />
              <Text style={styles.hintText}>
                Demo mod: herhangi bir 6 haneli kod geçerlidir.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>Giriş Yap</Text>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resend}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.resendText}>Kodu almadınız mı? </Text>
              <Text style={styles.resendLink}>Tekrar Gönder</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0f2444" },
  top: {
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 40,
    position: "relative",
  },
  back: { position: "absolute", left: 20, top: 50, padding: 8 },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 22,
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
  appName: { fontSize: 26, fontWeight: "800", color: "#fff" },
  appTagline: { fontSize: 14, color: "#93c5fd", marginTop: 4 },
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
  phoneHighlight: { fontWeight: "700", color: "#0f172a" },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  otpInput: {
    width: 48,
    height: 58,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
    backgroundColor: "#f8fafc",
  },
  otpInputFilled: { borderColor: "#dc2626", backgroundColor: "#fff7f7" },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 24,
    backgroundColor: "#f1f5f9",
    padding: 10,
    borderRadius: 10,
  },
  hintText: { fontSize: 12, color: "#64748b", flex: 1 },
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
  resend: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  resendText: { fontSize: 14, color: "#64748b" },
  resendLink: { fontSize: 14, color: "#dc2626", fontWeight: "700" },
});
