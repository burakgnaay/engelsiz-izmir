import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchStations, hesaplaDurum, fetchAnnouncements } from "./firestoreService";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [user, setUserState] = useState({ phone: "", name: "Kullanıcı" });
  const [isLoggedIn, setIsLoggedInState] = useState(false);
  const [profilBilgileri, setProfilBilgileriState] = useState({
    adSoyad: "",
    eposta: "",
    dogumTarihi: "",
  });
  const [loading, setLoading] = useState(true);
  const [bildirimler, setBildirimler] = useState([]);

  const favoritesRef = useRef([]);
  const userRef = useRef({ phone: "" });

  useEffect(() => { favoritesRef.current = favorites; }, [favorites]);
  useEffect(() => { userRef.current = user; }, [user]);

  const durumYazisi = (d) =>
    d === "calisiyor" ? "Çalışıyor" : d === "calismıyor" ? "Çalışmıyor" : "Bilinmiyor";

  // Favori durak durum değişikliği + duyuru kontrolü.
  // Hem AppState "active" geçişinde hem de HomeScreen focus'unda çağrılır.
  const checkFavoriNotifications = useCallback(async () => {
    try {
      const phone = userRef.current.phone;
      if (!phone) return;

      const bildirimAcik = await AsyncStorage.getItem(`bildirim_favori_${phone}`);
      if (bildirimAcik !== "true") return;

      const mevcutFavoriler = favoritesRef.current;
      if (mevcutFavoriler.length === 0) return;

      const sonDurumRaw = await AsyncStorage.getItem(`favori_son_durum_${phone}`);
      const sonDurum = sonDurumRaw ? JSON.parse(sonDurumRaw) : {};

      const tumDuraklar = await fetchStations();
      const degisiklikler = [];
      const yeniDurum = {};

      for (const fav of mevcutFavoriler) {
        const guncel = tumDuraklar.find((s) => s.id === fav.id);
        if (!guncel) continue;

        const asansorSonuc = hesaplaDurum(guncel.asansor, guncel.asansorOylar, guncel.asansorOylarTarihi);
        const merdivenSonuc = hesaplaDurum(guncel.yuruyenMerdiven, guncel.yuruyenMerdivenOylar, guncel.yuruyenMerdivenOylarTarihi);

        yeniDurum[fav.id] = {
          asansor: asansorSonuc.durum,
          yuruyenMerdiven: merdivenSonuc.durum,
        };

        const onceki = sonDurum[fav.id];
        if (!onceki) continue; // İlk kayıt — referans olarak sakla, bildirim gönderme

        if (onceki.asansor !== asansorSonuc.durum) {
          degisiklikler.push(`${guncel.name}: Asansör → ${durumYazisi(asansorSonuc.durum)}`);
        }
        if (onceki.yuruyenMerdiven !== merdivenSonuc.durum) {
          degisiklikler.push(`${guncel.name}: Y. Merdiven → ${durumYazisi(merdivenSonuc.durum)}`);
        }
      }

      await AsyncStorage.setItem(`favori_son_durum_${phone}`, JSON.stringify(yeniDurum));

      if (degisiklikler.length > 0) {
        setBildirimler((prev) => {
          // Aynı bildirimi tekrar ekleme
          const yeniLer = degisiklikler.filter((d) => !prev.includes(d));
          return yeniLer.length > 0 ? [...prev, ...yeniLer] : prev;
        });
      }

      // Duyuru kontrolü — favori durak adı geçen yeni duyurular
      const gorulduRaw = await AsyncStorage.getItem(`duyuru_goruldu_${phone}`);
      const gorulduIds = gorulduRaw ? JSON.parse(gorulduRaw) : [];

      const duyurular = await fetchAnnouncements();
      const favoriIsimler = mevcutFavoriler.map((f) => f.name.toLocaleLowerCase("tr-TR"));

      const duyuruBildirimleri = [];
      const yeniGorulduIds = [...gorulduIds];

      for (const duyuru of duyurular) {
        if (gorulduIds.includes(String(duyuru.id))) continue;
        yeniGorulduIds.push(String(duyuru.id));

        const metin = `${duyuru.title} ${duyuru.desc}`.toLocaleLowerCase("tr-TR");
        const eslesen = favoriIsimler.some((isim) => metin.includes(isim));
        if (eslesen) {
          duyuruBildirimleri.push(`📢 ${duyuru.title}`);
        }
      }

      await AsyncStorage.setItem(`duyuru_goruldu_${phone}`, JSON.stringify(yeniGorulduIds));

      if (duyuruBildirimleri.length > 0) {
        setBildirimler((prev) => {
          const yeniLer = duyuruBildirimleri.filter((d) => !prev.includes(d));
          return yeniLer.length > 0 ? [...prev, ...yeniLer] : prev;
        });

        // Profilde kayıtlı mail varsa EmailJS ile gönder
        try {
          const profilRaw = await AsyncStorage.getItem(`profilBilgileri_${phone}`);
          const profil = profilRaw ? JSON.parse(profilRaw) : null;
          if (profil?.eposta) {
            await fetch("https://api.emailjs.com/api/v1.0/email/send", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                service_id: "service_ekxtk8q",
                template_id: "template_duyuru",
                user_id: "SzwUKF4R6-oBk21zB",
                accessToken: "FszL1cD80naEVPLChmGdl",
                template_params: {
                  to_email: profil.eposta,
                  from_name: "Engelsiz İzmir",
                  announcements: duyuruBildirimleri.join("\n"),
                },
              }),
            });
          }
        } catch (e) {}
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    const handleAppStateChange = (nextState) => {
      if (nextState === "active") checkFavoriNotifications();
    };
    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, [checkFavoriNotifications]);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const savedUser = await AsyncStorage.getItem("user");
        const savedLogin = await AsyncStorage.getItem("isLoggedIn");
        if (savedLogin === "true" && savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUserState(parsedUser);
          setIsLoggedInState(true);
          const savedFavorites = await AsyncStorage.getItem(`favorites_${parsedUser.phone}`);
          if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
          const savedProfil = await AsyncStorage.getItem(`profilBilgileri_${parsedUser.phone}`);
          if (savedProfil) setProfilBilgileriState(JSON.parse(savedProfil));
        }
      } catch (e) {
        // sessiz hata
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  const setIsLoggedIn = async (val) => {
    setIsLoggedInState(val);
    if (val) {
      await AsyncStorage.setItem("isLoggedIn", "true");
    } else {
      await AsyncStorage.multiRemove(["isLoggedIn", "user"]);
      setUserState({ phone: "", name: "Kullanıcı" });
      setFavorites([]);
      setProfilBilgileriState({ adSoyad: "", eposta: "", dogumTarihi: "" });
      setBildirimler([]);
    }
  };

  const setUser = async (val) => {
    const newUser = typeof val === "function" ? val(user) : val;
    setUserState(newUser);
    await AsyncStorage.setItem("user", JSON.stringify(newUser));
    const raw = await AsyncStorage.getItem(`favorites_${newUser.phone}`);
    setFavorites(raw ? JSON.parse(raw) : []);
    const profilRaw = await AsyncStorage.getItem(`profilBilgileri_${newUser.phone}`);
    setProfilBilgileriState(profilRaw ? JSON.parse(profilRaw) : { adSoyad: "", eposta: "", dogumTarihi: "" });
    setBildirimler([]);
  };

  const setProfilBilgileri = async (val) => {
    setProfilBilgileriState(val);
    await AsyncStorage.setItem(`profilBilgileri_${user.phone}`, JSON.stringify(val));
  };

  const addFavorite = async (station) => {
    setFavorites((prev) => {
      if (prev.find((f) => f.id === station.id)) return prev;
      const newFavs = [...prev, station];
      AsyncStorage.setItem(`favorites_${user.phone}`, JSON.stringify(newFavs));
      return newFavs;
    });
    try {
      const key = `favori_son_durum_${user.phone}`;
      const raw = await AsyncStorage.getItem(key);
      const sonDurum = raw ? JSON.parse(raw) : {};
      if (!sonDurum[station.id]) {
        const a = hesaplaDurum(station.asansor, station.asansorOylar, station.asansorOylarTarihi);
        const m = hesaplaDurum(station.yuruyenMerdiven, station.yuruyenMerdivenOylar, station.yuruyenMerdivenOylarTarihi);
        sonDurum[station.id] = { asansor: a.durum, yuruyenMerdiven: m.durum };
        await AsyncStorage.setItem(key, JSON.stringify(sonDurum));
      }
    } catch (e) {}
  };

  const removeFavorite = async (stationId) => {
    setFavorites((prev) => {
      const newFavs = prev.filter((f) => f.id !== stationId);
      AsyncStorage.setItem(`favorites_${user.phone}`, JSON.stringify(newFavs));
      return newFavs;
    });
    try {
      const key = `favori_son_durum_${user.phone}`;
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const sonDurum = JSON.parse(raw);
        delete sonDurum[stationId];
        await AsyncStorage.setItem(key, JSON.stringify(sonDurum));
      }
    } catch (e) {}
  };

  const isFavorite = (stationId) => favorites.some((f) => f.id === stationId);

  const bildirimlerTemizle = () => setBildirimler([]);

  if (loading) return null;

  return (
    <AppContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
        user,
        setUser,
        isLoggedIn,
        setIsLoggedIn,
        profilBilgileri,
        setProfilBilgileri,
        bildirimler,
        bildirimlerTemizle,
        checkFavoriNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
