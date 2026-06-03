const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  doc,
  setDoc,
  getDocs,
  collection,
  deleteDoc,
} = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyBn4Kf06Qt2qzAs1mWJs2QXIzlJoCv0XII",
  authDomain: "erisimhat-19165.firebaseapp.com",
  projectId: "erisimhat-19165",
  storageBucket: "erisimhat-19165.firebasestorage.app",
  messagingSenderId: "786147204162",
  appId: "1:786147204162:web:55332ab875efb05d3621db",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const s = ["calisiyor", "calisiyor", "calisiyor", "calismıyor", "bilinmiyor"];
const t = [
  "1 dk önce",
  "2 dk önce",
  "5 dk önce",
  "8 dk önce",
  "12 dk önce",
  "15 dk önce",
  "20 dk önce",
  "30 dk önce",
];
const r = (arr) => arr[Math.floor(Math.random() * arr.length)];

const metroStations = [
  {
    id: "m1",
    name: "Narlıdere Kaymakamlık",
    lat: 38.39645742103462,
    lng: 26.991114377216793,
  },
  {
    id: "m2",
    name: "100. Yıl Cumhuriyet Şehitlik",
    lat: 38.395945557478136,
    lng: 27.00060234415901,
  },
  {
    id: "m3",
    name: "Narlıdere İtfaiye",
    lat: 38.39385769547982,
    lng: 27.015427692304996,
  },
  {
    id: "m4",
    name: "Güzel Sanatlar",
    lat: 38.39276749994259,
    lng: 27.024107070884373,
  },
  {
    id: "m5",
    name: "Dokuz Eylül Üniversitesi Hastanesi",
    lat: 38.39375280783423,
    lng: 27.037282202240085,
  },
  {
    id: "m6",
    name: "Çağdaş",
    lat: 38.394435909428964,
    lng: 27.045828621141332,
  },
  { id: "m7", name: "Balçova", lat: 38.39591769212523, lng: 27.05721165790693 },
  {
    id: "m8",
    name: "Fahrettin Altay",
    lat: 38.397077690236216,
    lng: 27.071389353685586,
  },
  {
    id: "m9",
    name: "Poligon",
    lat: 38.39340889621051,
    lng: 27.085809953685388,
  },
  {
    id: "m10",
    name: "Göztepe",
    lat: 38.39611838029406,
    lng: 27.09414061532279,
  },
  {
    id: "m11",
    name: "Hatay",
    lat: 38.401799722172235,
    lng: 27.102552386743618,
  },
  {
    id: "m12",
    name: "İzmirspor",
    lat: 38.40204599408801,
    lng: 27.111209651542847,
  },
  { id: "m13", name: "Üçyol", lat: 38.40593273688816, lng: 27.12106769251989 },
  { id: "m14", name: "Konak", lat: 38.41768318446304, lng: 27.12851870765116 },
  {
    id: "m15",
    name: "Çankaya",
    lat: 38.42253421572338,
    lng: 27.135497445187447,
  },
  {
    id: "m16",
    name: "Basmane",
    lat: 38.422974891755864,
    lng: 27.145160970885698,
  },
  { id: "m17", name: "Hilal", lat: 38.42709838119742, lng: 27.15461548489062 },
  {
    id: "m18",
    name: "Halkapınar",
    lat: 38.43506483833185,
    lng: 27.16955816928905,
  },
  {
    id: "m19",
    name: "Stadyum",
    lat: 38.442497813046444,
    lng: 27.18129516532477,
  },
  { id: "m20", name: "Sanayi", lat: 38.4481482522013, lng: 27.190198350104758 },
  { id: "m21", name: "Bölge", lat: 38.45536619019172, lng: 27.202458580670477 },
  {
    id: "m22",
    name: "Bornova Hastane",
    lat: 38.45843223128493,
    lng: 27.212083818155406,
  },
  {
    id: "m23",
    name: "Ege Üniversitesi",
    lat: 38.45984849730673,
    lng: 27.228622869803882,
  },
  {
    id: "m24",
    name: "Evka 3",
    lat: 38.465073485618674,
    lng: 27.22895140579917,
  },
];

