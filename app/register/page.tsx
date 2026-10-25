'use client';

import React, { useState } from 'react';
import { Heart, User, Shield, Mail, Lock, ArrowRight, CheckCircle, AlertTriangle, Phone, Calendar, Users, Home, Briefcase, HeartHandshake, CheckSquare, Clock } from 'lucide-react';

const TURKEY_CITIES: { [key: string]: string[] } = {
  'Adana': ['Aladağ', 'Ceyhan', 'Çukurova', 'Feke', 'İmamoğlu', 'Karaisalı', 'Karataş', 'Kozan', 'Pozantı', 'Saimbeyli', 'Sarıçam', 'Seyhan', 'Tufanbeyli', 'Yumurtalık', 'Yüreğir'],
  'Adıyaman': ['Besni', 'Çelikhan', 'Gerger', 'Gölbaşı', 'Kâhta', 'Merkez', 'Samsat', 'Sincik', 'Tut'],
  'Afyonkarahisar': ['Başmakçı', 'Bayat', 'Bolvadin', 'Çay', 'Çobanlar', 'Dazkırı', 'Dinar', 'Emirdağ', 'Evciler', 'Hocalar', 'İhsaniye', 'İscehisar', 'Kızılören', 'Merkez', 'Sinanpaşa', 'Sultandağı', 'Şuhut'],
  'Ağrı': ['Diyadin', 'Doğubayazıt', 'Eleşkirt', 'Hamur', 'Merkez', 'Patnos', 'Taşlıçay', 'Tutak'],
  'Aksaray': ['Ağaçören', 'Eskil', 'Gülağaç', 'Güzelyurt', 'Merkez', 'Ortaköy', 'Sarıyahşi', 'Sultanhanı'],
  'Amasya': ['Göynücek', 'Gümüşhacıköy', 'Hamamözü', 'Merkez', 'Merzifon', 'Suluova', 'Taşova'],
  'Ankara': ['Akyurt', 'Altındağ', 'Ayaş', 'Bala', 'Beypazarı', 'Çamlıdere', 'Çankaya', 'Çubuk', 'Elmadağ', 'Etimesgut', 'Evren', 'Gölbaşı', 'Güdül', 'Haymana', 'Kahramankazan', 'Kalecik', 'Keçiören', 'Kızılcahamam', 'Mamak', 'Nallıhan', 'Polatlı', 'Pursaklar', 'Sincan', 'Şereflikoçhisar', 'Yenimahalle'],
  'Antalya': ['Akseki', 'Aksu', 'Alanya', 'Demre', 'Döşemealtı', 'Elmalı', 'Finike', 'Gazipaşa', 'Gündoğmuş', 'İbradı', 'Kaş', 'Kemer', 'Kepez', 'Konyaaltı', 'Korkuteli', 'Kumluca', 'Manavgat', 'Muratpaşa', 'Serik'],
  'Ardahan': ['Çıldır', 'Damal', 'Hanak', 'Merkez', 'Posof', 'Göle'],
  'Artvin': ['Ardanuç', 'Arhavi', 'Borçka', 'Hopa', 'Merkez', 'Murgul', 'Şavsat', 'Yusufeli', 'Kemalpaşa'],
  'Aydın': ['Bozdoğan', 'Buharkent', 'Çine', 'Didim', 'Efeler', 'Germencik', 'İncirliova', 'Karacasu', 'Karpuzlu', 'Koçarlı', 'Köşk', 'Kuşadası', 'Kuyucak', 'Nazilli', 'Söke', 'Sultanhisar', 'Yenipazar'],
  'Balıkesir': ['Altıeylül', 'Ayvalık', 'Balya', 'Bandırma', 'Bigadiç', 'Burhaniye', 'Dursunbey', 'Edremit', 'Erdek', 'Gömeç', 'Gönen', 'Havran', 'İvrindi', 'Karesi', 'Kepsut', 'Manyas', 'Marmara', 'Savaştepe', 'Sındırgı', 'Susurluk'],
  'Bartın': ['Amasra', 'Kurucaşile', 'Merkez', 'Ulus'],
  'Batman': ['Beşiri', 'Gercüş', 'Hasankeyf', 'Kozluk', 'Merkez', 'Sason'],
  'Bayburt': ['Aydıntepe', 'Demirözü', 'Merkez'],
  'Bilecik': ['Bozüyük', 'Gölpazarı', 'İnhisar', 'Merkez', 'Osmaneli', 'Pazaryeri', 'Söğüt', 'Yenipazar'],
  'Bingöl': ['Adaklı', 'Genç', 'Karlıova', 'Kiğı', 'Merkez', 'Solhan', 'Yedisu'],
  'Bitlis': ['Adilcevaz', 'Ahlat', 'Güroymak', 'Hizan', 'Merkez', 'Mutki', 'Tatvan'],
  'Bolu': ['Dörtdivan', 'Gerede', 'Göynük', 'Kıbrıscık', 'Mengen', 'Merkez', 'Mudurnu', 'Seben', 'Yeniçağa'],
  'Burdur': ['Ağlasun', 'Altınyayla', 'Bucak', 'Çavdır', 'Çeltikçi', 'Gölhisar', 'Karamanlı', 'Kemer', 'Merkez', 'Tefenni', 'Yeşilova'],
  'Bursa': ['Büyükorhan', 'Gemlik', 'İnegöl', 'İznik', 'Karacabey', 'Keles', 'Kestel', 'Mudanya', 'Mustafakemalpaşa', 'Nilüfer', 'Orhaneli', 'Orhangazi', 'Osmangazi', 'Yenişehir', 'Yıldırım'],
  'Çanakkale': ['Ayvacık', 'Bayramiç', 'Biga', 'Bozcaada', 'Çan', 'Eceabat', 'Ezine', 'Gelibolu', 'Gökçeada', 'Lapseki', 'Merkez', 'Yenice'],
  'Çankırı': ['Atkaracalar', 'Bayramören', 'Çerkeş', 'Eldivan', 'Ilgaz', 'Kızılırmak', 'Korgun', 'Kurşunlu', 'Merkez', 'Orta', 'Şabanözü', 'Yapraklı'],
  'Çorum': ['Alaca', 'Bayat', 'Boğazkale', 'Dodurga', 'İskilip', 'Kargı', 'Laçin', 'Mecitözü', 'Merkez', 'Oğuzlar', 'Ortaköy', 'Osmancık', 'Sungurlu', 'Uğurludağ'],
  'Denizli': ['Acıpayam', 'Babadağ', 'Baklan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Buldan', 'Çal', 'Çameli', 'Çardak', 'Çivril', 'Güney', 'Honaz', 'Kale', 'Merkezefendi', 'Pamukkale', 'Sarayköy', 'Serinhisar', 'Tavas'],
  'Diyarbakır': ['Bağlar', 'Bismil', 'Çermik', 'Çınar', 'Çüngüş', 'Dicle', 'Eğil', 'Ergani', 'Hani', 'Hazro', 'Kayapınar', 'Kocaköy', 'Kulp', 'Lice', 'Silvan', 'Sur', 'Yenişehir'],
  'Düzce': ['Akçakoca', 'Cumayeri', 'Çilimli', 'Gümüşova', 'Kaynaşlı', 'Merkez', 'Yığılca', 'Gölyaka'],
  'Edirne': ['Enez', 'Havsa', 'İpsala', 'Keşan', 'Lüleburgaz', 'Lalapaşa', 'Meriç', 'Merkez', 'Süloğlu', 'Uzunköprü'],
  'Elazığ': ['Ağın', 'Alacakaya', 'Arıcak', 'Baskil', 'Karakoçan', 'Keban', 'Kovancılar', 'Maden', 'Merkez', 'Palu', 'Sivrice'],
  'Erzincan': ['Çayırlı', 'İliç', 'Kemah', 'Kemaliye', 'Merkez', 'Otlukbeli', 'Refahiye', 'Tercan', 'Üzümlü'],
  'Erzurum': ['Aşkale', 'Aziziye', 'Çat', 'Hınıs', 'Horasan', 'İspir', 'Karaçoban', 'Karaköprü', 'Karayazı', 'Köprüköy', 'Narman', 'Oltu', 'Olur', 'Palandöken', 'Pasinler', 'Pazaryolu', 'Şenkaya', 'Tekman', 'Tortum', 'Uzundere', 'Yakutiye'],
  'Eskişehir': ['Alpu', 'Beylikova', 'Çifteler', 'Günyüzü', 'Han', 'İnönü', 'Mahmudiye', 'Mihalgazi', 'Mihalıççık', 'Odunpazarı', 'Sarıcakaya', 'Seyitgazi', 'Sivrihisar', 'Tepebaşı'],
  'Gaziantep': ['Araban', 'İslahiye', 'Karkamış', 'Nizip', 'Nurdağı', 'Oğuzeli', 'Şahinbey', 'Şehitkamil', 'Yavuzeli'],
  'Giresun': ['Alucra', 'Bulancak', 'Çamoluk', 'Çanakçı', 'Dereli', 'Doğankent', 'Espiye', 'Eynesil', 'Görele', 'Güce', 'Keşap', 'Merkez', 'Piraziz', 'Şebinkarahisar', 'Tirebolu', 'Yağlıdere'],
  'Gümüşhane': ['Kelkit', 'Köse', 'Kürtün', 'Merkez', 'Şiran', 'Torul'],
  'Hakkâri': ['Çukurca', 'Merkez', 'Şemdinli', 'Yüksekova', 'Derecik'],
  'Hatay': ['Altınözü', 'Antakya', 'Arsuz', 'Belen', 'Defne', 'Dörtyol', 'Erzin', 'Hassa', 'İskenderun', 'Kırıkhan', 'Kumlu', 'Payas', 'Reyhanlı', 'Samandağ', 'Yayladağı'],
  'Iğdır': ['Aralık', 'Karakoyunlu', 'Merkez', 'Tuzluca'],
  'Isparta': ['Aksu', 'Atabey', 'Eğirdir', 'Gelendost', 'Gönen', 'Keçiborlu', 'Merkez', 'Senirkent', 'Sütçüler', 'Şarkikaraağaç', 'Uluborlu', 'Yalvaç', 'Yenişarbademli'],
  'İstanbul': ['Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kâğıthane', 'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu'],
  'İzmir': ['Aliağa', 'Balçova', 'Bayındır', 'Bayraklı', 'Bergama', 'Beydağ', 'Bornova', 'Buca', 'Çeşme', 'Çiğli', 'Dikili', 'Foça', 'Gaziemir', 'Güzelbahçe', 'Karabağlar', 'Karaburun', 'Karşıyaka', 'Kemalpaşa', 'Kınık', 'Kiraz', 'Konak', 'Menderes', 'Menemen', 'Narlıdere', 'Ödemiş', 'Seferihisar', 'Selçuk', 'Tire', 'Torbalı', 'Urla'],
  'Kahramanmaraş': ['Afşin', 'Andırın', 'Çağlayancerit', 'Dulkadiroğlu', 'Ekinözü', 'Elbistan', 'Göksun', 'Nurhak', 'Onikişubat', 'Pazarcık', 'Türkoğlu'],
  'Karabük': ['Eflani', 'Eskipazar', 'Merkez', 'Ovacık', 'Safranbolu', 'Yenice'],
  'Karaman': ['Ayrancı', 'Başyayla', 'Ermenek', 'Kâzımkarabekir', 'Merkez', 'Sarıveliler'],
  'Kars': ['Akyaka', 'Arpaçay', 'Digor', 'Kağızman', 'Merkez', 'Sarıkamış', 'Selim', 'Susuz'],
  'Kastamonu': ['Abana', 'Ağlı', 'Araç', 'Azdavay', 'Bozkurt', 'Cide', 'Çatalzeytin', 'Daday', 'Devrekani', 'Doğanyurt', 'Hanönü', 'İhsangazi', 'İnebolu', 'Küre', 'Merkez', 'Pınarbaşı', 'Seydiler', 'Şenpazar', 'Taşköprü', 'Tosya'],
  'Kayseri': ['Akkışla', 'Bünyan', 'Develi', 'Fecirli', 'Hacılar', 'İncesu', 'Kocasinan', 'Melikgazi', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Talas', 'Tomarza', 'Yahyalı', 'Yeşilhisar'],
  'Kilis': ['Elbeyli', 'Merkez', 'Musabeyli', 'Polateli'],
  'Kırıkkale': ['Bahşılı', 'Balışeyh', 'Çelebi', 'Delice', 'Karakeçili', 'Keskin', 'Merkez', 'Sulakyurt', 'Yahşihan'],
  'Kırklareli': ['Babaeski', 'Demirköy', 'Kofçaz', 'Lüleburgaz', 'Merkez', 'Pehlivanköy', 'Pınarhisar', 'Vize'],
  'Kırşehir': ['Akçakent', 'Akpınar', 'Boztepe', 'Çiçekdağı', 'Kaman', 'Merkez', 'Mucur'],
  'Kocaeli': ['Başiskele', 'Çayırova', 'Darıca', 'Derince', 'Dilovası', 'Gebze', 'Gölcük', 'İzmit', 'Kandıra', 'Karamürsel', 'Kartepe', 'Körfez'],
  'Konya': ['Ahırlı', 'Akören', 'Akşehir', 'Altınekin', 'Beyşehir', 'Bozkır', 'Cihanbeyli', 'Çeltik', 'Çumra', 'Derbent', 'Derebucak', 'Doğanhisar', 'Emirgazi', 'Ereğli', 'Güneysınır', 'Hadim', 'Halkapınar', 'Hüyük', 'Ilgın', 'Kadınhanı', 'Karapınar', 'Karatay', 'Kulu', 'Meram', 'Sarayönü', 'Selçuklu', 'Seydişehir', 'Taşkent', 'Tuzlukçu', 'Yalıhüyük', 'Yunak'],
  'Kütahya': ['Altıntaş', 'Aslanapa', 'Çavdarhisar', 'Domaniç', 'Dumlupınar', 'Emet', 'Gediz', 'Hisarcık', 'Merkez', 'Pazarlar', 'Simav', 'Şaphane', 'Tavşanlı'],
  'Malatya': ['Akçadağ', 'Arapgir', 'Arguvan', 'Battalgazi', 'Darende', 'Doğanşehir', 'Doğanyol', 'Hekimhan', 'Kale', 'Kuluncak', 'Pütürge', 'Yazıhan', 'Yeşilyurt'],
  'Manisa': ['Ahmetli', 'Akhisar', 'Alaşehir', 'Demirci', 'Gölmarmara', 'Gördes', 'Kırkağaç', 'Köprübaşı', 'Kula', 'Salihli', 'Sarıgöl', 'Saruhanlı', 'Selendi', 'Soma', 'Şehzadeler', 'Turgutlu', 'Yunusemre'],
  'Mardin': ['Artuklu', 'Dargeçit', 'Derik', 'Kızıltepe', 'Mazıdağı', 'Midyat', 'Nusaybin', 'Ömerli', 'Savur', 'Viranşehir'],
  'Mersin': ['Akdeniz', 'Anamur', 'Aydıncık', 'Bozyazı', 'Çamlıyayla', 'Erdemli', 'Gülnar', 'Mezitli', 'Silifke', 'Tarsus', 'Toroslar', 'Yenişehir'],
  'Muğla': ['Bodrum', 'Dalaman', 'Datça', 'Fethiye', 'Kavaklıdere', 'Köyceğiz', 'Marmaris', 'Menteşe', 'Milas', 'Ortaca', 'Seydikemer', 'Ula', 'Yatağan'],
  'Muş': ['Bulanık', 'Hasköy', 'Korkut', 'Malazgirt', 'Merkez', 'Varto'],
  'Nevşehir': ['Acıgöl', 'Avanos', 'Derinkuyu', 'Gülşehir', 'Hacıbektaş', 'Kozaklı', 'Merkez', 'Ürgüp'],
  'Niğde': ['Altunhisar', 'Bor', 'Çamardı', 'Çiftlik', 'Merkez', 'Ulukışla'],
  'Ordu': ['Akkuş', 'Altınordu', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Fatsa', 'Gölköy', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabadüz', 'Kabataş', 'Korgan', 'Kumru', 'Mesudiye', 'Perşembe', 'Ulubey', 'Ünye'],
  'Osmaniye': ['Bahçe', 'Düziçi', 'Hasanbeyli', 'Kadirli', 'Merkez', 'Sumbas', 'Toprakkale'],
  'Rize': ['Ardeşen', 'Çamlıhemşin', 'Çayeli', 'Derepazarı', 'Fındıklı', 'Güneysu', 'Hemşin', 'İkizdere', 'İyidere', 'Kalkandere', 'Merkez', 'Pazar'],
  'Sakarya': ['Adapazarı', 'Akyazı', 'Arifiye', 'Erenler', 'Ferizli', 'Geyve', 'Hendek', 'Karapürçek', 'Karasu', 'Kaynarca', 'Kocaali', 'Pamukova', 'Sapanca', 'Serdivan', 'Söğütlü', 'Taraklı'],
  'Samsun': ['Alaçam', 'Asarcık', 'Atakum', 'Ayvacık', 'Bafra', 'Canik', 'Çarşamba', 'Havza', 'Kavak', 'Ladik', 'Ondokuzmayıs', 'Salıpazarı', 'Tekkeköy', 'Terme', 'Vezirköprü', 'Yakakent'],
  'Siirt': ['Baykan', 'Eruh', 'Kurtalan', 'Merkez', 'Pervari', 'Şirvan', 'Tillo'],
  'Sinop': ['Ayancık', 'Boyabat', 'Dikmen', 'Durağan', 'Erfelek', 'Gerze', 'Merkez', 'Saraydüzü', 'Türkeli'],
  'Sivas': ['Akıncılar', 'Altınyayla', 'Divriği', 'Doğanşar', 'Gemerek', 'Gölova', 'Gürün', 'Hafik', 'İmranlı', 'Kangal', 'Koyulhisar', 'Merkez', 'Suşehri', 'Şarkışla', 'Ulaş', 'Yıldızeli', 'Zara'],
  'Şanlıurfa': ['Akçakale', 'Birecik', 'Bozova', 'Ceylanpınar', 'Eyyübiye', 'Halfeti', 'Haliliye', 'Harran', 'Hilvan', 'Siverek', 'Suruç', 'Viranşehir'],
  'Şırnak': ['Beytüşşebap', 'Cizre', 'Güçlükonak', 'İdil', 'Merkez', 'Silopi', 'Uludere'],
  'Tekirdağ': ['Çerkezköy', 'Çorlu', 'Ergene', 'Haşirli', 'Kapaklı', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Süleymanpaşa', 'Şarköy'],
  'Tokat': ['Almus', 'Artova', 'Başçiftlik', 'Erbaa', 'Niksar', 'Pazar', 'Reşadiye', 'Sulusaray', 'Turhal', 'Yeşilyurt', 'Zile'],
  'Trabzon': ['Akçaabat', 'Araklı', 'Arsin', 'Beşikdüzü', 'Çarşıbaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat', 'Köprübaşı', 'Maçka', 'Of', 'Ortahisar', 'Sürmene', 'Şalpazarı', 'Tonya', 'Vakfıkebir', 'Yomra'],
  'Tunceli': ['Çemişgezek', 'Hozat', 'Mazgirt', 'Merkez', 'Nazımiye', 'Ovacık', 'Pertek', 'Pülümür'],
  'Uşak': ['Banaz', 'Eşme', 'Karahallı', 'Merkez', 'Sivaslı', 'Ulubey'],
  'Van': ['Bahçesaray', 'Başkale', 'Çaldıran', 'Çatak', 'Edremit', 'Erciş', 'Gevaş', 'Gürpınar', 'İpekyolu', 'Muradiye', 'Özalp', 'Saray', 'Tuşba'],
  'Yalova': ['Altınova', 'Armutlu', 'Çınarcık', 'Çiftlikköy', 'Merkez', 'Termal'],
  'Yozgat': ['Akdağmadeni', 'Aydıncık', 'Boğazlıyan', 'Çandır', 'Çayıralan', 'Çekerek', 'Kadışehri', 'Merkez', 'Saraykent', 'Sorgun', 'Şefaatli', 'Yenifakılı', 'Yerköy'],
  'Zonguldak': ['Alaplı', 'Çaycuma', 'Devrek', 'Gökçebey', 'Kilimli', 'Kozlu', 'Merkez']
};

export default function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState<'donor' | 'needy'>('needy');
  const [fullName, setFullName] = useState('');
  const [tcNo, setTcNo] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [selectedCity, setSelectedCity] = useState('İstanbul');
  const [selectedDistrict, setSelectedDistrict] = useState('Beylikdüzü');
  const [fullAddress, setFullAddress] = useState('');

  // İhtiyaç sahibi ek detaylar
  const [familyMembers, setFamilyMembers] = useState('3');
  const [childrenCount, setChildrenCount] = useState('1');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [housingType, setHousingType] = useState('Kiracı');
  const [workingPersonCount, setWorkingPersonCount] = useState('0');
  
  // Engelli / Özel Bakım ve Kurum Desteği Durumları
  const [hasSpecialCareNeeded, setHasSpecialCareNeeded] = useState('Hayır');
  const [disabilityDetails, setDisabilityDetails] = useState('');
  
  const [hasOtherSupport, setHasOtherSupport] = useState('Hayır');
  const [supportInstitutionDetails, setSupportInstitutionDetails] = useState('');

  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const city = e.target.value;
    setSelectedCity(city);
    if (TURKEY_CITIES[city] && TURKEY_CITIES[city].length > 0) {
      setSelectedDistrict(TURKEY_CITIES[city][0]);
    }
  };

  const handleFullNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const filtered = val.replace(/[^a-zA-ZçÇğĞıİöÖşŞüÜ\s]/g, '');
    if (val !== filtered) {
      setErrorMsg('Uyarı: Ad Soyad alanına sadece harf yazabilirsiniz!');
    } else {
      setErrorMsg(null);
    }
    setFullName(filtered);
  };

  const handleTcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const filtered = val.replace(/\D/g, '').slice(0, 11);
    if (val !== filtered) {
      setErrorMsg('Uyarı: T.C. Kimlik Numarası sadece rakamlardan oluşmalıdır!');
    } else {
      setErrorMsg(null);
    }
    setTcNo(filtered);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const filtered = val.replace(/\D/g, '').slice(0, 11);
    setPhone(filtered);
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const filtered = val.replace(/\D/g, '').slice(0, 3);
    setAge(filtered);
  };

  const handleNumericOnly = (setter: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const filtered = val.replace(/\D/g, '');
    setter(filtered);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (tcNo.length !== 11) {
      setErrorMsg('Hata: T.C. Kimlik Numarası eksiksiz 11 haneli olmalıdır.');
      return;
    }

    if (selectedRole === 'needy') {
      if (!declarationConfirmed) {
        setErrorMsg('Hata: Beyan edilen bilgilerin doğruluğunu onaylamalısınız.');
        return;
      }
      setIsSubmitted(true);
      setSuccessMsg('Raporunuz ve beyan formunuz başarıyla vakıf onayına gönderilmiştir! Vakıf incelemesinden sonra bilgilendirileceksiniz.');
    } else {
      setIsSubmitted(true);
      setSuccessMsg('Bağışçı kaydınız başarıyla oluşturuldu! Şimdi giriş yapabilirsiniz.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden grid md:grid-cols-12 min-h-[620px]">
        
        {/* Sol Taraf: Tanıtım Paneli (Orijinal Sarı/Siyah Renkler) */}
        <div className="hidden md:flex md:col-span-5 text-white p-10 flex-col justify-between relative overflow-hidden bg-gradient-to-br from-yellow-500 via-yellow-600 to-slate-900">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-black/20 rounded-full blur-3xl -ml-24 -mb-24 pointer-events-none"></div>

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/25 shadow-sm flex items-center justify-center text-amber-200 font-black">
              HV
            </div>
            <span className="font-extrabold text-lg tracking-wider">AZİZ MAHMUD HÜDAYİ</span>
          </div>

          <div className="relative z-10 my-auto">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3.5 backdrop-blur-md border bg-yellow-400/20 text-yellow-100 border-yellow-300/40">
              Resmi Vakıf Kayıt Portalı
            </span>
            <h2 className="text-3xl font-extrabold leading-tight mb-4 tracking-tight">
              Güvenli ve Denetimli Yardımlaşma
            </h2>
            <p className="text-white/85 text-xs sm:text-sm leading-relaxed mb-6 font-normal">
              İhtiyaç sahipleri için doldurulan beyan formları Vakıf İnceleme Kurulu tarafından titizlikle incelenir. Onaylanan haneler güvenle destek alabilir.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs text-white/95 font-medium">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-yellow-300" />
                <span>Vakıf Onaylı Hak Sahipliği</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/95 font-medium">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-yellow-300" />
                <span>Şeffaf ve Güvenli Değerlendirme</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-white/60 font-medium">
            © 2026 Aziz Mahmud Hüdayi Vakfı • Gönül Köprüsü
          </div>
        </div>

        {/* Sağ Taraf: Kayıt ve Form Alanı */}
        <div className="col-span-12 md:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between overflow-y-auto max-h-[90vh]">
          <div>
            
            {/* Üst Sekmeler */}
            <div className="flex gap-8 border-b border-slate-200 pb-3 mb-8 w-full">
              <a href="/login" className="text-base font-bold pb-1 text-slate-400 hover:text-slate-600 transition-all">
                Giriş Yap
              </a>
              <span className="text-base font-bold pb-1 text-slate-900 border-b-2 border-yellow-500">
                Kayıt Ol & Beyan Formu
              </span>
            </div>

            {/* Hata Kutusu */}
            {errorMsg && (
              <div className="mb-5 bg-rose-50 border border-rose-300 text-rose-800 p-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-sm">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span className="font-bold">{errorMsg}</span>
              </div>
            )}

            {/* Başarı Mesajı Kutusu */}
            {successMsg && (
              <div className="mb-6 bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl text-xs flex items-center gap-3 shadow-sm">
                <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                <span className="font-bold leading-relaxed">{successMsg}</span>
              </div>
            )}

            {/* Form Başlığı */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800 mb-1">Yeni Hesap Oluşturun</h3>
              <p className="text-slate-400 text-xs">Rolünüzü seçin ve resmi sosyal inceleme formunu eksiksiz doldurun.</p>
            </div>

            {/* Rol Seçimi */}
            <div className="mb-6">
              <span className="block text-xs font-semibold text-slate-500 mb-2.5">Platformdaki Rolünüzü Seçin</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('donor')}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedRole === 'donor' 
                      ? 'border-yellow-500 bg-yellow-50/80 text-yellow-900 font-bold shadow-sm' 
                      : 'border-slate-100 text-slate-600 bg-slate-50/50 hover:border-slate-200'
                  }`}
                >
                  <Heart className="w-4 h-4 mb-1.5" />
                  <span className="text-[11px]">Bağışçıyım</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('needy')}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedRole === 'needy' 
                      ? 'border-yellow-500 bg-yellow-50/80 text-yellow-900 font-bold shadow-sm' 
                      : 'border-slate-100 text-slate-600 bg-slate-50/50 hover:border-slate-200'
                  }`}
                >
                  <User className="w-4 h-4 mb-1.5" />
                  <span className="text-[11px]">İhtiyacım Var</span>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Adınız Soyadınız *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={handleFullNameChange}
                    placeholder="Örn: Fatma Demir"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">T.C. Kimlik No (11 Rakam) *</label>
                  <input
                    type="text"
                    maxLength={11}
                    required
                    value={tcNo}
                    onChange={handleTcChange}
                    placeholder="11 haneli T.C."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* İletişim & Yaş */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Telefon Numarası *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="05XX XXX XX XX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Yaşınız *</label>
                  <input
                    type="text"
                    required
                    value={age}
                    onChange={handleAgeChange}
                    placeholder="Örn: 42"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* 81 İl ve İlçeler */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Şehir (İl) *</label>
                  <select
                    value={selectedCity}
                    onChange={handleCityChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  >
                    {Object.keys(TURKEY_CITIES).map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">İlçe *</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  >
                    {TURKEY_CITIES[selectedCity]?.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Açık Adres (Mahalle, Sokak, Kapı No) *</label>
                <textarea
                  rows={2}
                  required
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="Örn: Fatih Mah. Gül Sok. No: 12 Daire: 4"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                />
              </div>

              {/* İhtiyaç Sahibi Detaylı Sosyal İnceleme Formu */}
              {selectedRole === 'needy' && (
                <div className="bg-yellow-50/80 border border-yellow-200 p-4 rounded-2xl space-y-3">
                  <span className="font-bold text-yellow-900 block flex items-center gap-1.5 text-xs">
                    <Users className="w-4 h-4" /> Sosyal İnceleme ve Hane Beyan Bilgileri
                  </span>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Aile Fert Sayısı</label>
                      <input 
                        type="text" 
                        required
                        value={familyMembers}
                        onChange={handleNumericOnly(setFamilyMembers)}
                        placeholder="Örn: 4"
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Çocuk Sayısı</label>
                      <input 
                        type="text" 
                        required
                        value={childrenCount}
                        onChange={handleNumericOnly(setChildrenCount)}
                        placeholder="Örn: 2"
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Aylık Gelir (TL)</label>
                      <input 
                        type="text" 
                        required
                        value={monthlyIncome}
                        onChange={handleNumericOnly(setMonthlyIncome)}
                        placeholder="Örn: 4500"
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Ev / Mülk Durumu</label>
                      <select 
                        value={housingType}
                        onChange={(e) => setHousingType(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs"
                      >
                        <option>Kiracı</option>
                        <option>Ev Sahibi</option>
                        <option>Lojman / Diğer</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-yellow-200/60">
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Çalışan Kişi Sayısı</label>
                      <input 
                        type="text" 
                        required
                        value={workingPersonCount}
                        onChange={handleNumericOnly(setWorkingPersonCount)}
                        placeholder="Örn: 1"
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Özel Bakım / Engelli Birey Var mı?</label>
                      <select 
                        value={hasSpecialCareNeeded}
                        onChange={(e) => setHasSpecialCareNeeded(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-semibold"
                      >
                        <option>Hayır</option>
                        <option>Evet (Engelli/Kronik)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Başka Kurum Desteği Alınıyor mu?</label>
                      <select 
                        value={hasOtherSupport}
                        onChange={(e) => setHasOtherSupport(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-semibold"
                      >
                        <option>Hayır</option>
                        <option>Evet</option>
                      </select>
                    </div>
                  </div>

                  {/* Dinamik Alan: Engellilik Durumu */}
                  {hasSpecialCareNeeded.includes('Evet') && (
                    <div className="pt-1">
                      <label className="block text-[11px] font-bold text-yellow-900 mb-1">Engellilik Durumu ve Rapor Detayı Belirtiniz *</label>
                      <input
                        type="text"
                        required
                        value={disabilityDetails}
                        onChange={(e) => setDisabilityDetails(e.target.value)}
                        placeholder="Örn: %80 Ortopedik Engel / Evde Bakım Raporu Var"
                        className="w-full bg-white border border-yellow-300 p-2 rounded-lg text-xs"
                      />
                    </div>
                  )}

                  {/* Dinamik Alan: Destek Alınan Kurum */}
                  {hasOtherSupport === 'Evet' && (
                    <div className="pt-1">
                      <label className="block text-[11px] font-bold text-yellow-900 mb-1">Destek Alınan Kurum / Kuruluşu Belirtiniz *</label>
                      <input
                        type="text"
                        required
                        value={supportInstitutionDetails}
                        onChange={(e) => setSupportInstitutionDetails(e.target.value)}
                        placeholder="Örn: Sosyal Yardımlaşma Vakfı / Belediye Gıda Yardımı"
                        className="w-full bg-white border border-yellow-300 p-2 rounded-lg text-xs"
                      />
                    </div>
                  )}

                  {/* Beyan Doğruluk Onayı */}
                  <div className="pt-2 border-t border-yellow-200/60 flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="declaration"
                      checked={declarationConfirmed}
                      onChange={(e) => setDeclarationConfirmed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 text-yellow-600 border-slate-300 rounded focus:ring-yellow-500 cursor-pointer"
                    />
                    <label htmlFor="declaration" className="text-[11px] text-yellow-950 font-medium cursor-pointer leading-tight">
                      Yukarıda beyan ettiğim tüm bilgilerin (gelir, aile fert sayısı, engellilik durumu ve destek kurumları) doğru ve gerçeğe uygun olduğunu onaylarım. *
                    </label>
                  </div>

                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">E-posta *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@mail.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Şifre *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 font-medium text-slate-800 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Dinamik Buton: Gönderildiyse "Onay Bekliyor", gönderilmediyse normal gönder düğmesi */}
              {isSubmitted ? (
                <div className="w-full bg-slate-200 text-slate-600 font-extrabold py-3.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-not-allowed mt-2">
                  <Clock className="w-4 h-4 text-yellow-600 animate-spin" />
                  <span>Onay Bekliyor...</span>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-slate-900 font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>{selectedRole === 'needy' ? 'Beyan Formunu Vakıf Onayına Gönder' : 'Kayıt Ol'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>

          {/* Alt Kısım */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-yellow-600" />
              KVKK Uyumlu Güvenli Altyapı ve Veri Koruma
            </span>
          </div>

        </div>
      </div>
    </main>
  );
}