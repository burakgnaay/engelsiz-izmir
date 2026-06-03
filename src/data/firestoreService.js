import { db } from "./firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  metroStations as mockMetro,
  izbanStations as mockIzban,
  announcements as mockAnnouncements,
} from "./mockData";

const OY_ESIGI = 3;
const OY_SURESI_MS = 60 * 60 * 1000; // 1 saat
const LOKAL_OY_KEY = "lokal_istasyon_oylar";

const sortStations = (stations) => {
  return stations.sort((a, b) => {
    const aNum = parseInt(a.id.replace(/\D/g, ""));
    const bNum = parseInt(b.id.replace(/\D/g, ""));
    const aType = a.id[0];
    const bType = b.id[0];
    if (aType !== bType) return aType.localeCompare(bType);
    return aNum - bNum;
  });
};

async function getLokalOylar() {
  try {
    const raw = await AsyncStorage.getItem(LOKAL_OY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function mergeLokalOylar(stations) {
  const lokal = await getLokalOylar();
  if (Object.keys(lokal).length === 0) return stations;
  return stations.map((s) => {
    const lokalS = lokal[s.id];
    if (!lokalS) return s;
    return {
      ...s,
      asansorOylar: lokalS.asansorOylar ?? s.asansorOylar,
      yuruyenMerdivenOylar: lokalS.yuruyenMerdivenOylar ?? s.yuruyenMerdivenOylar,
      asansorOylarTarihi: lokalS.asansorOylarTarihi ?? s.asansorOylarTarihi,
      yuruyenMerdivenOylarTarihi: lokalS.yuruyenMerdivenOylarTarihi ?? s.yuruyenMerdivenOylarTarihi,
      sonGuncelleme: lokalS.sonGuncelleme ?? s.sonGuncelleme,
    };
  });
}

export async function fetchStations() {
  let stations;
  try {
    const snapshot = await getDocs(collection(db, "stations"));
    if (snapshot.empty) {
      stations = sortStations([...mockMetro, ...mockIzban]);
    } else {
      stations = sortStations(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
    }
  } catch {
    stations = sortStations([...mockMetro, ...mockIzban]);
  }
  // Firestore'dan gelsin ya da mock'tan, lokal oylama geçmişini üst üste yaz
  return mergeLokalOylar(stations);
}

export async function fetchAnnouncements() {
  try {
    const snapshot = await getDocs(collection(db, "announcements"));
    if (snapshot.empty) return mockAnnouncements;
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch {
    return mockAnnouncements;
  }
}

export async function updateStationStatus(stationId, asansor, yuruyenMerdiven) {
  try {
    const stationRef = doc(db, "stations", stationId);
    await updateDoc(stationRef, {
      asansor,
      yuruyenMerdiven,
      sonGuncelleme: "Az önce",
    });
    return { success: true };
  } catch (e) {
    return { success: false };
  }
}

// ekipman: 'asansor' | 'yuruyenMerdiven'
// oy: 'calisiyor' | 'calismiyor'
export async function oyKullan(stationId, ekipman, oy) {
  const field = ekipman === "asansor" ? "asansorOylar" : "yuruyenMerdivenOylar";
  const tariField = ekipman === "asansor" ? "asansorOylarTarihi" : "yuruyenMerdivenOylarTarihi";
  const simdi = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const simdiStr = `Bugün ${simdi}`;

  // Oyu her zaman lokal AsyncStorage'a kaydet — Firestore çalışmasa bile sürdürülsün
  try {
    const lokal = await getLokalOylar();
    if (!lokal[stationId]) lokal[stationId] = {};
    const mevcutField = lokal[stationId][field] || { calisiyor: 0, calismiyor: 0 };
    lokal[stationId][field] = {
      ...mevcutField,
      [oy]: (mevcutField[oy] || 0) + 1,
    };
    lokal[stationId][tariField] = Date.now();
    lokal[stationId].sonGuncelleme = simdiStr;
    await AsyncStorage.setItem(LOKAL_OY_KEY, JSON.stringify(lokal));
  } catch {}

  // Firestore'a da yaz (erişilebilirse)
  try {
    const stationRef = doc(db, "stations", stationId);
    await updateDoc(stationRef, {
      [`${field}.${oy}`]: increment(1),
      [tariField]: Date.now(),
      sonGuncelleme: simdiStr,
    });
  } catch {}

  return { success: true };
}

// Oy sayısına göre görüntülenecek durumu hesaplar.
// Toplam oy >= OY_ESIGI ise çoğunluk kazanır, değilse orijinal durum "(doğrulanmadı)" etiketiyle döner.
export function hesaplaDurum(mockDurum, oylar, tarih) {
  if (!oylar) return { durum: mockDurum, dogrulanmis: false };
  if (tarih && Date.now() - tarih > OY_SURESI_MS) {
    return { durum: mockDurum, dogrulanmis: false, sureDoldu: true };
  }
  const calisiyor = oylar.calisiyor || 0;
  const calismiyor = oylar.calismiyor || 0;
  const toplam = calisiyor + calismiyor;
  if (toplam < OY_ESIGI) return { durum: mockDurum, dogrulanmis: false };
  return {
    durum: calisiyor >= calismiyor ? "calisiyor" : "calismıyor",
    dogrulanmis: true,
  };
}