const izbanStations = [
  { id: "i1", name: "Aliağa", lat: 38.78892127655904, lng: 26.966860402741748 },
  {
    id: "i2",
    name: "Biçerova",
    lat: 38.74984548081481,
    lng: 26.960387284904794,
  },
  {
    id: "i3",
    name: "Hatundere",
    lat: 38.69042577475527,
    lng: 27.01809710184439,
  },
  {
    id: "i4",
    name: "Menemen",
    lat: 38.60343336650494,
    lng: 27.077229592314044,
  },
  {
    id: "i5",
    name: "Egekent 2",
    lat: 38.56067386953654,
    lng: 27.044720947443135,
  },
  {
    id: "i6",
    name: "Ulukent",
    lat: 38.546922745812225,
    lng: 27.035773355546006,
  },
  {
    id: "i7",
    name: "Egekent",
    lat: 38.50745588103694,
    lng: 27.045863838384427,
  },
  {
    id: "i8",
    name: "Ata Sanayi",
    lat: 38.49898942618537,
    lng: 27.053408498812075,
  },
  { id: "i9", name: "Çiğli", lat: 38.49206914491374, lng: 27.063230219845618 },
  {
    id: "i10",
    name: "Mavişehir",
    lat: 38.482261761520135,
    lng: 27.08291113118531,
  },
  {
    id: "i11",
    name: "Şemikler",
    lat: 38.474986054925324,
    lng: 27.089829523305944,
  },
  {
    id: "i12",
    name: "Demirköprü",
    lat: 38.467956475616646,
    lng: 27.096808256056253,
  },
  {
    id: "i13",
    name: "Nergiz",
    lat: 38.45965439064029,
    lng: 27.104996759763612,
  },
  {
    id: "i14",
    name: "Karşıyaka",
    lat: 38.458032389527624,
    lng: 27.115040667949838,
  },
  {
    id: "i15",
    name: "Alaybey",
    lat: 38.460713786532565,
    lng: 27.12146614071073,
  },
  {
    id: "i16",
    name: "Naldöken",
    lat: 38.464834128060076,
    lng: 27.128336204458957,
  },
  { id: "i17", name: "Turan", lat: 38.46707022747507, lng: 27.14909655656977 },
  {
    id: "i18",
    name: "Bayraklı",
    lat: 38.46395027277836,
    lng: 27.164349368885375,
  },
  {
    id: "i19",
    name: "Salhane",
    lat: 38.45094881569023,
    lng: 27.17224905420152,
  },
  {
    id: "i20",
    name: "Halkapınar",
    lat: 38.43505663748379,
    lng: 27.168583388855794,
  },
  {
    id: "i21",
    name: "Alsancak",
    lat: 38.43929144997151,
    lng: 27.149256286231516,
  },
  {
    id: "i22",
    name: "Hilal",
    lat: 38.426879035044855,
    lng: 27.154518398125006,
  },
  { id: "i23", name: "Kemer", lat: 38.42223773127939, lng: 27.155828477960558 },
  {
    id: "i24",
    name: "Şirinyer",
    lat: 38.393366767547924,
    lng: 27.14694636389945,
  },
  { id: "i25", name: "Koşu", lat: 38.383501027262476, lng: 27.147420238596563 },
  {
    id: "i26",
    name: "İnkılap",
    lat: 38.36963476402003,
    lng: 27.139160954142636,
  },
  {
    id: "i27",
    name: "Semt Garajı",
    lat: 38.358944604644336,
    lng: 27.14326439375017,
  },
  { id: "i28", name: "Esbaş", lat: 38.33620979500066, lng: 27.136910680758607 },
  {
    id: "i29",
    name: "Gaziemir",
    lat: 38.32649228857649,
    lng: 27.140043255793234,
  },
  {
    id: "i30",
    name: "Sarnıç",
    lat: 38.31217345003414,
    lng: 27.144736911868016,
  },
  {
    id: "i31",
    name: "Adnan Menderes Havalimanı",
    lat: 38.29127012848275,
    lng: 27.149052237822286,
  },
  {
    id: "i32",
    name: "Cumaovası",
    lat: 38.26266845330265,
    lng: 27.163456963463,
  },
  {
    id: "i33",
    name: "Develi",
    lat: 38.203400769317376,
    lng: 27.16718172720851,
  },
  {
    id: "i34",
    name: "Tekeli",
    lat: 38.181280219430576,
    lng: 27.185987280401815,
  },
  {
    id: "i35",
    name: "Pancar",
    lat: 38.19760480112423,
    lng: 27.239610036991536,
  },
  {
    id: "i36",
    name: "Kuşçuburun",
    lat: 38.209523913611825,
    lng: 27.30884640233712,
  },
  {
    id: "i37",
    name: "Torbalı",
    lat: 38.16983749074629,
    lng: 27.347095998627598,
  },
  {
    id: "i38",
    name: "Tepeköy",
    lat: 38.14733114479844,
    lng: 27.36159272720601,
  },
  {
    id: "i39",
    name: "Sağlık",
    lat: 38.084791975719455,
    lng: 27.40097457323873,
  },
  { id: "i40", name: "Belevi", lat: 38.031211623867, lng: 27.435182115054218 },
  { id: "i41", name: "Selçuk", lat: 37.95088395376002, lng: 27.37308314603843 },
];

