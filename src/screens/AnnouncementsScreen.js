import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, TouchableWithoutFeedback, StyleSheet,
  FlatList, TextInput, Alert, Modal, KeyboardAvoidingView,
  Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { fetchAnnouncements } from '../data/firestoreService';
import { announcements as mockAnnouncements } from '../data/mockData';

export default function AnnouncementsScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [mesaj, setMesaj] = useState('');
  const [gonderiyor, setGonderiyor] = useState(false);

  useEffect(() => { loadAnnouncements(); }, []);

  const loadAnnouncements = async () => {
    try {
      const data = await fetchAnnouncements();
      setAnnouncements(data.length > 0 ? data : mockAnnouncements);
    } catch {
      setAnnouncements(mockAnnouncements);
    } finally {
      setLoading(false);
    }
  };

  const handleKapat = () => {
    setAdSoyad('');
    setEmail('');
    setMesaj('');
    setModalVisible(false);
  };

  const handleGonder = async () => {
    if (!adSoyad || !email || !mesaj) {
      Alert.alert('Uyarı', 'Lütfen tüm alanları doldurun.');
      return;
    }
    setGonderiyor(true);
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: 'service_ekxtk8q',
          template_id: 'template_sraf8fl',
          user_id: 'SzwUKF4R6-oBk21zB',
          accessToken: 'FszL1cD80naEVPLChmGdl',
          template_params: {
            from_name: adSoyad,
            from_email: email,
            message: mesaj,
            to_email: 'gunayburak15@gmail.com',
          },
        }),
      });
      if (response.ok) {
        Alert.alert('Başarılı', 'Geri bildiriminiz iletildi, teşekkürler!');
        setAdSoyad(''); setEmail(''); setMesaj('');
        setModalVisible(false);
      } else {
        const text = await response.text();
        Alert.alert('Hata', text);
      }
    } catch (e) {
      Alert.alert('Hata', e.message);
    } finally {
      setGonderiyor(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Duyurular</Text>
        <Text style={styles.subtitle}>Güncel hizmet bilgileri</Text>
      </View>

      <View style={styles.body}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0f2444" />
            <Text style={styles.loadingText}>Duyurular yükleniyor...</Text>
          </View>
        ) : (
          <FlatList
            data={announcements}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
            ListHeaderComponent={
              <TouchableOpacity style={styles.feedbackBtn} onPress={() => setModalVisible(true)}>
                <View style={styles.feedbackBtnIcon}>
                  <Ionicons name="chatbox-ellipses" size={22} color="#dc2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.feedbackBtnTitle}>Geri Bildirim Gönder</Text>
                  <Text style={styles.feedbackBtnSub}>Öneri, istek veya şikayetinizi bildirin</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
              </TouchableOpacity>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardIcon}>
                    <Ionicons name="megaphone" size={18} color="#0f2444" />
                  </View>
                  <Text style={styles.cardDate}>{item.tarih}</Text>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.desc}</Text>
              </View>
            )}
          />
        )}
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleKapat}
      >
        <TouchableWithoutFeedback onPress={handleKapat}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <View style={styles.modalBox}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Geri Bildirim</Text>
                    <TouchableOpacity onPress={handleKapat}>
                      <Ionicons name="close" size={22} color="#64748b" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.modalSub}>Öneri, istek veya şikayetinizi bildirin</Text>

                  <Text style={styles.fieldLabel}>Ad Soyad</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Adınızı ve soyadınızı girin"
                    placeholderTextColor="#94a3b8"
                    value={adSoyad}
                    onChangeText={setAdSoyad}
                  />

                  <Text style={styles.fieldLabel}>E-posta</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="E-posta adresinizi girin"
                    placeholderTextColor="#94a3b8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  <Text style={styles.fieldLabel}>Mesaj</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Mesajınızı yazın..."
                    placeholderTextColor="#94a3b8"
                    value={mesaj}
                    onChangeText={setMesaj}
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    style={[styles.sendBtn, gonderiyor && styles.sendBtnDisabled]}
                    onPress={handleGonder}
                    disabled={gonderiyor}
                  >
                    {gonderiyor ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="send" size={18} color="#fff" />
                        <Text style={styles.sendBtnText}>Gönder</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f2444' },
  body: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { backgroundColor: '#0f2444', padding: 20, paddingBottom: 24 },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: '#93c5fd', marginTop: 4 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 16, color: '#94a3b8' },
  feedbackBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 16, padding: 16, marginBottom: 20, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
    borderLeftWidth: 4, borderLeftColor: '#dc2626',
  },
  feedbackBtnIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#fff7f7', alignItems: 'center', justifyContent: 'center',
  },
  feedbackBtnTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  feedbackBtnSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  cardIcon: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#e8eef7', alignItems: 'center', justifyContent: 'center',
  },
  cardDate: { fontSize: 12, color: '#94a3b8', fontWeight: '500' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: '#64748b', lineHeight: 20 },

  // Modal
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 4,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  modalSub: { fontSize: 13, color: '#64748b', marginBottom: 20 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: '#f8fafc', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: '#0f172a',
    borderWidth: 1.5, borderColor: '#e2e8f0',
  },
  textArea: { height: 110, paddingTop: 12 },
  sendBtn: {
    backgroundColor: '#dc2626', borderRadius: 14, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    marginTop: 24,
    shadowColor: '#dc2626', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  sendBtnDisabled: { opacity: 0.6 },
  sendBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
