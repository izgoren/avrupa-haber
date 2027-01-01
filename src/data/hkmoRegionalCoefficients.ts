// HKMO Yöresel Katsayılar 2027/1 (01.01.2027 – 30.06.2027)
// ve İmar Planı Uygulamaları A Sabiti Tablosu (PDF sayfa 11–17)
// + TKGM Lisanslı Büro (LİHKAB) İl Katsayıları

export interface DistrictCoefficient {
  name: string;
  k: number; // HKMO 2027/1 Yöresel Katsayı
}

export interface ProvinceTariffData {
  plate: string;
  name: string;
  aConstant: number; // Poz I A Sabiti (12000 | 10000 | 9000)
  lihkabK: number; // TKGM Lisanslı Büro il katsayısı
  districts: DistrictCoefficient[];
}

// A Sabiti = 12.000,00 TL:
// Ankara, Aydın, Balıkesir, Bursa, Çanakkale, Denizli, Eskişehir, İstanbul, İzmir, Manisa, Muğla, Uşak, Yalova
// A Sabiti = 10.000,00 TL:
// Bolu, Kırıkkale, Kırşehir, Rize
// A Sabiti = 9.000,00 TL: Diğer tüm iller

function d(pairs: [string, number][]): DistrictCoefficient[] {
  return pairs.map(([name, k]) => ({ name, k }));
}