const announcements = [
  {
    id: "a1",
    title: "Üçyol İstasyonu Asansör Bakımı",
    desc: "Üçyol metrosu B çıkışındaki asansör 25 Nisan - 2 Mayıs tarihleri arasında bakım nedeniyle hizmet veremeyecektir.",
    tarih: "22 Nisan 2026",
  },
  {
    id: "a2",
    title: "Yeni Erişim Noktaları Açıldı",
    desc: "Bornova Hastane ve Basmane istasyonlarında yeni engelli rampası ve yönlendirme sistemi devreye alınmıştır.",
    tarih: "20 Nisan 2026",
  },
  {
    id: "a3",
    title: "Halkapınar Yürüyen Merdiven Arızası",
    desc: "Halkapınar istasyonu çıkış yürüyen merdiveni teknik arıza nedeniyle hizmet dışıdır.",
    tarih: "19 Nisan 2026",
  },
  {
    id: "a4",
    title: "Sefer Saatleri Güncellendi",
    desc: "Bayram tatili süresince metro ve İZBAN sefer saatleri yeniden düzenlenmiştir.",
    tarih: "18 Nisan 2026",
  },
  {
    id: "a5",
    title: "Narlıdere Hattı Erişilebilirlik Raporu",
    desc: "Şubat 2024'te açılan Narlıdere hattındaki 7 yeni istasyonun erişilebilirlik durumu güncellendi.",
    tarih: "15 Nisan 2026",
  },
  {
    id: "a6",
    title: "Gaziemir Asansör Devreye Alındı",
    desc: "Gaziemir İZBAN istasyonundaki yeni asansör sistemi başarıyla devreye alınmıştır.",
    tarih: "8 Nisan 2026",
  },
  {
    id: "a7",
    title: "ADM Havalimanı İstasyonu Güncelleme",
    desc: "Adnan Menderes Havalimanı İZBAN istasyonunda engelli yolcular için yeni bekleme alanları oluşturulmuştur.",
    tarih: "5 Nisan 2026",
  },
];

async function clearCollection(colName) {
  const snap = await getDocs(collection(db, colName));
  for (const d of snap.docs) await deleteDoc(doc(db, colName, d.id));
  console.log(
    `  🗑️  ${colName} temizlendi (${snap.docs.length} kayıt silindi)`,
  );
}

async function seed() {
  console.log("🔥 Firestore temizleniyor ve yeniden yükleniyor...\n");

  await clearCollection("stations");
  await clearCollection("announcements");

  console.log("\n📍 Metro durakları (" + metroStations.length + " durak)...");
  for (const st of metroStations) {
    await setDoc(doc(db, "stations", st.id), {
      ...st,
      type: "Metro",
      line: "M1",
      asansor: r(s),
      yuruyenMerdiven: r(s),
      sonGuncelleme: r(t),
      asansorOylar: { calisiyor: 0, calismiyor: 0 },
      yuruyenMerdivenOylar: { calisiyor: 0, calismiyor: 0 },
    });
    console.log("  ✓", st.name);
  }

  console.log("\n📍 İZBAN durakları (" + izbanStations.length + " durak)...");
  for (const st of izbanStations) {
    await setDoc(doc(db, "stations", st.id), {
      ...st,
      type: "İZBAN",
      line: "İZBAN",
      asansor: r(s),
      yuruyenMerdiven: r(s),
      sonGuncelleme: r(t),
      asansorOylar: { calisiyor: 0, calismiyor: 0 },
      yuruyenMerdivenOylar: { calisiyor: 0, calismiyor: 0 },
    });
    console.log("  ✓", st.name);
  }

  console.log("\n📢 Duyurular...");
  for (const a of announcements) {
    await setDoc(doc(db, "announcements", a.id), a);
    console.log("  ✓", a.title);
  }

  console.log(
    "\n✅ Toplam " +
      (metroStations.length + izbanStations.length) +
      " durak yüklendi! (24 Metro + 41 İZBAN)",
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});