export const TURKEY_TARIFF_PROVINCES: ProvinceTariffData[] = [
  {
    plate: '01',
    name: 'Adana',
    aConstant: 9000,
    lihkabK: 1.01,
    districts: d([
      ['Aladağ', 1.0], ['Ceyhan', 1.0], ['Çukurova', 1.0], ['Feke', 1.0], ['İmamoğlu', 1.0],
      ['Karaisalı', 1.0], ['Karataş', 1.0], ['Kozan', 1.0], ['Pozantı', 1.0], ['Saimbeyli', 1.0],
      ['Sarıçam', 1.0], ['Seyhan', 1.0], ['Tufanbeyli', 1.0], ['Yumurtalık', 1.0], ['Yüreğir', 1.0],
    ]),
  },
  {
    plate: '02',
    name: 'Adıyaman',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Besni', 1.4], ['Çelikhan', 1.4], ['Gerger', 1.4], ['Gölbaşı', 1.4], ['Kahta', 1.4],
      ['Merkez', 1.4], ['Samsat', 1.4], ['Sincik', 1.4], ['Tut', 1.4],
    ]),
  },
  {
    plate: '03',
    name: 'Afyonkarahisar',
    aConstant: 9000,
    lihkabK: 0.99,
    districts: d([
      ['Başmakçı', 0.7], ['Bayat', 0.7], ['Bolvadin', 0.8], ['Çay', 0.8], ['Çobanlar', 0.7],
      ['Dazkırı', 0.7], ['Dinar', 0.8], ['Emirdağ', 0.8], ['Evciler', 0.7], ['Hocalar', 0.7],
      ['İhsaniye', 0.7], ['İscehisar', 0.7], ['Kızılören', 0.7], ['Merkez', 1.1], ['Sandıklı', 0.8],
      ['Sinanpaşa', 0.8], ['Sultandağı', 0.8], ['Şuhut', 0.7],
    ]),
  },
  {
    plate: '04',
    name: 'Ağrı',
    aConstant: 9000,
    lihkabK: 0.92,
    districts: d([
      ['Diyadin', 0.6], ['Doğubayazıt', 0.6], ['Eleşkirt', 0.6], ['Hamur', 0.6],
      ['Merkez', 0.6], ['Patnos', 0.6], ['Taşlıçay', 0.6], ['Tutak', 0.6],
    ]),
  },
  {
    plate: '05',
    name: 'Amasya',
    aConstant: 9000,
    lihkabK: 1.0,
    districts: d([
      ['Göynücek', 0.7], ['Gümüşhacıköy', 0.7], ['Hamamözü', 0.7], ['Merkez', 0.9],
      ['Merzifon', 0.9], ['Suluova', 0.8], ['Taşova', 0.8],
    ]),
  },
  {
    plate: '06',
    name: 'Ankara',
    aConstant: 12000,
    lihkabK: 1.02,
    districts: d([
      ['Akyurt', 0.9], ['Altındağ', 1.2], ['Ayaş', 0.8], ['Bala', 0.8], ['Beypazarı', 1.0],
      ['Çamlıdere', 1.0], ['Çankaya', 1.5], ['Çubuk', 0.9], ['Elmadağ', 0.8], ['Etimesgut', 1.2],
      ['Evren', 0.6], ['Gölbaşı', 1.2], ['Güdül', 0.7], ['Haymana', 0.9], ['Kahramankazan', 1.0],
      ['Kalecik', 1.0], ['Keçiören', 1.2], ['Kızılcahamam', 1.0], ['Mamak', 1.2], ['Nallıhan', 0.8],
      ['Polatlı', 0.9], ['Pursaklar', 1.0], ['Sincan', 1.0], ['Şereflikoçhisar', 0.7], ['Yenimahalle', 1.2],
    ]),
  },
  {
    plate: '07',
    name: 'Antalya',
    aConstant: 9000,
    lihkabK: 1.06,
    districts: d([
      ['Akseki', 0.8], ['Aksu', 1.3], ['Alanya', 1.4], ['Demre', 1.2], ['Döşemealtı', 1.3],
      ['Elmalı', 0.9], ['Finike', 1.2], ['Gazipaşa', 1.0], ['Gündoğmuş', 0.7], ['İbradı', 0.7],
      ['Kaş', 1.2], ['Kemer', 1.2], ['Kepez', 1.3], ['Konyaaltı', 1.3], ['Korkuteli', 1.0],
      ['Kumluca', 1.2], ['Manavgat', 1.3], ['Muratpaşa', 1.3], ['Serik', 1.2],
    ]),
  },
  {
    plate: '08',
    name: 'Artvin',
    aConstant: 9000,
    lihkabK: 1.05,
    districts: d([
      ['Ardanuç', 0.8], ['Arhavi', 0.9], ['Borçka', 0.8], ['Hopa', 0.9], ['Kemalpaşa', 0.8],
      ['Merkez', 1.0], ['Murgul', 0.8], ['Şavşat', 0.8], ['Yusufeli', 0.8],
    ]),
  },
  {
    plate: '09',
    name: 'Aydın',
    aConstant: 12000,
    lihkabK: 1.06,
    districts: d([
      ['Bozdoğan', 0.9], ['Buharkent', 0.9], ['Çine', 1.2], ['Didim', 1.4], ['Efeler', 1.5],
      ['Germencik', 1.2], ['İncirliova', 1.2], ['Karacasu', 0.8], ['Karpuzlu', 1.1], ['Koçarlı', 1.2],
      ['Köşk', 1.2], ['Kuşadası', 1.4], ['Kuyucak', 0.8], ['Nazilli', 0.9], ['Söke', 1.2],
      ['Sultanhisar', 0.9], ['Yenipazar', 0.9],
    ]),
  },
  {
    plate: '10',
    name: 'Balıkesir',
    aConstant: 12000,
    lihkabK: 1.01,
    districts: d([
      ['Altıeylül', 1.0], ['Ayvalık', 1.0], ['Balya', 0.7], ['Bandırma', 1.0], ['Bigadiç', 0.9],
      ['Burhaniye', 1.0], ['Dursunbey', 0.7], ['Edremit', 1.0], ['Erdek', 1.0], ['Gömeç', 0.8],
      ['Gönen', 0.9], ['Havran', 0.7], ['İvrindi', 0.7], ['Karesi', 1.0], ['Kepsut', 0.7],
      ['Manyas', 0.8], ['Marmara', 1.1], ['Savaştepe', 0.7], ['Sındırgı', 0.7], ['Susurluk', 0.9],
    ]),
  },
  {
    plate: '11',
    name: 'Bilecik',
    aConstant: 9000,
    lihkabK: 1.06,
    districts: d([
      ['Bozüyük', 1.0], ['Gölpazarı', 1.0], ['İnhisar', 1.0], ['Merkez', 1.0],
      ['Osmaneli', 1.0], ['Pazaryeri', 1.0], ['Söğüt', 1.0], ['Yenipazar', 1.0],
    ]),
  },
  {
    plate: '12',
    name: 'Bingöl',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Adaklı', 0.9], ['Genç', 0.9], ['Karlıova', 0.9], ['Kiğı', 0.9],
      ['Merkez', 0.95], ['Solhan', 0.9], ['Yayladere', 0.9], ['Yedisu', 0.9],
    ]),
  },
  {
    plate: '13',
    name: 'Bitlis',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Adilcevaz', 0.5], ['Ahlat', 0.5], ['Güroymak', 0.5], ['Hizan', 0.5],
      ['Merkez', 0.6], ['Mutki', 0.5], ['Tatvan', 0.6],
    ]),
  },
  {
    plate: '14',
    name: 'Bolu',
    aConstant: 10000,
    lihkabK: 1.03,
    districts: d([
      ['Dörtdivan', 1.0], ['Gerede', 1.2], ['Göynük', 1.0], ['Kıbrıscık', 1.0], ['Mengen', 1.0],
      ['Merkez', 1.2], ['Mudurnu', 1.0], ['Seben', 1.0], ['Yeniçağa', 1.0],
    ]),
  },
  {
    plate: '15',
    name: 'Burdur',
    aConstant: 9000,
    lihkabK: 1.06,
    districts: d([
      ['Ağlasun', 0.8], ['Altınyayla', 0.8], ['Bucak', 1.0], ['Çavdır', 0.8], ['Çeltikçi', 0.8],
      ['Gölhisar', 0.8], ['Karamanlı', 0.8], ['Kemer', 0.8], ['Merkez', 1.0], ['Tefenni', 0.8], ['Yeşilova', 0.8],
    ]),
  },
  {
    plate: '16',
    name: 'Bursa',
    aConstant: 12000,
    lihkabK: 1.06,
    districts: d([
      ['Büyükorhan', 1.0], ['Gemlik', 1.2], ['Gürsu', 1.2], ['Harmancık', 1.0], ['İnegöl', 1.0],
      ['İznik', 1.1], ['Karacabey', 1.0], ['Keles', 1.0], ['Kestel', 1.2], ['Mudanya', 1.4],
      ['Mustafakemalpaşa', 1.0], ['Nilüfer', 1.5], ['Orhaneli', 1.1], ['Orhangazi', 1.1],
      ['Osmangazi', 1.5], ['Yenişehir', 0.9], ['Yıldırım', 1.5],
    ]),
  },
  {
    plate: '17',
    name: 'Çanakkale',
    aConstant: 12000,
    lihkabK: 1.01,
    districts: d([
      ['Ayvacık', 0.8], ['Bayramiç', 0.8], ['Biga', 0.8], ['Bozcaada', 0.8], ['Çan', 0.8],
      ['Eceabat', 0.8], ['Ezine', 0.8], ['Gelibolu', 0.8], ['Gökçeada', 0.8], ['Lapseki', 0.8],
      ['Merkez', 0.9], ['Yenice', 0.8],
    ]),
  },
  {
    plate: '18',
    name: 'Çankırı',
    aConstant: 9000,
    lihkabK: 0.99,
    districts: d([
      ['Atkaracalar', 0.9], ['Bayramören', 0.9], ['Çerkeş', 0.9], ['Eldivan', 0.9], ['Ilgaz', 0.9],
      ['Kızılırmak', 0.9], ['Korgun', 0.9], ['Kurşunlu', 0.9], ['Merkez', 1.2], ['Orta', 0.9],
      ['Şabanözü', 0.9], ['Yapraklı', 0.9],
    ]),
  },
  {
    plate: '19',
    name: 'Çorum',
    aConstant: 9000,
    lihkabK: 1.0,
    districts: d([
      ['Alaca', 1.0], ['Bayat', 0.7], ['Boğazkale', 0.7], ['Dodurga', 0.8], ['İskilip', 0.8],
      ['Kargı', 0.8], ['Laçin', 0.7], ['Mecitözü', 0.8], ['Merkez', 1.0], ['Oğuzlar', 0.7],
      ['Ortaköy', 0.7], ['Osmancık', 1.0], ['Sungurlu', 1.0], ['Uğurludağ', 0.7],
    ]),
  },
  {
    plate: '20',
    name: 'Denizli',
    aConstant: 12000,
    lihkabK: 1.06,
    districts: d([
      ['Acıpayam', 0.8], ['Babadağ', 0.8], ['Baklan', 0.8], ['Bekilli', 0.8], ['Beyağaç', 0.8],
      ['Bozkurt', 0.8], ['Buldan', 0.8], ['Çal', 0.8], ['Çameli', 0.8], ['Çardak', 0.8],
      ['Çivril', 0.8], ['Güney', 0.8], ['Honaz', 1.0], ['Kale', 0.8], ['Merkezefendi', 1.2],
      ['Pamukkale', 1.2], ['Sarayköy', 1.0], ['Serinhisar', 0.8], ['Tavas', 0.8],
    ]),
  },
  {
    plate: '21',
    name: 'Diyarbakır',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Bağlar', 1.0], ['Bismil', 0.7], ['Çermik', 0.7], ['Çınar', 0.7], ['Çüngüş', 0.7],
      ['Dicle', 0.7], ['Eğil', 0.7], ['Ergani', 0.7], ['Hani', 0.7], ['Hazro', 0.7],
      ['Kayapınar', 1.0], ['Kocaköy', 0.7], ['Kulp', 0.7], ['Lice', 0.7], ['Silvan', 0.7],
      ['Sur', 1.0], ['Yenişehir', 1.0],
    ]),
  },
  {
    plate: '22',
    name: 'Edirne',
    aConstant: 9000,
    lihkabK: 1.02,
    districts: d([
      ['Enez', 1.2], ['Havsa', 1.0], ['İpsala', 1.0], ['Keşan', 1.2], ['Lalapaşa', 1.0],
      ['Meriç', 1.0], ['Merkez', 1.2], ['Süloğlu', 1.0], ['Uzunköprü', 1.2],
    ]),
  },
  {
    plate: '23',
    name: 'Elazığ',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Ağın', 0.6], ['Alacakaya', 0.6], ['Arıcak', 0.6], ['Baskil', 0.6], ['Karakoçan', 0.6],
      ['Keban', 0.6], ['Kovancılar', 0.6], ['Maden', 0.6], ['Merkez', 0.8], ['Palu', 0.6], ['Sivrice', 0.6],
    ]),
  },
  {
    plate: '24',
    name: 'Erzincan',
    aConstant: 9000,
    lihkabK: 0.98,
    districts: d([
      ['Çayırlı', 0.7], ['İliç', 0.7], ['Kemah', 0.7], ['Kemaliye', 0.7], ['Merkez', 0.8],
      ['Otlukbeli', 0.7], ['Refahiye', 0.7], ['Tercan', 0.7], ['Üzümlü', 0.7],
    ]),
  },
  {
    plate: '25',
    name: 'Erzurum',
    aConstant: 9000,
    lihkabK: 0.98,
    districts: d([
      ['Aşkale', 0.9], ['Aziziye', 1.0], ['Çat', 0.9], ['Hınıs', 0.9], ['Horasan', 0.9],
      ['İspir', 0.9], ['Karaçoban', 0.9], ['Karayazı', 0.9], ['Köprüköy', 0.9], ['Narman', 0.9],
      ['Oltu', 0.9], ['Olur', 0.9], ['Palandöken', 1.0], ['Pasinler', 0.9], ['Pazaryolu', 0.9],
      ['Şenkaya', 0.9], ['Tekman', 0.9], ['Tortum', 0.9], ['Uzundere', 0.9], ['Yakutiye', 1.0],
    ]),
  },
  {
    plate: '26',
    name: 'Eskişehir',
    aConstant: 12000,
    lihkabK: 1.06,
    districts: d([
      ['Alpu', 1.1], ['Beylikova', 1.1], ['Çifteler', 1.1], ['Günyüzü', 1.1], ['Han', 1.1],
      ['İnönü', 1.1], ['Mahmudiye', 1.1], ['Mihalgazi', 1.1], ['Mihalıççık', 1.1], ['Odunpazarı', 1.1],
      ['Sarıcakaya', 1.1], ['Seyitgazi', 1.1], ['Sivrihisar', 1.1], ['Tepebaşı', 1.1],
    ]),
  },
  {
    plate: '27',
    name: 'Gaziantep',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Araban', 0.9], ['İslahiye', 0.9], ['Karkamış', 0.8], ['Nizip', 1.0], ['Nurdağı', 0.9],
      ['Oğuzeli', 1.2], ['Şahinbey', 1.2], ['Şehitkamil', 1.2], ['Yavuzeli', 0.9],
    ]),
  },
  {
    plate: '28',
    name: 'Giresun',
    aConstant: 9000,
    lihkabK: 1.05,
    districts: d([
      ['Alucra', 0.7], ['Bulancak', 1.0], ['Çamoluk', 0.7], ['Çanakçı', 0.7], ['Dereli', 0.7],
      ['Doğankent', 0.7], ['Espiye', 0.8], ['Eynesil', 0.7], ['Görele', 0.8], ['Güce', 0.7],
      ['Keşap', 0.8], ['Merkez', 1.0], ['Piraziz', 0.7], ['Şebinkarahisar', 0.7], ['Tirebolu', 0.8], ['Yağlıdere', 0.7],
    ]),
  },
  {
    plate: '29',
    name: 'Gümüşhane',
    aConstant: 9000,
    lihkabK: 1.05,
    districts: d([
      ['Kelkit', 0.6], ['Köse', 0.6], ['Kürtün', 0.6], ['Merkez', 0.8], ['Şiran', 0.6], ['Torul', 0.6],
    ]),
  },
  {
    plate: '30',
    name: 'Hakkari',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Çukurca', 0.7], ['Derecik', 0.7], ['Merkez', 0.7], ['Şemdinli', 0.7], ['Yüksekova', 0.7],
    ]),
  },
  {
    plate: '31',
    name: 'Hatay',
    aConstant: 9000,
    lihkabK: 0.93,
    districts: d([
      ['Altınözü', 0.5], ['Antakya', 0.7], ['Arsuz', 0.9], ['Belen', 0.9], ['Defne', 0.7],
      ['Dörtyol', 0.6], ['Erzin', 0.6], ['Hassa', 0.5], ['İskenderun', 0.9], ['Kırıkhan', 0.7],
      ['Kumlu', 0.5], ['Payas', 0.7], ['Reyhanlı', 0.5], ['Samandağ', 0.5], ['Yayladağı', 0.5],
    ]),
  },
  {
    plate: '32',
    name: 'Isparta',
    aConstant: 9000,
    lihkabK: 1.06,
    districts: d([
      ['Aksu', 0.7], ['Atabey', 0.7], ['Eğirdir', 0.7], ['Gelendost', 0.7], ['Gönen', 0.7],
      ['Keçiborlu', 0.7], ['Merkez', 0.8], ['Senirkent', 0.7], ['Sütçüler', 0.7], ['Şarkikaraağaç', 0.7],
      ['Uluborlu', 0.7], ['Yalvaç', 0.7], ['Yenişarbademli', 0.7],
    ]),
  },
  {
    plate: '33',
    name: 'Mersin',
    aConstant: 9000,
    lihkabK: 1.01,
    districts: d([
      ['Akdeniz', 1.0], ['Anamur', 0.9], ['Aydıncık', 0.6], ['Bozyazı', 0.9], ['Çamlıyayla', 0.8],
      ['Erdemli', 0.8], ['Gülnar', 0.5], ['Mezitli', 1.0], ['Mut', 0.7], ['Silifke', 0.8],
      ['Tarsus', 0.9], ['Toroslar', 1.0], ['Yenişehir', 1.0],
    ]),
  },
  {
    plate: '34',
    name: 'İstanbul',
    aConstant: 12000,
    lihkabK: 1.13,
    districts: d([
      ['Adalar', 1.7], ['Arnavutköy', 1.7], ['Ataşehir', 1.6], ['Avcılar', 1.4], ['Bağcılar', 1.4],
      ['Bahçelievler', 1.4], ['Bakırköy', 1.4], ['Başakşehir', 1.6], ['Bayrampaşa', 1.4], ['Beşiktaş', 1.7],
      ['Beykoz', 1.7], ['Beylikdüzü', 1.5], ['Beyoğlu', 1.5], ['Büyükçekmece', 1.5], ['Çatalca', 1.5],
      ['Çekmeköy', 1.4], ['Esenler', 1.4], ['Esenyurt', 1.6], ['Eyüpsultan', 1.4], ['Fatih', 1.5],
      ['Gaziosmanpaşa', 1.4], ['Güngören', 1.4], ['Kadıköy', 1.9], ['Kağıthane', 1.4], ['Kartal', 1.5],
      ['Küçükçekmece', 1.4], ['Maltepe', 1.6], ['Pendik', 1.4], ['Sancaktepe', 1.4], ['Sarıyer', 1.5],
      ['Silivri', 1.3], ['Sultanbeyli', 1.4], ['Sultangazi', 1.4], ['Şile', 1.4], ['Şişli', 1.7],
      ['Tuzla', 1.6], ['Ümraniye', 1.5], ['Üsküdar', 1.8], ['Zeytinburnu', 1.4],
    ]),
  },
  {
    plate: '35',
    name: 'İzmir',
    aConstant: 12000,
    lihkabK: 1.07,
    districts: d([
      ['Aliağa', 1.1], ['Balçova', 1.2], ['Bayındır', 1.0], ['Bayraklı', 1.2], ['Bergama', 1.0],
      ['Beydağ', 0.7], ['Bornova', 1.2], ['Buca', 1.2], ['Çeşme', 1.4], ['Çiğli', 1.2],
      ['Dikili', 1.1], ['Foça', 1.1], ['Gaziemir', 1.2], ['Güzelbahçe', 1.2], ['Karabağlar', 1.2],
      ['Karaburun', 1.0], ['Karşıyaka', 1.2], ['Kemalpaşa', 1.1], ['Kınık', 0.8], ['Kiraz', 0.7],
      ['Konak', 1.2], ['Menderes', 1.1], ['Menemen', 1.1], ['Narlıdere', 1.2], ['Ödemiş', 1.0],
      ['Seferihisar', 1.2], ['Selçuk', 1.0], ['Tire', 1.0], ['Torbalı', 1.0], ['Urla', 1.1],
    ]),
  },
  {
    plate: '36',
    name: 'Kars',
    aConstant: 9000,
    lihkabK: 0.92,
    districts: d([
      ['Akyaka', 0.5], ['Arpaçay', 0.5], ['Digor', 0.5], ['Kağızman', 0.5],
      ['Merkez', 0.5], ['Sarıkamış', 0.5], ['Selim', 0.5], ['Susuz', 0.5],
    ]),
  },
  {
    plate: '37',
    name: 'Kastamonu',
    aConstant: 9000,
    lihkabK: 0.99,
    districts: d([
      ['Abana', 1.0], ['Ağlı', 1.0], ['Araç', 1.0], ['Azdavay', 1.0], ['Bozkurt', 1.0],
      ['Cide', 1.0], ['Çatalzeytin', 1.0], ['Daday', 1.0], ['Devrekani', 1.0], ['Doğanyurt', 1.0],
      ['Hanönü', 1.0], ['İhsangazi', 1.0], ['İnebolu', 1.0], ['Küre', 1.0], ['Merkez', 1.0],
      ['Pınarbaşı', 1.0], ['Seydiler', 1.0], ['Şenpazar', 1.0], ['Taşköprü', 1.0], ['Tosya', 1.0],
    ]),
  },
  {
    plate: '38',
    name: 'Kayseri',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Akkışla', 1.0], ['Bünyan', 1.4], ['Develi', 1.2], ['Felahiye', 1.0], ['Hacılar', 1.7],
      ['İncesu', 1.4], ['Kocasinan', 1.7], ['Melikgazi', 1.7], ['Özvatan', 1.0], ['Pınarbaşı', 1.0],
      ['Sarıoğlan', 1.0], ['Sarız', 1.0], ['Talas', 1.7], ['Tomarza', 1.0], ['Yahyalı', 1.2], ['Yeşilhisar', 1.2],
    ]),
  },
  {
    plate: '39',
    name: 'Kırklareli',
    aConstant: 9000,
    lihkabK: 1.02,
    districts: d([
      ['Babaeski', 1.0], ['Demirköy', 1.0], ['Kofçaz', 1.0], ['Lüleburgaz', 1.0],
      ['Merkez', 1.0], ['Pehlivanköy', 1.0], ['Pınarhisar', 1.0], ['Vize', 1.0],
    ]),
  },
  {
    plate: '40',
    name: 'Kırşehir',
    aConstant: 10000,
    lihkabK: 0.97,
    districts: d([
      ['Akçakent', 0.8], ['Akpınar', 0.8], ['Boztepe', 0.8], ['Çiçekdağı', 0.9],
      ['Kaman', 1.0], ['Merkez', 1.1], ['Mucur', 0.9],
    ]),
  },
  {
    plate: '41',
    name: 'Kocaeli',
    aConstant: 9000,
    lihkabK: 1.03,
    districts: d([
      ['Başiskele', 1.3], ['Çayırova', 1.3], ['Darıca', 1.3], ['Derince', 1.3], ['Dilovası', 1.3],
      ['Gebze', 1.3], ['Gölcük', 1.3], ['İzmit', 1.3], ['Kandıra', 1.1], ['Karamürsel', 1.3],
      ['Kartepe', 1.3], ['Körfez', 1.3],
    ]),
  },
  {
    plate: '42',
    name: 'Konya',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Ahırlı', 0.6], ['Akören', 0.6], ['Akşehir', 1.0], ['Altınekin', 0.6], ['Beyşehir', 0.8],
      ['Bozkır', 0.6], ['Cihanbeyli', 0.6], ['Çeltik', 0.6], ['Çumra', 0.6], ['Derbent', 0.6],
      ['Derebucak', 0.6], ['Doğanhisar', 0.6], ['Emirgazi', 0.6], ['Ereğli', 0.8], ['Güneysınır', 0.6],
      ['Hadim', 0.6], ['Halkapınar', 0.6], ['Hüyük', 0.6], ['Ilgın', 0.6], ['Kadınhanı', 0.6],
      ['Karapınar', 0.6], ['Karatay', 1.0], ['Kulu', 0.6], ['Meram', 1.0], ['Sarayönü', 0.6],
      ['Selçuklu', 1.0], ['Seydişehir', 0.8], ['Taşkent', 0.6], ['Tuzlukçu', 0.6], ['Yalıhüyük', 0.6], ['Yunak', 0.6],
    ]),
  },
  {
    plate: '43',
    name: 'Kütahya',
    aConstant: 9000,
    lihkabK: 0.99,
    districts: d([
      ['Altıntaş', 0.7], ['Aslanapa', 0.7], ['Çavdarhisar', 0.8], ['Domaniç', 0.8], ['Dumlupınar', 0.7],
      ['Emet', 0.8], ['Gediz', 0.8], ['Hisarcık', 0.8], ['Merkez', 1.0], ['Pazarlar', 0.7],
      ['Simav', 0.8], ['Şaphane', 0.7], ['Tavşanlı', 0.8],
    ]),
  },
  {
    plate: '44',
    name: 'Malatya',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Akçadağ', 1.1], ['Arapgir', 1.1], ['Arguvan', 1.1], ['Battalgazi', 1.3], ['Darende', 1.1],
      ['Doğanşehir', 1.1], ['Doğanyol', 1.1], ['Hekimhan', 1.1], ['Kale', 1.1], ['Kuluncak', 1.1],
      ['Pütürge', 1.1], ['Yazıhan', 1.1], ['Yeşilyurt', 1.3],
    ]),
  },
  {
    plate: '45',
    name: 'Manisa',
    aConstant: 12000,
    lihkabK: 0.99,
    districts: d([
      ['Ahmetli', 0.6], ['Akhisar', 1.0], ['Alaşehir', 0.8], ['Demirci', 0.6], ['Gölmarmara', 0.8],
      ['Gördes', 0.6], ['Kırkağaç', 0.9], ['Köprübaşı', 0.6], ['Kula', 0.6], ['Salihli', 0.8],
      ['Sarıgöl', 0.6], ['Saruhanlı', 0.7], ['Selendi', 0.6], ['Soma', 1.0], ['Şehzadeler', 1.0],
      ['Turgutlu', 0.8], ['Yunusemre', 1.0],
    ]),
  },
  {
    plate: '46',
    name: 'Kahramanmaraş',
    aConstant: 9000,
    lihkabK: 0.93,
    districts: d([
      ['Afşin', 1.1], ['Andırın', 1.1], ['Çağlayancerit', 1.1], ['Dulkadiroğlu', 1.1], ['Ekinözü', 1.1],
      ['Elbistan', 1.1], ['Göksun', 1.1], ['Nurhak', 1.1], ['Onikişubat', 1.1], ['Pazarcık', 1.1], ['Türkoğlu', 1.1],
    ]),
  },
  {
    plate: '47',
    name: 'Mardin',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Artuklu', 0.9], ['Dargeçit', 0.7], ['Derik', 0.7], ['Kızıltepe', 0.9], ['Mazıdağı', 0.7],
      ['Midyat', 0.9], ['Nusaybin', 0.7], ['Ömerli', 0.7], ['Savur', 0.7], ['Yeşilli', 0.7],
    ]),
  },
  {
    plate: '48',
    name: 'Muğla',
    aConstant: 12000,
    lihkabK: 1.06,
    districts: d([
      ['Bodrum', 1.7], ['Dalaman', 1.0], ['Datça', 1.4], ['Fethiye', 1.2], ['Kavaklıdere', 1.0],
      ['Köyceğiz', 1.2], ['Marmaris', 1.5], ['Menteşe', 1.4], ['Milas', 1.4], ['Ortaca', 1.0],
      ['Seydikemer', 1.2], ['Ula', 1.2], ['Yatağan', 1.2],
    ]),
  },
  {
    plate: '49',
    name: 'Muş',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Bulanık', 1.0], ['Hasköy', 1.0], ['Korkut', 1.0], ['Malazgirt', 1.0], ['Merkez', 1.0], ['Varto', 1.0],
    ]),
  },
  {
    plate: '50',
    name: 'Nevşehir',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Acıgöl', 0.9], ['Avanos', 1.1], ['Derinkuyu', 0.9], ['Gülşehir', 0.9],
      ['Hacıbektaş', 0.9], ['Kozaklı', 0.9], ['Merkez', 1.2], ['Ürgüp', 1.1],
    ]),
  },
  {
    plate: '51',
    name: 'Niğde',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Altunhisar', 1.0], ['Bor', 1.2], ['Çamardı', 1.0], ['Çiftlik', 1.0], ['Merkez', 1.3], ['Ulukışla', 1.0],
    ]),
  },
  {
    plate: '52',
    name: 'Ordu',
    aConstant: 9000,
    lihkabK: 1.05,
    districts: d([
      ['Akkuş', 0.6], ['Altınordu', 0.8], ['Aybastı', 0.6], ['Çamaş', 0.6], ['Çatalpınar', 0.6],
      ['Çaybaşı', 0.6], ['Fatsa', 0.6], ['Gölköy', 0.6], ['Gülyalı', 0.8], ['Gürgentepe', 0.6],
      ['İkizce', 0.6], ['Kabadüz', 0.6], ['Kabataş', 0.6], ['Korgan', 0.6], ['Kumru', 0.6],
      ['Mesudiye', 0.6], ['Perşembe', 0.7], ['Ulubey', 0.6], ['Ünye', 0.9],
    ]),
  },
  {
    plate: '53',
    name: 'Rize',
    aConstant: 10000,
    lihkabK: 1.05,
    districts: d([
      ['Ardeşen', 0.7], ['Çamlıhemşin', 0.7], ['Çayeli', 0.7], ['Derepazarı', 0.7], ['Fındıklı', 0.7],
      ['Güneysu', 0.7], ['Hemşin', 0.7], ['İkizdere', 0.7], ['İyidere', 0.7], ['Kalkandere', 0.7],
      ['Merkez', 0.9], ['Pazar', 0.7],
    ]),
  },
  {
    plate: '54',
    name: 'Sakarya',
    aConstant: 9000,
    lihkabK: 1.03,
    districts: d([
      ['Adapazarı', 1.3], ['Akyazı', 1.3], ['Arifiye', 1.3], ['Erenler', 1.3], ['Ferizli', 1.3],
      ['Geyve', 1.3], ['Hendek', 1.3], ['Karapürçek', 1.3], ['Karasu', 1.3], ['Kaynarca', 1.3],
      ['Kocaali', 1.3], ['Pamukova', 1.3], ['Sapanca', 1.3], ['Serdivan', 1.3], ['Söğütlü', 1.3], ['Taraklı', 1.3],
    ]),
  },
  {
    plate: '55',
    name: 'Samsun',
    aConstant: 9000,
    lihkabK: 1.0,
    districts: d([
      ['19 Mayıs', 1.0], ['Alaçam', 0.7], ['Asarcık', 0.6], ['Atakum', 1.0], ['Ayvacık', 0.8],
      ['Bafra', 0.8], ['Canik', 1.0], ['Çarşamba', 0.8], ['Havza', 0.7], ['İlkadım', 1.0],
      ['Kavak', 0.6], ['Ladik', 0.6], ['Salıpazarı', 0.8], ['Tekkeköy', 1.0], ['Terme', 0.8],
      ['Vezirköprü', 0.8], ['Yakakent', 0.7],
    ]),
  },
  {
    plate: '56',
    name: 'Siirt',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Baykan', 0.5], ['Eruh', 0.5], ['Kurtalan', 0.5], ['Merkez', 0.6], ['Pervari', 0.5], ['Şirvan', 0.5], ['Tillo', 0.5],
    ]),
  },
  {
    plate: '57',
    name: 'Sinop',
    aConstant: 9000,
    lihkabK: 0.99,
    districts: d([
      ['Ayancık', 0.8], ['Boyabat', 0.8], ['Dikmen', 0.8], ['Durağan', 0.8], ['Erfelek', 0.8],
      ['Gerze', 0.8], ['Merkez', 0.8], ['Saraydüzü', 0.8], ['Türkeli', 0.8],
    ]),
  },
  {
    plate: '58',
    name: 'Sivas',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Akıncılar', 0.8], ['Altınyayla', 0.8], ['Divriği', 0.8], ['Doğanşar', 0.8], ['Gemerek', 0.8],
      ['Gölova', 0.8], ['Gürün', 0.8], ['Hafik', 0.8], ['İmranlı', 0.8], ['Kangal', 0.8],
      ['Koyulhisar', 0.8], ['Merkez', 1.1], ['Suşehri', 0.8], ['Şarkışla', 0.8], ['Ulaş', 0.8],
      ['Yıldızeli', 0.8], ['Zara', 0.8],
    ]),
  },
  {
    plate: '59',
    name: 'Tekirdağ',
    aConstant: 9000,
    lihkabK: 1.02,
    districts: d([
      ['Çerkezköy', 1.0], ['Çorlu', 1.1], ['Ergene', 1.1], ['Hayrabolu', 1.0], ['Kapaklı', 1.0],
      ['Malkara', 1.0], ['Marmaraereğlisi', 1.2], ['Muratlı', 1.0], ['Saray', 1.0], ['Süleymanpaşa', 1.2], ['Şarköy', 1.0],
    ]),
  },
  {
    plate: '60',
    name: 'Tokat',
    aConstant: 9000,
    lihkabK: 1.0,
    districts: d([
      ['Almus', 0.8], ['Artova', 0.8], ['Başçiftlik', 0.8], ['Erbaa', 1.0], ['Merkez', 1.0],
      ['Niksar', 1.0], ['Pazar', 0.8], ['Reşadiye', 0.8], ['Sulusaray', 0.8], ['Turhal', 1.0],
      ['Yeşilyurt', 0.8], ['Zile', 1.0],
    ]),
  },
  {
    plate: '61',
    name: 'Trabzon',
    aConstant: 9000,
    lihkabK: 1.05,
    districts: d([
      ['Akçaabat', 1.1], ['Araklı', 0.9], ['Arsin', 0.9], ['Beşikdüzü', 0.9], ['Çarşıbaşı', 0.9],
      ['Çaykara', 0.8], ['Dernekpazarı', 0.8], ['Düzköy', 0.8], ['Hayrat', 0.8], ['Köprübaşı', 0.8],
      ['Maçka', 0.8], ['Of', 0.9], ['Ortahisar', 1.2], ['Sürmene', 0.9], ['Şalpazarı', 0.8],
      ['Tonya', 0.8], ['Vakfıkebir', 0.9], ['Yomra', 1.0],
    ]),
  },
  {
    plate: '62',
    name: 'Tunceli',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Çemişgezek', 0.8], ['Hozat', 0.8], ['Mazgirt', 0.8], ['Merkez', 1.0],
      ['Nazımiye', 0.8], ['Ovacık', 0.8], ['Pertek', 0.8], ['Pülümür', 0.8],
    ]),
  },
  {
    plate: '63',
    name: 'Şanlıurfa',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Akçakale', 0.9], ['Birecik', 0.9], ['Bozova', 0.9], ['Ceylanpınar', 0.9], ['Eyyübiye', 1.1],
      ['Halfeti', 0.9], ['Haliliye', 1.1], ['Harran', 0.9], ['Hilvan', 0.9], ['Karaköprü', 1.1],
      ['Siverek', 0.9], ['Suruç', 0.9], ['Viranşehir', 0.9],
    ]),
  },
  {
    plate: '64',
    name: 'Uşak',
    aConstant: 12000,
    lihkabK: 0.99,
    districts: d([
      ['Banaz', 0.8], ['Eşme', 0.8], ['Karahallı', 0.8], ['Merkez', 1.0], ['Sivaslı', 0.8], ['Ulubey', 0.8],
    ]),
  },
  {
    plate: '65',
    name: 'Van',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([
      ['Bahçesaray', 1.1], ['Başkale', 1.1], ['Çaldıran', 1.1], ['Çatak', 1.1], ['Edremit', 1.2],
      ['Erciş', 1.1], ['Gevaş', 1.1], ['Gürpınar', 1.1], ['İpekyolu', 1.2], ['Muradiye', 1.1],
      ['Özalp', 1.1], ['Saray', 1.1], ['Tuşba', 1.2],
    ]),
  },
  {
    plate: '66',
    name: 'Yozgat',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Akdağmadeni', 0.7], ['Aydıncık', 0.7], ['Boğazlıyan', 0.7], ['Çandır', 0.7], ['Çayıralan', 0.7],
      ['Çekerek', 0.7], ['Kadışehri', 0.7], ['Merkez', 0.7], ['Saraykent', 0.7], ['Sarıkaya', 0.7],
      ['Sorgun', 0.7], ['Şefaatli', 0.7], ['Yenifakılı', 0.7], ['Yerköy', 0.7],
    ]),
  },
  {
    plate: '67',
    name: 'Zonguldak',
    aConstant: 9000,
    lihkabK: 1.01,
    districts: d([
      ['Alaplı', 0.9], ['Çaycuma', 1.0], ['Devrek', 0.7], ['Ereğli', 1.0],
      ['Gökçebey', 0.6], ['Kilimli', 1.0], ['Kozlu', 1.0], ['Merkez', 1.1],
    ]),
  },
  {
    plate: '68',
    name: 'Aksaray',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Ağaçören', 0.5], ['Eskil', 0.5], ['Gülağaç', 0.5], ['Güzelyurt', 0.5],
      ['Merkez', 0.9], ['Ortaköy', 0.5], ['Sarıyahşi', 0.5], ['Sultanhanı', 0.5],
    ]),
  },
  {
    plate: '69',
    name: 'Bayburt',
    aConstant: 9000,
    lihkabK: 0.98,
    districts: d([['Aydıntepe', 0.5], ['Demirözü', 0.5], ['Merkez', 0.6]]),
  },
  {
    plate: '70',
    name: 'Karaman',
    aConstant: 9000,
    lihkabK: 0.97,
    districts: d([
      ['Ayrancı', 0.7], ['Başyayla', 0.7], ['Ermenek', 0.7], ['Kazımkarabekir', 0.7], ['Merkez', 0.7], ['Sarıveliler', 0.7],
    ]),
  },
  {
    plate: '71',
    name: 'Kırıkkale',
    aConstant: 10000,
    lihkabK: 0.97,
    districts: d([
      ['Bahşılı', 1.0], ['Balışeyh', 0.7], ['Çelebi', 0.7], ['Delice', 0.7], ['Karakeçili', 0.7],
      ['Keskin', 0.7], ['Merkez', 1.0], ['Sulakyurt', 0.7], ['Yahşihan', 1.0],
    ]),
  },
  {
    plate: '72',
    name: 'Batman',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Beşiri', 0.8], ['Gercüş', 0.8], ['Hasankeyf', 0.8], ['Kozluk', 0.8], ['Merkez', 1.0], ['Sason', 0.8],
    ]),
  },
  {
    plate: '73',
    name: 'Şırnak',
    aConstant: 9000,
    lihkabK: 0.94,
    districts: d([
      ['Beytüşşebap', 0.8], ['Cizre', 0.8], ['Güçlükonak', 0.8], ['İdil', 0.8], ['Merkez', 1.0], ['Silopi', 0.8], ['Uludere', 0.8],
    ]),
  },
  {
    plate: '74',
    name: 'Bartın',
    aConstant: 9000,
    lihkabK: 1.01,
    districts: d([['Amasra', 0.7], ['Kurucaşile', 0.6], ['Merkez', 0.7], ['Ulus', 0.5]]),
  },
  {
    plate: '75',
    name: 'Ardahan',
    aConstant: 9000,
    lihkabK: 0.92,
    districts: d([['Çıldır', 0.7], ['Damal', 0.7], ['Göle', 0.8], ['Hanak', 0.7], ['Merkez', 0.8], ['Posof', 0.8]]),
  },
  {
    plate: '76',
    name: 'Iğdır',
    aConstant: 9000,
    lihkabK: 0.92,
    districts: d([['Aralık', 0.5], ['Karakoyunlu', 0.5], ['Merkez', 0.5], ['Tuzluca', 0.5]]),
  },
  {
    plate: '77',
    name: 'Yalova',
    aConstant: 12000,
    lihkabK: 1.03,
    districts: d([
      ['Altınova', 1.2], ['Armutlu', 1.2], ['Çınarcık', 1.2], ['Çiftlikköy', 1.2], ['Merkez', 1.2], ['Termal', 1.2],
    ]),
  },
  {
    plate: '78',
    name: 'Karabük',
    aConstant: 9000,
    lihkabK: 1.01,
    districts: d([
      ['Eflani', 0.8], ['Eskipazar', 0.8], ['Merkez', 1.0], ['Ovacık', 0.8], ['Safranbolu', 1.0], ['Yenice', 0.8],
    ]),
  },
  {
    plate: '79',
    name: 'Kilis',
    aConstant: 9000,
    lihkabK: 0.95,
    districts: d([['Elbeyli', 0.7], ['Merkez', 1.1], ['Musabeyli', 0.7], ['Polateli', 0.7]]),
  },
  {
    plate: '80',
    name: 'Osmaniye',
    aConstant: 9000,
    lihkabK: 0.93,
    districts: d([
      ['Bahçe', 0.7], ['Düziçi', 0.9], ['Hasanbeyli', 0.8], ['Kadirli', 0.9], ['Merkez', 1.1], ['Sumbas', 0.5], ['Toprakkale', 0.8],
    ]),
  },
  {
    plate: '81',
    name: 'Düzce',
    aConstant: 9000,
    lihkabK: 1.03,
    districts: d([
      ['Akçakoca', 1.0], ['Cumayeri', 1.0], ['Çilimli', 1.0], ['Gölyaka', 1.0],
      ['Gümüşova', 1.0], ['Kaynaşlı', 1.0], ['Merkez', 1.0], ['Yığılca', 1.0],
    ]),
  },
];

export const DEFAULT_PROVINCE_NAME = 'Bursa';
export const DEFAULT_DISTRICT_NAME = 'Mustafakemalpaşa';

export function getProvinceData(provinceName: string): ProvinceTariffData {
  return (
    TURKEY_TARIFF_PROVINCES.find((p) => p.name === provinceName) ||
    TURKEY_TARIFF_PROVINCES.find((p) => p.name === DEFAULT_PROVINCE_NAME) ||
    TURKEY_TARIFF_PROVINCES[0]
  );
}

export function getDistrictCoefficient(provinceName: string, districtName: string): number {
  const province = getProvinceData(provinceName);
  const found = province.districts.find((item) => item.name === districtName);
  return found ? found.k : province.districts[0]?.k ?? 1.0;
}
