'use client';

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  doc, getDoc, updateDoc, addDoc, deleteDoc, collection, query, where, onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { donorAuth as auth, donorDb as db } from '../lib/firebase-donor';
import {
  Heart, ShieldCheck, FileText, Package, MapPin, CheckCircle2, PlusCircle, User, Clock, X,
  Settings, LogOut, History, Check, Lock, Search, FileCheck, Bell, Moon, Sun, Download,
  Sparkles, Menu, Edit3, Trash2, Camera, ChevronDown, Image as ImageIcon, Eye, EyeOff, CreditCard,
  ArrowRight, Calendar, Truck,
} from 'lucide-react';


// ⬇️ Kendi TURKEY_CITIES bloğunu buraya yapıştır (bu kısa listeyi sil) ⬇️
const TURKEY_CITIES: { [key: string]: string[] } = {
  'Adana': ['Seyhan', 'Yüreğir', 'Çukurova', 'Sarıçam', 'Ceyhan'],
  'Ankara': ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Pursaklar', 'Gölbaşı'],
  'Antalya': ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Alanya', 'Manavgat'],
  'Bursa': ['Nilüfer', 'Osmangazi', 'Yıldırım', 'Mudanya', 'Gemlik', 'İnegöl'],
  'Diyarbakır': ['Bağlar', 'Kayapınar', 'Yenişehir', 'Sur'],
  'Gaziantep': ['Şahinbey', 'Şehitkamil', 'Nizip'],
  'İstanbul': ['Kadıköy', 'Üsküdar', 'Ümraniye', 'Sancaktepe', 'Sultanbeyli', 'Beylikdüzü', 'Esenyurt', 'Fatih', 'Bağcılar', 'Başakşehir', 'Pendik', 'Kartal', 'Maltepe', 'Ataşehir', 'Bakırköy', 'Küçükçekmece', 'Avcılar', 'Beşiktaş', 'Şişli', 'Zeytinburnu'],
  'İzmir': ['Konak', 'Karşıyaka', 'Bornova', 'Buca', 'Bayraklı', 'Çiğli', 'Karabağlar'],
  'Kayseri': ['Melikgazi', 'Kocasinan', 'Talas'],
  'Kocaeli': ['İzmit', 'Gebze', 'Darıca', 'Körfez', 'Derince'],
  'Konya': ['Selçuklu', 'Meram', 'Karatay'],
  'Mersin': ['Mezitli', 'Yenişehir', 'Toroslar', 'Akdeniz', 'Tarsus'],
  'Sakarya': ['Adapazarı', 'Serdivan', 'Erenler'],
  'Samsun': ['İlkadım', 'Atakum', 'Canik'],
  'Şanlıurfa': ['Eyyübiye', 'Haliliye', 'Karaköprü', 'Siverek'],
  'Trabzon': ['Ortahisar', 'Akçaabat'],
};

const NEEDS_COLLECTION = 'requests';

type ViewMode = 'explore' | 'create_listing' | 'my_item_listings' | 'history' | 'verification' | 'profile' | 'settings';

const CATEGORIES = ['Mobilya', 'Beyaz Eşya', 'Elektronik', 'Ev Tekstili / Halı'];
const CONDITIONS = [
  'Sıfır Gibi (Hiç Kullanılmamış)',
  'Az Kullanılmış (Çok İyi)',
  'Orta Durumda (İşlevsel & Temiz)',
  'Yoğun Kullanılmış / Bakım Gerektirir',
];
const DELIVERY_SLOTS = [
  '09:00 - 11:00 (Sabah)',
  '11:00 - 13:00 (Öğle Öncesi)',
  '13:00 - 15:00 (Öğleden Sonra)',
  '15:00 - 17:00 (İkindi / Kapanış Öncesi)',
];

const VAKIF_BRANCHES: {
  name: string;
  district: string;
  address: string;
  mapsUrl: string;
}[] = [
  {
    name: 'Üsküdar Ana Merkez (Küçükçamlıca)',
    district: 'Üsküdar',
    address: 'Küçükçamlıca Mah. Çilehane Yolu Cad. No: 12, 34696 Üsküdar / İstanbul',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Uskudar+Istanbul',
  },
  {
    name: 'Ümraniye Sosyal Yardım Birimi',
    district: 'Ümraniye',
    address: 'Atatürk Mah. Alemdağ Cad. No: 118, 34764 Ümraniye / İstanbul',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Umraniye+Istanbul',
  },
  {
    name: 'Fatih Temsilciliği & Lojistik Noktası',
    district: 'Fatih',
    address: 'Akşemsettin Mah. Fevzipaşa Cad. No: 45, 34080 Fatih / İstanbul',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Fatih+Istanbul',
  },
  {
    name: 'Kadıköy Temsilciliği',
    district: 'Kadıköy',
    address: 'Osmanağa Mah. Söğütlüçeşme Cad. No: 64, 34714 Kadıköy / İstanbul',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Kadikoy+Istanbul',
  },
  {
    name: 'Başakşehir Temsilciliği',
    district: 'Başakşehir',
    address: 'Başak Mah. Yunus Emre Cad. No: 22, 34480 Başakşehir / İstanbul',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Basaksehir+Istanbul',
  },
];

const VAKIF_DELIVERY_LOCATION = {
  title: 'Aziz Mahmûd Hüdâyi Vakfı - Üsküdar Teslimat Noktası',
  address: 'Küçükçamlıca Mah. Çilehane Yolu Cad. No: 12, 34696 Üsküdar / İstanbul',
  hours: 'Hafta İçi & Cumartesi: 09:00 - 17:00',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aziz+Mahmud+Hudayi+Vakfi+Uskudar+Istanbul',
};

const toAscii = (s: string) =>
  String(s ?? '')
    .replace(/ğ/g, 'g').replace(/Ğ/g, 'G').replace(/ü/g, 'u').replace(/Ü/g, 'U')
    .replace(/ş/g, 's').replace(/Ş/g, 'S').replace(/ı/g, 'i').replace(/İ/g, 'I')
    .replace(/ö/g, 'o').replace(/Ö/g, 'O').replace(/ç/g, 'c').replace(/Ç/g, 'C');

function PasswordInput({
  value, onChange, placeholder, className,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${className || ''} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        tabIndex={-1}
        aria-label={show ? 'Şifreyi gizle' : 'Şifreyi göster'}
        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

function Select({
  value, options, onChange, darkMode, big = false, maxH = 'max-h-48',
}: {
  value: string; options: string[]; onChange: (v: string) => void;
  darkMode: boolean; big?: boolean; maxH?: string;
}) {
  const [open, setOpen] = useState(false);
  const r = big ? 'rounded-2xl' : 'rounded-xl';
  return (
    <div className="relative">
      <div
        onClick={() => setOpen(!open)}
        className={`w-full border ${r} py-3 px-4 text-xs font-medium cursor-pointer flex items-center justify-between select-none ${darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-[#fdfbf7] border-[#dfd6c3] text-slate-900'}`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown className={`w-4 h-4 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)}></div>
          <div className={`absolute top-full left-0 right-0 mt-1 ${maxH} overflow-y-auto ${r} border shadow-xl z-30 p-1 space-y-0.5 ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-[#fcf9f2] border-[#dfd6c3] text-slate-800'}`}>
            {options.map((opt) => (
              <div
                key={opt}
                onClick={() => { onChange(opt); setOpen(false); }}
                className={`px-3 py-2.5 rounded-lg cursor-pointer flex items-center justify-between text-xs font-bold ${value === opt ? 'bg-[#123c2f]/10 text-[#123c2f]' : darkMode ? 'hover:bg-slate-800' : 'hover:bg-[#f1ebe0]'}`}
              >
                <span>{opt}</span>
                {value === opt && <Check className="w-3.5 h-3.5 text-[#123c2f]" />}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function DonorDashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('explore');
  const [activeFilter, setActiveFilter] = useState<'all' | 'fatura' | 'esya_talebi' | 'approved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [itemListingTab, setItemListingTab] = useState<'all' | 'approved' | 'pending' | 'fulfilled'>('all');
  const [historyTab, setHistoryTab] = useState<'all' | 'fatura' | 'esya'>('all');
  const [verificationTab, setVerificationTab] = useState<'all' | 'approved' | 'pending'>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [donationItems, setDonationItems] = useState<any[]>([]);
  const [needsError, setNeedsError] = useState<string | null>(null);

  const [activeItemToPay, setActiveItemToPay] = useState<any>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardNo, setCardNo] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [itemToRequestApproval, setItemToRequestApproval] = useState<any>(null);
  const [itemToFulfill, setItemToFulfill] = useState<any>(null);
  const [deliveryMethod] = useState<'donor_delivers'>('donor_delivers');
  const [plannedDeliveryDate, setPlannedDeliveryDate] = useState('');
  const [plannedDeliverySlot, setPlannedDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [editingItem, setEditingItem] = useState<any>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string, ms = 4000) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), ms);
  };

  const [myDonationHistory, setMyDonationHistory] = useState<any[]>([]);
  const [mySubmittedListings, setMySubmittedListings] = useState<any[]>([]);

  const [authReady, setAuthReady] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileProfession, setProfileProfession] = useState('');
  const [profileCity, setProfileCity] = useState('İstanbul');
  const [profileDistrict, setProfileDistrict] = useState('Kadıköy');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [notifA, setNotifA] = useState(true);
  const [notifB, setNotifB] = useState(true);
  const [notifC, setNotifC] = useState(true);

  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('Mobilya');
  const [itemCondition, setItemCondition] = useState('Az Kullanılmış (Çok İyi)');
  const [itemBranch, setItemBranch] = useState(VAKIF_BRANCHES[0].name);
  const [itemDeliveryDate, setItemDeliveryDate] = useState('');
  const [itemDeliverySlot, setItemDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [itemImage, setItemImage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // ---- Oturum ----
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { window.location.href = '/login'; return; }
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        const d: any = snap.exists() ? snap.data() : {};
        if (d.role !== 'donor') { window.location.href = '/login'; return; }
        setProfileName(d.fullName || d.name || d.displayName || user.email?.split('@')[0] || 'Kullanıcı');
        setProfileEmail(d.email || user.email || '');
        setProfilePhone(d.phone || '');
        setProfileProfession(d.profession || '');
        if (d.city) setProfileCity(d.city);
        if (d.district) setProfileDistrict(d.district);
        setProfileAddress(d.address || '');
      } catch (err) {
        console.error('Profil yüklenemedi:', err);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // ---- İhtiyaç talepleri (requests) ----
  useEffect(() => {
    if (!authReady) return;
    const unsub = onSnapshot(
      collection(db, NEEDS_COLLECTION),
      (snap) => {
        console.log('requests:', snap.size, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setNeedsError(null);
        const list = snap.docs
          .map((d) => {
            const x: any = d.data();
            const secs = x.createdAt?.seconds;
            const category = x.category || 'Fatura Ödemesi';
            const isInvoice = /fatura/i.test(category) || x.type === 'fatura';
            const loc = x.location || [x.district, x.city].filter(Boolean).join(', ');
            return {
              id: d.id,
              createdAt: x.createdAt,
              type: isInvoice ? 'fatura' : 'esya_talebi',
              category,
              title: x.title || x.requestTitle || x.description || category,
              description: x.description || x.title || x.requestTitle || '',
              location: loc,
              amount: Number(x.amount) || 0,
              urgencyLevel: x.urgencyLevel || 'normal',
              inspector: x.inspector || 'Vakıf Onaylı İnceleme',
              paymentStatus: x.paymentStatus || 'none',
              status: x.status || '',
              date: secs ? new Date(secs * 1000).toLocaleDateString('tr-TR') : 'Az önce',
            };
          })
          .filter((x: any) => x.status === 'approved' && !['paid', 'fulfilled', 'rejected'].includes(x.paymentStatus));
        list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setDonationItems(list);
      },
      (err) => {
        console.error('Talepler okunamadı:', err);
        setNeedsError(err.message || 'Talepler okunamadı');
      }
    );
    return () => unsub();
  }, [authReady]);

  // ---- Kullanıcının ilanları ve bağışları ----
  useEffect(() => {
    if (!authReady || !auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const u1 = onSnapshot(
      query(collection(db, 'itemListings'), where('userId', '==', uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
        list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setMySubmittedListings(list);
      },
      (err) => console.error('İlanlar okunamadı:', err)
    );
    const u2 = onSnapshot(
      query(collection(db, 'donations'), where('userId', '==', uid)),
      (snap) => {
        const list = snap.docs.map((d) => {
          const x: any = d.data();
          const secs = x.createdAt?.seconds;
          return { ...x, id: d.id, date: secs ? new Date(secs * 1000).toLocaleDateString('tr-TR') : 'Bugün' };
        });
        list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setMyDonationHistory(list);
      },
      (err) => console.error('Bağışlar okunamadı:', err)
    );
    return () => { u1(); u2(); };
  }, [authReady]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const initials =
    profileName.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

  const getBranchInfo = (branchName?: string) =>
    VAKIF_BRANCHES.find((b) => b.name === branchName) || VAKIF_BRANCHES[0];

  // ---- Yardımcılar ----
  const handleProfileCityChange = (city: string) => {
    setProfileCity(city);
    if (TURKEY_CITIES[city]?.length) setProfileDistrict(TURKEY_CITIES[city][0]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEditing = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Fotoğraf en fazla 5MB olabilir.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (isEditing && editingItem) setEditingItem({ ...editingItem, image: reader.result as string });
      else setItemImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const compressImage = (dataUrl: string, maxSize = 800, quality = 0.7): Promise<string> =>
    new Promise((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('canvas_failed')); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('image_load_failed'));
      img.src = dataUrl;
    });

  const uploadImageIfNeeded = async (img: string | null) => {
    if (!img || !img.startsWith('data:')) return img;
    return await compressImage(img);
  };

  // ---- Eşya ilanı (Birim + Teslim Günü ve Saati ile birlikte kaydedilir) ----
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim() || !itemDeliveryDate || !auth.currentUser || isSaving) return;
    setIsSaving(true);
    const branchObj = getBranchInfo(itemBranch);
    const formattedDate = new Date(itemDeliveryDate).toLocaleDateString('tr-TR');
    try {
      const imageUrl = await uploadImageIfNeeded(itemImage);
      await addDoc(collection(db, 'itemListings'), {
        userId: auth.currentUser.uid,
        title: itemTitle.trim(),
        category: itemCategory,
        city: 'İstanbul',
        district: branchObj.district,
        deliveryBranch: branchObj.name,
        deliveryBranchAddress: branchObj.address,
        plannedDeliveryDate: itemDeliveryDate,
        plannedDeliverySlot: itemDeliverySlot,
        condition: itemCondition,
        image: imageUrl || null,
        status: 'Vakıf İncelemesinde (Bekliyor)',
        createdAt: serverTimestamp(),
      });
      showToast(`"${itemTitle}" ilanınız (${branchObj.name} • ${formattedDate} ${itemDeliverySlot}) vakıf onayına gönderildi.`);
      setItemTitle('');
      setItemDeliveryDate('');
      setItemDeliverySlot(DELIVERY_SLOTS[0]);
      setItemImage(null);
      setViewMode('my_item_listings');
    } catch (err: any) {
      console.error(err);
      showToast('İlan kaydedilemedi: ' + (err?.message || ''));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteListing = async (id: string | number) => {
    try {
      await deleteDoc(doc(db, 'itemListings', String(id)));
      showToast('Eşya bağış ilanınız silindi.');
    } catch (err) {
      console.error(err);
      showToast('İlan silinemedi.');
    }
  };

  const handleSaveEditedListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const branchObj = getBranchInfo(editingItem.deliveryBranch);
    try {
      const imageUrl = await uploadImageIfNeeded(editingItem.image || null);
      await updateDoc(doc(db, 'itemListings', String(editingItem.id)), {
        title: editingItem.title,
        category: editingItem.category,
        condition: editingItem.condition,
        district: branchObj.district,
        deliveryBranch: branchObj.name,
        deliveryBranchAddress: branchObj.address,
        plannedDeliveryDate: editingItem.plannedDeliveryDate || '',
        plannedDeliverySlot: editingItem.plannedDeliverySlot || DELIVERY_SLOTS[0],
        image: imageUrl || null,
      });
      setEditingItem(null);
      showToast('Eşya ilanı güncellendi.');
    } catch (err: any) {
      console.error(err);
      showToast('Güncelleme yapılamadı: ' + (err?.message || ''));
    }
  };

  // ---- Onay isteği ----
  const handleConfirmRequestApproval = async () => {
    if (!itemToRequestApproval) return;
    const item = itemToRequestApproval;
    try {
      await updateDoc(doc(db, NEEDS_COLLECTION, String(item.id)), {
        paymentStatus: 'requested',
        requestedBy: auth.currentUser?.uid || '',
        requestedAt: serverTimestamp(),
      });
      setItemToRequestApproval(null);
      showToast(`"${item.title}" için vakıftan onay isteği gönderildi.`);
    } catch (err: any) {
      console.error(err);
      showToast('Onay isteği gönderilemedi: ' + (err?.message || ''));
    }
  };

  // ---- Eşya talebini sahiplenme ----
  const handleCompleteFulfill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemToFulfill) return;
    const item = itemToFulfill;
    const uid = auth.currentUser?.uid || '';
    const formattedDate = plannedDeliveryDate
      ? new Date(plannedDeliveryDate).toLocaleDateString('tr-TR')
      : '';
    try {
      await updateDoc(doc(db, NEEDS_COLLECTION, String(item.id)), {
        paymentStatus: 'fulfilled',
        fulfilledBy: uid,
        fulfilledAt: serverTimestamp(),
        deliveryMethod,
      });
      await addDoc(collection(db, 'donations'), {
        userId: uid,
        type: 'esya',
        title: item.title,
        amount: 0,
        location: item.location || 'Üsküdar Vakıf Merkezi',
        deliverySchedule: formattedDate ? `${formattedDate} • ${plannedDeliverySlot}` : plannedDeliverySlot,
        receiptNo: `ESY-${Date.now()}`,
        createdAt: serverTimestamp(),
      });
      const summaryDate = formattedDate ? ` (${formattedDate} • ${plannedDeliverySlot})` : '';
      setItemToFulfill(null);
      setPlannedDeliveryDate('');
      setPlannedDeliverySlot(DELIVERY_SLOTS[0]);
      setDeliveryNote('');
      showToast(`"${item.title}" için teslimat planınız${summaryDate} kaydedildi. Desteğiniz için teşekkür ederiz.`, 5000);
    } catch (err: any) {
      console.error(err);
      showToast('Kayıt yapılamadı: ' + (err?.message || ''));
    }
  };

  // ---- Ödeme ----
  const handleConfirmYes = () => {
    setShowConfirmModal(false);
    setShowCardModal(true);
  };

  const closeCardModal = () => {
    setShowCardModal(false);
    setActiveItemToPay(null);
    setCardNo(''); setCardName(''); setCardExp(''); setCardCvc('');
  };

  const handleCompleteCardPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItemToPay || !auth.currentUser || isPaying) return;

    if (cardNo.replace(/\s/g, '').length !== 16) { showToast('Kart numarası 16 haneli olmalı.'); return; }
    if (!cardName.trim()) { showToast('Kart üzerindeki ismi girin.'); return; }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExp)) { showToast('Son kullanma tarihi AA/YY biçiminde olmalı.'); return; }
    if (!/^\d{3}$/.test(cardCvc)) { showToast('CVC 3 haneli olmalı.'); return; }

    setIsPaying(true);
    const item = activeItemToPay;
    const uid = auth.currentUser.uid;
    try {
      await updateDoc(doc(db, NEEDS_COLLECTION, String(item.id)), {
        paymentStatus: 'fulfilled',
        fulfilledBy: uid,
        fulfilledAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'donations'), {
        userId: uid,
        type: 'fatura',
        title: item.title,
        amount: item.amount,
        location: item.location,
        receiptNo: `MAK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: serverTimestamp(),
      });
      closeCardModal();
      showToast(`Ödeme tamamlandı! "${item.title}" için makbuzunuz Bağış Geçmişim'de.`, 5000);
    } catch (err: any) {
      console.error(err);
      showToast('Ödeme kaydedilemedi: ' + (err?.message || ''), 5000);
    } finally {
      setIsPaying(false);
    }
  };

  // ---- Makbuz ----
  const handleDownloadReceipt = async (receiptNo: string, title: string, amount: number, location: string, date: string) => {
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      pdf.setFontSize(16);
      pdf.text('GONUL KOPRUSU VAKFI - BAGIS MAKBUZU', 20, 25);
      pdf.setFontSize(11);
      [
        `Belge No: ${receiptNo}`,
        `Bagisci: ${toAscii(profileName)}`,
        `Konu: ${toAscii(title)}`,
        `Tutar: ${amount} TL`,
        `Lokasyon: ${toAscii(location || '-')}`,
        `Tarih: ${toAscii(date)}`,
      ].forEach((l, i) => pdf.text(l, 20, 45 + i * 10));
      pdf.setFontSize(9);
      pdf.text('Bu belge bilgilendirme amaclidir. Resmi makbuz icin vakif ile iletisime geciniz.', 20, 115);
      pdf.save(`Gonul-Koprusu-Makbuz-${receiptNo}.pdf`);
      showToast(`"${receiptNo}" numaralı makbuz indirildi.`);
    } catch (err) {
      console.error(err);
      showToast('Makbuz oluşturulamadı.');
    }
  };

  // ---- Profil / şifre ----
  const handleSaveProfile = async () => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        fullName: profileName, phone: profilePhone, profession: profileProfession,
        city: profileCity, district: profileDistrict, address: profileAddress,
      });
      showToast('Profil ve adres bilgileriniz güncellendi!');
    } catch (err: any) {
      console.error(err);
      showToast('Profil kaydedilemedi: ' + (err?.message || ''));
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) { showToast('Lütfen şifre alanlarını doldurun.'); return; }
    if (newPassword.length < 6) { showToast('Yeni şifre en az 6 karakter olmalı.'); return; }
    try {
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import('firebase/auth');
      const user = auth.currentUser;
      if (!user || !user.email) throw new Error('no_user');
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
      await updatePassword(user, newPassword);
      showToast('Şifreniz güncellendi!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      console.error(err);
      showToast(err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential' ? 'Mevcut şifre hatalı.' : 'Şifre güncellenemedi.');
    }
  };

  const handleNavigation = (mode: ViewMode) => { setViewMode(mode); setIsSidebarOpen(false); };

  // ---- Türetilmiş ----
  const filteredItems = donationItems.filter((item) => {
    if (activeFilter === 'fatura' && item.type !== 'fatura') return false;
    if (activeFilter === 'esya_talebi' && item.type !== 'esya_talebi') return false;
    if (activeFilter === 'approved' && item.paymentStatus !== 'approved') return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const hit = (item.title || '').toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q) || (item.location || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const paidInvoices = myDonationHistory.filter((r) => r.type === 'fatura');
  const fulfilledItemDonations = myDonationHistory.filter((r) => r.type === 'esya');
  const paidInvoiceTotal = paidInvoices.reduce((s: number, r: any) => s + (r.amount || 0), 0);
  const isApprovedStatus = (s: string) => (s || '').includes('Onaylandı');
  const isPendingStatus = (s: string) => (s || '').includes('Bekliyor');
  const approvedCount = mySubmittedListings.filter((i) => isApprovedStatus(i.status)).length;
  const pendingCount = mySubmittedListings.filter((i) => isPendingStatus(i.status)).length;
  const helpedFamilies = myDonationHistory.length + approvedCount;
  const openNeedTotal = donationItems.reduce((s: number, i: any) => s + (i.amount || 0), 0);
  const totalDonatedAmount = myDonationHistory.reduce((s: number, r: any) => s + (r.amount || 0), 0);

  const bySubmissionTab = (tab: 'all' | 'approved' | 'pending') =>
    mySubmittedListings.filter((i) => tab === 'approved' ? isApprovedStatus(i.status) : tab === 'pending' ? isPendingStatus(i.status) : true);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f2e9] text-[#123c2f] text-sm font-bold">
        Yükleniyor...
      </div>
    );
  }

  // ---- Ortak sınıflar (Zümrüt Yeşili, Krem/Fildişi & Altın Tasarım Sistemi) ----
  const card = `rounded-[1.75rem] border shadow-[0_10px_30px_-10px_rgba(18,60,47,0.08)] ${
    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#fcf9f2] border-[#d9a40b]/30'
  }`;
  const inputCls = `w-full border rounded-2xl py-3 px-4 text-xs font-medium transition-all focus:outline-none focus:border-[#123c2f] focus:ring-4 focus:ring-[#123c2f]/10 ${
    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white/95 border-[#dfd6c3] text-slate-900 placeholder:text-slate-400'
  }`;
  const modalCls = `max-w-md w-full p-6 sm:p-8 rounded-[2rem] border shadow-2xl space-y-5 ${
    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-[#fcf9f2] border-[#d9a40b]/40 text-slate-900'
  }`;
  const tabBtn = (active: boolean) =>
    `flex-1 py-2.5 px-3 rounded-full text-xs font-bold transition-all cursor-pointer ${
      active
        ? 'bg-gradient-to-r from-[#144335] to-[#0b2920] text-white shadow-sm'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
    }`;
  const primaryBtn =
    'bg-gradient-to-r from-[#144335] via-[#0f3529] to-[#0a241c] hover:from-[#195241] hover:to-[#0e3025] text-white font-bold rounded-full shadow-[0_8px_20px_-6px_rgba(15,53,41,0.45)] transition-all cursor-pointer';
  const ghostBtn = `py-3 rounded-full font-bold text-xs border transition-colors cursor-pointer ${
    darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-[#efe9da] border-[#d8ceb8] hover:bg-[#e5decb] text-slate-800'
  }`;
  const tabsWrap = `p-1.5 rounded-full border flex items-center gap-1.5 ${
    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#efe9da] border-[#d9a40b]/30'
  }`;
  const badge = 'text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full border';
  const okBadge = 'bg-emerald-50 text-emerald-900 border-emerald-200';
  const warnBadge = 'bg-amber-50 text-amber-900 border-amber-300/70';

  const navItems: { mode: ViewMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'profile', label: 'Profilim', icon: <User className="w-4 h-4 text-[#123c2f]" /> },
    { mode: 'explore', label: 'İhtiyaç İlanları', icon: <FileText className="w-4 h-4 text-[#123c2f]" /> },
    { mode: 'my_item_listings', label: 'Eşya Bağışlarım', icon: <Package className="w-4 h-4 text-[#123c2f]" /> },
    { mode: 'history', label: 'Bağış Geçmişim', icon: <History className="w-4 h-4 text-[#123c2f]" /> },
    { mode: 'verification', label: 'Vakıf Onay Süreci', icon: <ShieldCheck className="w-4 h-4 text-[#123c2f]" /> },
    { mode: 'settings', label: 'Ayarlar', icon: <Settings className="w-4 h-4 text-[#123c2f]" /> },
  ];

  const StatusPill = ({ s }: { s: string }) => (
    <span className={`${badge} ${isApprovedStatus(s) ? okBadge : warnBadge}`}>{s}</span>
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const selectedCreateBranch = getBranchInfo(itemBranch);

  return (
    <div className={`min-h-screen relative font-sans transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f6f2e9] text-slate-800'}`}>
      {toastMessage && (
        <div className="fixed top-5 right-5 z-[9999] bg-gradient-to-r from-[#144335] to-[#0b2920] text-white px-6 py-4 rounded-2xl shadow-2xl border border-[#f6d365]/40 flex items-center gap-3 max-w-sm">
          <CheckCircle2 className="w-5 h-5 text-[#f6d365] shrink-0" />
          <span className="text-xs font-bold leading-relaxed">{toastMessage}</span>
        </div>
      )}

      {/* Düzenleme modalı */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${modalCls} max-h-[92vh] overflow-y-auto`}>
            <div className="flex items-center justify-between pb-3 border-b border-[#d8ceb8] dark:border-slate-800">
              <div className="flex items-center gap-2"><Edit3 className="w-5 h-5 text-[#123c2f]" /><h3 className="font-serif text-lg font-bold">Eşya İlanını Düzenle</h3></div>
              <button onClick={() => setEditingItem(null)} className="p-1 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEditedListing} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1 opacity-80">Eşya Başlığı</label>
                <input type="text" required value={editingItem.title} onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block font-bold mb-1 opacity-80">Kategori</label>
                  <Select value={editingItem.category} options={CATEGORIES} onChange={(v) => setEditingItem({ ...editingItem, category: v })} darkMode={darkMode} /></div>
                <div><label className="block font-bold mb-1 opacity-80">Kondisyon</label>
                  <Select value={editingItem.condition} options={CONDITIONS} onChange={(v) => setEditingItem({ ...editingItem, condition: v })} darkMode={darkMode} /></div>
              </div>
              <div>
                <label className="block font-bold mb-1 opacity-80">Hüdayi Vakfı Teslim Birimi</label>
                <Select
                  value={editingItem.deliveryBranch || VAKIF_BRANCHES[0].name}
                  options={VAKIF_BRANCHES.map((b) => b.name)}
                  onChange={(v) => setEditingItem({ ...editingItem, deliveryBranch: v })}
                  darkMode={darkMode}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 opacity-80">Teslim Tarihi</label>
                  <input
                    type="date"
                    min={todayStr}
                    value={editingItem.plannedDeliveryDate || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, plannedDeliveryDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 opacity-80">Saat Aralığı</label>
                  <Select
                    value={editingItem.plannedDeliverySlot || DELIVERY_SLOTS[0]}
                    options={DELIVERY_SLOTS}
                    onChange={(v) => setEditingItem({ ...editingItem, plannedDeliverySlot: v })}
                    darkMode={darkMode}
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 opacity-80">Fotoğrafı Güncelle</label>
                <div className={`border-2 border-dashed rounded-2xl p-3 text-center ${darkMode ? 'border-slate-800 bg-slate-950' : 'border-[#d8ceb8] bg-white/70'}`}>
                  {editingItem.image ? (
                    <div className="space-y-2">
                      <img src={editingItem.image} alt="Önizleme" className="w-full h-28 object-cover rounded-xl" />
                      <label className="text-[#123c2f] font-bold hover:underline cursor-pointer text-[11px] block"><span>Fotoğrafı Değiştir</span>
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, true)} className="hidden" /></label>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center py-2"><ImageIcon className="w-5 h-5 text-[#123c2f] mb-1" /><span className="font-bold">Fotoğraf Ekle</span>
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, true)} className="hidden" /></label>
                  )}
                </div>
              </div>
              <button type="submit" className={`${primaryBtn} w-full font-extrabold py-3.5 text-xs`}>Değişiklikleri Kaydet</button>
            </form>
          </div>
        </div>
      )}

      {/* Sahiplenme modalı */}
      {itemToFulfill && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${modalCls} max-h-[92vh] overflow-y-auto`}>
            <div className="flex items-center justify-between pb-3 border-b border-[#d8ceb8] dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#123c2f]" />
                <h3 className="font-serif text-lg font-bold">Eşya Desteği &amp; Teslimat Planı</h3>
              </div>
              <button onClick={() => setItemToFulfill(null)} className="p-1 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="text-xs bg-[#123c2f]/10 p-3.5 rounded-2xl border border-[#d9a40b]/35 space-y-1">
              <span className="font-bold text-[#123c2f] block text-sm">{itemToFulfill.title}</span>
              {itemToFulfill.description && itemToFulfill.description !== itemToFulfill.title && (
                <p className="opacity-80">{itemToFulfill.description}</p>
              )}
              {itemToFulfill.location && (
                <span className="text-[11px] font-bold text-[#9a6f07] flex items-center gap-1 pt-1">
                  <MapPin className="w-3.5 h-3.5" /> İhtiyaç Sahibi Bölgesi: {itemToFulfill.location}
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-2xl border border-[#d9a40b]/50 bg-gradient-to-br from-[#144335]/10 to-[#d9a40b]/10 text-xs space-y-2">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#123c2f] text-[#f6d365] flex items-center justify-center shrink-0 mt-0.5 border border-[#d9a40b]/50">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9a6f07] block">
                    Vakıf Teslimat Konumu
                  </span>
                  <span className="font-extrabold text-[#123c2f] dark:text-white block leading-snug">
                    {VAKIF_DELIVERY_LOCATION.title}
                  </span>
                  <span className="text-[11px] opacity-85 leading-relaxed block">
                    {VAKIF_DELIVERY_LOCATION.address}
                  </span>
                  <span className="text-[10px] font-bold text-[#123c2f] dark:text-emerald-300 flex items-center gap-1 pt-0.5">
                    <Clock className="w-3 h-3 text-[#b8860b]" /> Teslim Kabul Saatleri: 09:00 - 17:00
                  </span>
                </div>
              </div>
              <div className="pt-1 flex justify-end">
                <a
                  href={VAKIF_DELIVERY_LOCATION.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#123c2f] hover:underline bg-white/80 dark:bg-slate-900 px-3 py-1.5 rounded-full border border-[#d9a40b]/40"
                >
                  <MapPin className="w-3 h-3 text-[#b8860b]" />
                  <span>Haritada Konumu Gör (Üsküdar)</span>
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl border border-[#123c2f]/20 bg-[#123c2f]/5 text-[11px]">
              <Truck className="w-4 h-4 text-[#123c2f] shrink-0 mt-0.5" />
              <span className="opacity-80 leading-relaxed">
                Eşyayı kendi imkânlarınızla yukarıdaki <strong>Üsküdar Vakıf Teslimat Noktasına</strong> 09:00 - 17:00 saatleri arasında ulaştırabilirsiniz.
              </span>
            </div>

            <form onSubmit={handleCompleteFulfill} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1.5 opacity-80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#123c2f]" /> Teslim Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={plannedDeliveryDate}
                    onChange={(e) => setPlannedDeliveryDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1.5 opacity-80 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#123c2f]" /> Saat Aralığı (09:00 - 17:00)
                  </label>
                  <Select
                    value={plannedDeliverySlot}
                    options={DELIVERY_SLOTS}
                    onChange={setPlannedDeliverySlot}
                    darkMode={darkMode}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5 opacity-80">Teslimat Notu (İsteğe Bağlı)</label>
                <input
                  type="text"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder="Örn: Öğleden sonra 14:00 gibi Üsküdar merkeze getireceğim..."
                  className={inputCls}
                />
              </div>

              <button type="submit" className={`${primaryBtn} w-full font-extrabold py-3.5 text-xs`}>
                Teslimatı Planla &amp; Desteği Onayla
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Onay isteği modalı */}
      {itemToRequestApproval && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={modalCls}>
            <div className="w-12 h-12 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl flex items-center justify-center border border-[#d9a40b]/40 mx-auto"><Clock className="w-6 h-6" /></div>
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl font-bold">Vakıftan Onay İstiyor musunuz?</h3>
              <p className="text-xs opacity-75"><span className="font-bold text-[#123c2f]">{itemToRequestApproval.title}</span> için ödeme yapabilmek adına vakıf onay masasına inceleme talebi göndermek istiyor musunuz?</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => setItemToRequestApproval(null)} className={ghostBtn}>Vazgeç</button>
              <button type="button" onClick={handleConfirmRequestApproval} className={`${primaryBtn} py-3 text-xs`}>Evet, Onay İste</button>
            </div>
          </div>
        </div>
      )}

      {/* Ödeme onay modalı */}
      {showConfirmModal && activeItemToPay && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={modalCls}>
            <div className="w-12 h-12 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl flex items-center justify-center border border-[#d9a40b]/40 mx-auto"><ShieldCheck className="w-6 h-6" /></div>
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl font-bold">Ödeme Onayı</h3>
              <p className="text-xs opacity-75"><span className="font-bold text-[#123c2f]">{activeItemToPay.title}</span> için <span className="font-extrabold">{activeItemToPay.amount} TL</span> tutarındaki ödemeyi gerçekleştirmek istediğinize emin misiniz?</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => { setShowConfirmModal(false); setActiveItemToPay(null); }} className={ghostBtn}>Hayır, Vazgeç</button>
              <button type="button" onClick={handleConfirmYes} className={`${primaryBtn} py-3 text-xs`}>Evet, Eminim</button>
            </div>
          </div>
        </div>
      )}

      {/* Kart ödeme modalı */}
      {showCardModal && activeItemToPay && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={modalCls}>
            <div className="flex items-center justify-between pb-3 border-b border-[#d8ceb8] dark:border-slate-800">
              <div className="flex items-center gap-2"><CreditCard className="w-5 h-5 text-[#123c2f]" /><h3 className="font-serif text-lg font-bold">Güvenli Kart Ödeme Ekranı</h3></div>
              <button type="button" onClick={closeCardModal} className="p-1 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="text-xs bg-[#123c2f]/10 p-3 rounded-2xl border border-[#d9a40b]/35 flex items-center justify-between">
              <span>Ödenecek Tutar:</span>
              <span className="font-extrabold text-[#123c2f] text-sm">{activeItemToPay.amount} TL</span>
            </div>

            <div className="text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 rounded-2xl px-3 py-2">
              TEST MODU: Gerçek kart bilgisi girmeyin. Hiçbir ödeme alınmaz.
            </div>

            <form onSubmit={handleCompleteCardPayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1 opacity-80">Kart Üzerindeki Ad Soyad</label>
                <input type="text" placeholder="Ad Soyad" value={cardName} onChange={(e) => setCardName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block font-bold mb-1 opacity-80">Kart Numarası</label>
                <input type="text" inputMode="numeric" maxLength={19} placeholder="0000 0000 0000 0000" value={cardNo}
                  onChange={(e) => setCardNo(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())}
                  className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 opacity-80">Son Kullanma (AA/YY)</label>
                  <input type="text" inputMode="numeric" maxLength={5} placeholder="10/28" value={cardExp}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setCardExp(v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v);
                    }} className={inputCls} />
                </div>
                <div>
                  <label className="block font-bold mb-1 opacity-80">CVC</label>
                  <input type="password" inputMode="numeric" maxLength={3} placeholder="•••" value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))} className={inputCls} />
                </div>
              </div>
              <button type="submit" disabled={isPaying} className={`${primaryBtn} w-full font-extrabold py-3.5 text-xs disabled:opacity-60`}>
                {isPaying ? 'İşleniyor...' : 'Ödemeyi Tamamla & Makbuz Al'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Yan panel */}
      <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)} />
      <aside className={`fixed top-0 left-0 bottom-0 w-72 z-50 shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${darkMode ? 'bg-slate-900 border-r border-slate-800 text-slate-100' : 'bg-[#fcf9f2] border-r border-[#d9a40b]/35 text-slate-800'}`}>
        <div>
          <div className={`flex items-center justify-between mb-8 pb-4 border-b ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}>
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] rounded-xl shadow-sm border border-[#d9a40b]/40">
                <Heart className="w-5 h-5 fill-[#f6d365]" />
              </div>
              <div>
                <span className="font-serif font-extrabold text-xs tracking-wider text-[#123c2f] dark:text-white block">GÖNÜL KÖPRÜSÜ</span>
                <span className="text-[9px] font-bold text-[#b8860b] tracking-widest uppercase block">Hüdayi Vakfı</span>
              </div>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1.5 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
          </div>
          <nav className="space-y-1.5 text-xs font-bold">
            {navItems.map((n) => (
              <button
                key={n.mode}
                onClick={() => handleNavigation(n.mode)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-all ${
                  viewMode === n.mode
                    ? 'bg-gradient-to-r from-[#144335]/15 to-[#d9a40b]/10 text-[#123c2f] dark:text-white border border-[#d9a40b]/40 font-extrabold shadow-2xs'
                    : 'hover:bg-[#efe9da]/70 dark:hover:bg-slate-800'
                }`}
              >
                {n.icon}<span>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className={`pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}>
          <button onClick={async () => { await signOut(auth); window.location.href = '/login'; }} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer">
            <LogOut className="w-4 h-4" /><span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Üst Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b shadow-2xs ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-[#fcf9f2]/95 border-[#d9a40b]/30'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 py-2.5">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 rounded-2xl cursor-pointer border border-[#d8ceb8] dark:border-slate-800 bg-white/80 dark:bg-slate-900 hover:bg-[#efe9da] transition-colors">
              <Menu className="w-5 h-5 text-[#123c2f] dark:text-white" />
            </button>
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavigation('explore')}>
              <div className="p-2.5 bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] rounded-2xl shadow-md border border-[#d9a40b]/40">
                <Heart className="w-5 h-5 fill-[#f6d365]" />
              </div>
              <div>
                <span className="font-serif font-extrabold text-base tracking-tight text-[#123c2f] dark:text-white block leading-tight">
                  GÖNÜL KÖPRÜSÜ
                </span>
                <span className="text-[10px] text-[#b8860b] font-extrabold tracking-[0.18em] uppercase block">
                  Vakfı Bağışçı Portalı
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-5 px-5 py-2 rounded-full bg-[#f3ede0] dark:bg-slate-800 border border-[#d9a40b]/35 text-xs font-bold shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></div>
              <span className="text-slate-700 dark:text-slate-200">
                Aktif İhtiyaç: <strong className="text-[#123c2f] dark:text-emerald-300">{donationItems.length} Talep</strong>
              </span>
            </div>
            <div className="w-px h-4 bg-[#d9a40b]/40"></div>
            <span className="text-slate-700 dark:text-slate-200">
              Bekleyen Talep: <strong className="text-[#123c2f] dark:text-emerald-300">{openNeedTotal.toLocaleString('tr-TR')} TL</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className={`hidden sm:flex items-center gap-1.5 p-1 rounded-full border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-[#efe9da] border-[#d9a40b]/30'}`}>
              <button
                onClick={() => handleNavigation('explore')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  viewMode === 'explore'
                    ? 'bg-gradient-to-r from-[#144335] to-[#0b2920] text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>İhtiyaçları Gör &amp; Öde</span>
              </button>
              <button
                onClick={() => handleNavigation('create_listing')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  viewMode === 'create_listing'
                    ? 'bg-gradient-to-r from-[#144335] to-[#0b2920] text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Eşya Bağışla</span>
              </button>
            </div>
            <div
              onClick={() => handleNavigation('profile')}
              className="flex items-center gap-2.5 p-1.5 pl-3.5 rounded-full border border-[#d9a40b]/40 bg-[#f3ede0] dark:bg-slate-800 cursor-pointer hover:bg-[#eae2d0] transition-colors"
            >
              <div className="text-right hidden sm:block">
                <span className="font-extrabold text-xs text-slate-900 dark:text-white block leading-tight">{profileName}</span>
                <span className="text-[10px] text-[#123c2f] dark:text-emerald-300 font-bold block">Bağışçı</span>
              </div>
              <div className="w-9 h-9 bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] border border-[#d9a40b]/50 rounded-full overflow-hidden flex items-center justify-center font-black text-xs">
                {profileAvatar ? <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" /> : initials}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* İstatistik & Hero Bölümü */}
      <section className="relative py-10 sm:py-12 px-4 sm:px-6 lg:px-8 shadow-md overflow-hidden bg-[#0e2f25] border-b border-[#d9a40b]/35">
        <img 
          src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1600&auto=format&fit=crop" 
          alt="Hüdayi Vakfı Yardım Çalışmaları" 
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2920]/90 via-[#123c2f]/75 to-[#0d2b22]/50"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#081f18]/80 via-transparent to-transparent"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#fff8e7] drop-shadow-md">
                Hoş Geldiniz, {profileName}
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="h-[1px] w-10 bg-[#f6d365]/70" />
                <Heart className="w-3 h-3 text-[#f6d365] fill-[#f6d365]" />
                <span className="h-[1px] w-10 bg-[#f6d365]/70" />
              </div>
              <p className="text-emerald-50/95 text-xs italic mt-2 drop-shadow">
                {helpedFamilies > 0 
                  ? `Bugüne kadar yaptığınız yardımlarla ${helpedFamilies} ailenin ihtiyacına doğrudan dokundunuz.` 
                  : 'Henüz bir bağışınız yok. İhtiyaç ilanlarını inceleyerek ilk desteğinizi verebilirsiniz.'}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-[#0d2b22]/85 backdrop-blur-md px-5 py-3 rounded-2xl border border-[#f6d365]/45 shadow-lg">
              <div className="w-9 h-9 rounded-full bg-[#d9a40b]/25 border border-[#f6d365]/50 flex items-center justify-center text-[#f6d365]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-[#fde68a] block font-bold uppercase tracking-wider">Bağışçı Durumu</span>
                <span className="text-sm font-extrabold text-white">{myDonationHistory.length > 0 ? 'Aktif Bağışçı' : 'Yeni Bağışçı'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Ödenen Fatura', icon: <FileText className="w-4 h-4" />, value: `${paidInvoiceTotal.toLocaleString('tr-TR')} TL`, sub: `${paidInvoices.length} Fatura Tamamen Kapatıldı` },
              { label: 'Eşya Bağışları', icon: <Package className="w-4 h-4" />, value: `${mySubmittedListings.length + fulfilledItemDonations.length} Adet`, sub: 'İlan & Üstlenilen Eşyalar' },
              { label: 'Dokunulan Hayat', icon: <Heart className="w-4 h-4" />, value: `${helpedFamilies} Aile`, sub: 'Türkiye Geneli Doğrudan' },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-[#fcf9f2]/95 backdrop-blur-md p-5 rounded-[1.5rem] border border-[#d9a40b]/50 shadow-[0_14px_30px_-10px_rgba(8,31,24,0.45)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[#4a5d55] text-[11px] font-extrabold uppercase tracking-wider">{s.label}</span>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] flex items-center justify-center border border-[#d9a40b]/50 shadow-xs">
                    {s.icon}
                  </div>
                </div>
                <div className="font-serif text-2xl sm:text-[26px] font-black text-[#0f3529] tracking-tight mb-1">
                  {s.value}
                </div>
                <div className="h-[1px] w-full bg-gradient-to-r from-[#d9a40b]/35 to-transparent my-2" />
                <span className="text-[11px] text-[#5c6f67] font-semibold block">{s.sub}</span>
              </div>
            ))}

            <div
              onClick={() => handleNavigation('verification')}
              className="bg-[#fcf9f2]/95 backdrop-blur-md p-5 rounded-[1.5rem] border border-[#d9a40b]/50 hover:bg-[#fffdf9] cursor-pointer shadow-[0_14px_30px_-10px_rgba(8,31,24,0.45)] transition-all duration-200 hover:-translate-y-0.5 group"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[#4a5d55] text-[11px] font-extrabold uppercase tracking-wider">Şeffaflık Belgeleri</span>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] flex items-center justify-center border border-[#d9a40b]/50 shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-[26px] font-black text-[#0f3529] tracking-tight mb-1">
                {myDonationHistory.length} Belge
              </div>
              <div className="h-[1px] w-full bg-gradient-to-r from-[#d9a40b]/35 to-transparent my-2" />
              <span className="text-[11px] text-[#9a6f07] font-extrabold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                İncelemek İçin Tıkla <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* PROFİL */}
        {viewMode === 'profile' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className={`${card} p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6`}>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-[#144335] to-[#0b2920] text-[#f6d365] border-2 border-[#d9a40b]/50 rounded-full overflow-hidden flex items-center justify-center font-black text-2xl shadow-md shrink-0">
                  {profileAvatar ? <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" /> : initials}
                </div>
                <div>
                  <label className="inline-flex items-center gap-1.5 bg-[#123c2f]/10 hover:bg-[#123c2f]/20 text-[#123c2f] border border-[#123c2f]/25 text-xs font-bold px-4 py-2 rounded-full cursor-pointer transition-colors">
                    <Camera className="w-4 h-4" /><span>Profil Fotoğrafı Yükle</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const r = new FileReader();
                      r.onloadend = () => { setProfileAvatar(r.result as string); showToast('Profil fotoğrafı bu oturum için güncellendi.'); };
                      r.readAsDataURL(file);
                    }} />
                  </label>
                  <span className="text-[10px] opacity-65 block mt-1.5">PNG, JPG veya WEBP (Max 5MB)</span>
                </div>
              </div>
              <div className={`px-5 py-3 rounded-2xl border text-center ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-[#f3ede0] border-[#d9a40b]/35'}`}>
                <span className="text-[10px] opacity-70 block font-bold uppercase tracking-wider">Durum</span>
                <span className="font-serif text-lg font-black text-[#123c2f]">{myDonationHistory.length > 0 ? 'Aktif' : 'Yeni'}</span>
              </div>
            </div>

            <div className={`${card} p-6 sm:p-8`}>
              <div className={`mb-6 pb-4 border-b flex items-center gap-2 ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}><User className="w-5 h-5 text-[#123c2f]" /><h3 className="font-serif text-lg font-bold">Kişisel, Meslek ve Adres Bilgilerim</h3></div>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block font-bold mb-1.5 opacity-80">Ad Soyad</label><input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className={inputCls} /></div>
                  <div><label className="block font-bold mb-1.5 opacity-80">E-posta Adresi</label><input type="email" value={profileEmail} readOnly className={`${inputCls} opacity-60 cursor-not-allowed`} /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block font-bold mb-1.5 opacity-80">Telefon Numarası</label><input type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className={inputCls} /></div>
                  <div><label className="block font-bold mb-1.5 opacity-80">Meslek / Çalışma Alanı</label><input type="text" value={profileProfession} onChange={(e) => setProfileProfession(e.target.value)} placeholder="Örn: Yazılım Mühendisi, Öğretmen vb." className={inputCls} /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block font-bold mb-1.5 opacity-80">Şehir (İl)</label><Select value={profileCity} options={Object.keys(TURKEY_CITIES)} onChange={handleProfileCityChange} darkMode={darkMode} maxH="max-h-60" /></div>
                  <div><label className="block font-bold mb-1.5 opacity-80">İlçe</label><Select value={profileDistrict} options={TURKEY_CITIES[profileCity] || []} onChange={setProfileDistrict} darkMode={darkMode} maxH="max-h-60" /></div>
                </div>
                <div><label className="block font-bold mb-1.5 opacity-80">Açık Adres</label>
                  <textarea rows={2} value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} placeholder="Mahalle, Cadde, Sokak, No ve Daire bilgisi" className={inputCls}></textarea></div>
                <button type="button" onClick={handleSaveProfile} className={`${primaryBtn} py-3.5 px-7`}>Bilgileri Kaydet</button>
              </div>
            </div>
          </div>
        )}

        {/* AYARLAR */}
        {viewMode === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className={`${card} p-6 sm:p-8`}>
              <div className={`mb-6 pb-4 border-b flex items-center gap-2 ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}><Lock className="w-5 h-5 text-[#123c2f]" /><h3 className="font-serif text-lg font-bold">Şifre Değiştir</h3></div>
              <form onSubmit={handlePasswordChange} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block font-bold mb-1.5 opacity-80">Mevcut Şifre</label><PasswordInput placeholder="••••••••" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls} /></div>
                  <div><label className="block font-bold mb-1.5 opacity-80">Yeni Şifre</label><PasswordInput placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} /></div>
                </div>
                <button type="submit" className={`${primaryBtn} py-3.5 px-7`}>Şifreyi Güncelle</button>
              </form>
            </div>
            <div className={`${card} p-6 sm:p-8`}>
              <div className={`mb-6 pb-4 border-b flex items-center gap-2 ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}><Settings className="w-5 h-5 text-[#123c2f]" /><h3 className="font-serif text-lg font-bold">Uygulama ve Bildirim Tercihleri</h3></div>
              <div className="space-y-6 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#123c2f]/10 text-[#123c2f] rounded-xl border border-[#d9a40b]/30">{darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}</div>
                    <div><span className="font-bold block">Karanlık Mod (Dark Mode)</span><span className="text-[11px] opacity-65">Göz yormayan koyu renk tema deneyimi</span></div>
                  </div>
                  <button type="button" onClick={() => setDarkMode(!darkMode)} className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${darkMode ? 'bg-[#123c2f] justify-end' : 'bg-[#d8ceb8] justify-start'}`}><div className="bg-white w-4 h-4 rounded-full shadow-md"></div></button>
                </div>
                <div className={`pt-4 border-t space-y-3 ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}>
                  <span className="font-bold flex items-center gap-1.5 mb-2"><Bell className="w-4 h-4 text-[#123c2f]" /> Bildirim Tercihleri</span>
                  <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={notifA} onChange={(e) => setNotifA(e.target.checked)} className="w-4 h-4 rounded accent-[#123c2f]" /><span>Bağışınız yerine ulaştığında veya makbuz üretildiğinde bildirim al</span></label>
                  <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={notifB} onChange={(e) => setNotifB(e.target.checked)} className="w-4 h-4 rounded accent-[#123c2f]" /><span>Eşya bağış ilanınız vakıf tarafından onaylandığında bildirim al</span></label>
                  <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={notifC} onChange={(e) => setNotifC(e.target.checked)} className="w-4 h-4 rounded accent-[#123c2f]" /><span>Acil fatura yardımları eklendiğinde anlık bildirim al</span></label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* İHTİYAÇ İLANLARI */}
        {viewMode === 'explore' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className={`${card} p-5 sm:p-7 space-y-4`}>
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-[#123c2f] dark:text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#b8860b]" />
                    <span>Vakıf Onaylı Canlı Destek Borsası</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    İhtiyaç sahibi taleplerini inceleyin, onay vererek doğrudan destek olun.
                  </p>
                </div>
                <div className={`flex items-center gap-1.5 p-1 rounded-full border flex-wrap ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-[#efe9da] border-[#d9a40b]/30'}`}>
                  {([['all', 'Tümü'], ['fatura', 'Faturalar'], ['esya_talebi', 'Eşya / Diğer Talepler'], ['approved', 'Onaylananlar']] as const).map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => setActiveFilter(k as any)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                        activeFilter === k
                          ? 'bg-gradient-to-r from-[#144335] to-[#0b2920] text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-2 relative">
                <span className="absolute inset-y-0 left-0 top-2 flex items-center pl-4 text-slate-400"><Search className="w-4 h-4" /></span>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="İhtiyaç başlığı veya açıklama içinde ara..." className={`${inputCls} rounded-full pl-11`} />
              </div>
            </div>

            {needsError && (
              <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold">Talepler okunamadı: {needsError}</div>
            )}

            {!needsError && filteredItems.length === 0 && (
              <div className={`${card} p-12 text-center space-y-2`}>
                <Search className="w-8 h-8 text-[#123c2f] mx-auto" />
                <h3 className="font-serif text-lg font-bold">Şu an gösterilecek ihtiyaç bulunmuyor</h3>
                <p className="text-xs opacity-70">Filtreleri değiştirmeyi deneyin veya daha sonra tekrar bakın.</p>
              </div>
            )}

            <div className="space-y-4">
              {filteredItems.map((item) => {
                let urgencyBadge = 'bg-emerald-50 text-emerald-900 border-emerald-200';
                let iconBg = 'bg-[#123c2f]/10 text-[#123c2f] border-[#d9a40b]/35';
                let urgencyText = 'Normal İhtiyaç';
                if (item.urgencyLevel === 'high') { urgencyBadge = 'bg-rose-50 text-rose-800 border-rose-200'; iconBg = 'bg-rose-50 text-rose-700 border-rose-200'; urgencyText = 'Çok Acil / Kritik'; }
                else if (item.urgencyLevel === 'medium') { urgencyBadge = warnBadge; iconBg = 'bg-amber-50 text-amber-800 border-amber-200'; urgencyText = 'Acil Destek'; }

                return (
                  <div key={item.id} className={`${card} p-5 sm:p-6 hover:shadow-lg transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}>
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-3.5 rounded-2xl shrink-0 border shadow-2xs ${iconBg}`}>{item.type === 'fatura' ? <FileText className="w-6 h-6" /> : <Package className="w-6 h-6" />}</div>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`${badge} ${urgencyBadge}`}>{urgencyText}</span>
                          <span className={`${badge} ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-[#efe9da] border-[#d8ceb8] text-slate-700'}`}>{item.category}</span>
                          {item.location && <span className="text-[11px] opacity-65 font-medium flex items-center gap-1"><MapPin className="w-3 h-3 text-[#b8860b]" /> {item.location}</span>}
                          <span className="text-[11px] opacity-55">• {item.date}</span>
                        </div>
                        <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                        {item.description && item.description !== item.title && <p className="text-xs opacity-75 leading-relaxed">{item.description}</p>}
                        <div className="flex items-center gap-1.5 text-[11px] text-[#123c2f] dark:text-emerald-300 font-bold pt-1"><CheckCircle2 className="w-4 h-4 text-[#b8860b]" /><span>{item.inspector}</span></div>
                      </div>
                    </div>

                    <div className="w-full md:w-auto flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#d8ceb8] dark:border-slate-800 shrink-0">
                      {item.amount > 0 && (
                        <div className="text-left md:text-right">
                          <span className="text-[10px] opacity-65 block font-semibold">Talep Edilen Tutar</span>
                          <span className="font-serif text-2xl font-black text-[#123c2f] dark:text-emerald-300">{item.amount} TL</span>
                        </div>
                      )}
                      <div className="w-full md:w-48">
                        {item.type === 'fatura' ? (
                          <>
                            {item.paymentStatus === 'none' && (
                              <button onClick={() => setItemToRequestApproval(item)} className="w-full bg-[#efe9da] hover:bg-[#e5decb] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#123c2f] dark:text-white font-bold text-xs py-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer border border-[#d9a40b]/40 transition-colors">
                                <Clock className="w-3.5 h-3.5 text-[#b8860b]" /><span>Onay İste</span></button>
                            )}
                            {item.paymentStatus === 'requested' && (
                              <div className="w-full bg-amber-50 text-amber-900 border border-amber-300/70 font-bold text-xs py-3 rounded-full text-center flex items-center justify-center gap-1.5"><Clock className="w-3.5 h-3.5 animate-spin" /><span>Onay Bekleniyor</span></div>
                            )}
                            {item.paymentStatus === 'approved' && (
                              <button onClick={() => { setActiveItemToPay(item); setShowConfirmModal(true); }} className={`${primaryBtn} w-full text-xs py-3 flex items-center justify-center gap-1.5`}>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#f6d365]" /><span>Ödemeyi Yap</span></button>
                            )}
                          </>
                        ) : (
                          <button
                            onClick={() => {
                              setPlannedDeliveryDate('');
                              setPlannedDeliverySlot(DELIVERY_SLOTS[0]);
                              setDeliveryNote('');
                              setItemToFulfill(item);
                            }}
                            className={`${primaryBtn} w-full text-xs py-3`}
                          >
                            Sağlayabilirim
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EŞYA BAĞIŞLARIM */}
        {viewMode === 'my_item_listings' && (() => {
          const list = bySubmissionTab(itemListingTab === 'fulfilled' ? 'all' : itemListingTab);
          const showFulfilledSection = itemListingTab === 'fulfilled';
          return (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className={`${card} p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#123c2f] bg-[#123c2f]/10 border border-[#d9a40b]/35 px-3 py-1 rounded-full">Vakıf Teslimat Takibi</span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold pt-1">Eşya Bağışlarım &amp; Teslimat Planı</h2>
                  <p className="text-xs opacity-75 max-w-xl">
                    Seçtiğiniz Hüdayi Vakfı birimi, teslim günü ve saat aralığı bilgisiyle eşya bağışlarınızı buradan takip edin.
                  </p>
                </div>
                <button onClick={() => handleNavigation('create_listing')} className={`${primaryBtn} font-extrabold text-xs py-3.5 px-6 flex items-center gap-2 shrink-0`}><PlusCircle className="w-4 h-4 text-[#f6d365]" /><span>Yeni Eşya Bağışla</span></button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Eklediğim İlanlar', v: mySubmittedListings.length, icon: <Package className="w-6 h-6" />, c: 'bg-[#123c2f]/10 text-[#123c2f] border-[#d9a40b]/35' },
                  { label: 'Teslime Hazır (Onaylı)', v: approvedCount, icon: <CheckCircle2 className="w-6 h-6" />, c: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                  { label: 'İncelemede Bekleyen', v: pendingCount, icon: <Clock className="w-6 h-6" />, c: 'bg-amber-50 text-amber-800 border-amber-200' },
                  { label: 'Üstlendiğim İhtiyaçlar', v: fulfilledItemDonations.length, icon: <Truck className="w-6 h-6" />, c: 'bg-[#123c2f]/10 text-[#123c2f] border-[#d9a40b]/35' },
                ].map((s) => (
                  <div key={s.label} className={`${card} p-4 flex items-center gap-4`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 ${s.c}`}>{s.icon}</div>
                    <div><span className="text-[10px] opacity-65 font-bold block uppercase tracking-wider">{s.label}</span><span className="font-serif text-xl font-black">{s.v} Adet</span></div>
                  </div>
                ))}
              </div>

              <div className={`${tabsWrap} flex-wrap`}>
                <button onClick={() => setItemListingTab('all')} className={tabBtn(itemListingTab === 'all')}>Tüm İlanlarım ({mySubmittedListings.length})</button>
                <button onClick={() => setItemListingTab('approved')} className={tabBtn(itemListingTab === 'approved')}>Teslime Hazır ({approvedCount})</button>
                <button onClick={() => setItemListingTab('pending')} className={tabBtn(itemListingTab === 'pending')}>İncelemedekiler ({pendingCount})</button>
                <button onClick={() => setItemListingTab('fulfilled')} className={tabBtn(itemListingTab === 'fulfilled')}>Üstlendiğim İhtiyaçlar ({fulfilledItemDonations.length})</button>
              </div>

              {showFulfilledSection ? (
                fulfilledItemDonations.length === 0 ? (
                  <div className={`${card} p-12 text-center space-y-3`}>
                    <div className="w-16 h-16 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl mx-auto flex items-center justify-center border border-[#d9a40b]/35"><Truck className="w-8 h-8" /></div>
                    <h3 className="font-serif text-lg font-bold">Henüz üstlendiğiniz bir eşya talebi bulunmuyor</h3>
                    <p className="text-xs opacity-70 max-w-sm mx-auto">İhtiyaç ilanları sayfasından &quot;Sağlayabilirim&quot; diyerek üstlendiğiniz eşya teslimatları burada listelenir.</p>
                    <button onClick={() => handleNavigation('explore')} className={`${primaryBtn} mt-2 text-xs py-3 px-6 inline-flex items-center gap-2`}><Search className="w-4 h-4 text-[#f6d365]" /> İhtiyaç İlanlarına Git</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fulfilledItemDonations.map((d) => (
                      <div key={d.id} className={`${card} p-5 sm:p-6 hover:shadow-md space-y-4`}>
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-14 h-14 rounded-2xl bg-[#123c2f]/10 text-[#123c2f] border border-[#d9a40b]/35 flex items-center justify-center shrink-0">
                              <Package className="w-7 h-7" />
                            </div>
                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`${badge} ${okBadge}`}>Teslimat Planı Aktif</span>
                                <span className="text-[11px] opacity-60">• {d.date}</span>
                              </div>
                              <h3 className="font-serif text-lg font-bold">{d.title}</h3>
                              <p className="text-xs opacity-75">
                                Belge No: <strong className="text-[#123c2f]">{d.receiptNo}</strong>
                                {d.deliverySchedule && <> • Planlanan Zaman: <strong className="text-[#9a6f07]">{d.deliverySchedule}</strong></>}
                              </p>
                            </div>
                          </div>
                          <a
                            href={VAKIF_DELIVERY_LOCATION.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#123c2f] bg-[#efe9da] hover:bg-[#e5decb] px-4 py-2.5 rounded-full border border-[#d9a40b]/40 shrink-0"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#b8860b]" />
                            <span>Konumu Haritada Gör</span>
                          </a>
                        </div>
                        <div className="p-3.5 rounded-2xl border border-[#d9a40b]/35 bg-[#f3ede0]/70 dark:bg-slate-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="font-bold text-[#123c2f] dark:text-emerald-300">{VAKIF_DELIVERY_LOCATION.title}</span>
                          <span className="text-[11px] opacity-80 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#b8860b]" /> Kabul Saatleri: 09:00 - 17:00</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : list.length === 0 ? (
                <div className={`${card} p-12 text-center space-y-3`}>
                  <div className="w-16 h-16 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl mx-auto flex items-center justify-center border border-[#d9a40b]/35"><Package className="w-8 h-8" /></div>
                  <h3 className="font-serif text-lg font-bold">Bu sekmede henüz ilan bulunmuyor</h3>
                  <p className="text-xs opacity-70 max-w-sm mx-auto">Kullanmadığınız eşyalarınızı bağışlarken teslim edeceğiniz vakıf birimini ve gün/saati belirleyebilirsiniz.</p>
                  <button onClick={() => handleNavigation('create_listing')} className={`${primaryBtn} mt-2 text-xs py-3 px-6 inline-flex items-center gap-2`}><PlusCircle className="w-4 h-4 text-[#f6d365]" /> Eşya Bağışla</button>
                </div>
              ) : (
                <div className="space-y-4">
                  {list.map((item) => {
                    const isApproved = isApprovedStatus(item.status);
                    const branchInfo = getBranchInfo(item.deliveryBranch);
                    const formattedPlanDate = item.plannedDeliveryDate
                      ? new Date(item.plannedDeliveryDate).toLocaleDateString('tr-TR')
                      : null;

                    return (
                      <div key={item.id} className={`${card} p-5 sm:p-6 hover:shadow-md space-y-4`}>
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#123c2f]/10 border border-[#d9a40b]/35 overflow-hidden flex items-center justify-center shrink-0">
                              {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover" /> : <Package className="w-8 h-8 text-[#123c2f]" />}
                            </div>
                            <div className="space-y-2 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusPill s={item.status} />
                                <span className={`${badge} bg-[#efe9da] border-[#d8ceb8] text-slate-700`}>{item.category}</span>
                                <span className="text-[11px] opacity-75 font-bold flex items-center gap-1 text-[#123c2f] dark:text-emerald-300">
                                  <MapPin className="w-3 h-3 text-[#b8860b]" /> {branchInfo.name}
                                </span>
                              </div>
                              <h3 className="font-serif text-lg font-bold">{item.title}</h3>
                              <p className="text-xs opacity-75">Kondisyon: <strong className="text-[#123c2f]">{item.condition}</strong></p>

                              {/* Seçilen Vakıf Birimi & Teslim Günü/Saati Özeti */}
                              <div className="p-3 rounded-2xl border border-[#d9a40b]/35 bg-[#f3ede0]/75 dark:bg-slate-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                  <span className="font-extrabold text-[#123c2f] dark:text-emerald-300 block">
                                    📍 {branchInfo.name}
                                  </span>
                                  <span className="text-[11px] opacity-75 block">{branchInfo.address}</span>
                                  {formattedPlanDate && (
                                    <span className="text-[11px] font-extrabold text-[#9a6f07] flex items-center gap-1 pt-0.5">
                                      <Calendar className="w-3.5 h-3.5" />
                                      Teslim Planı: {formattedPlanDate} {item.plannedDeliverySlot ? `• ${item.plannedDeliverySlot}` : ''}
                                    </span>
                                  )}
                                </div>
                                <a
                                  href={branchInfo.mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#123c2f] hover:underline bg-white/90 dark:bg-slate-900 px-3 py-1.5 rounded-full border border-[#d9a40b]/40 w-fit shrink-0"
                                >
                                  <MapPin className="w-3 h-3 text-[#b8860b]" />
                                  <span>Haritada Gör</span>
                                </a>
                              </div>

                              <div className="pt-1 flex flex-wrap items-center gap-2 text-[10px] font-bold">
                                <span className="text-[#123c2f]">✓ 1. Teslimat Planı Oluşturuldu</span><span className="opacity-40">›</span>
                                <span className={isApproved ? 'text-[#123c2f]' : 'opacity-50'}>
                                  {isApproved ? '✓' : '2.'} Vakıf Ön Onayı
                                </span><span className="opacity-40">›</span>
                                <span className={isApproved ? 'text-[#123c2f]' : 'opacity-40'}>
                                  {isApproved ? '3. Birime Teslim Bekleniyor' : '3. Birime Teslimat'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => setEditingItem({ ...item })} className="px-4 py-2 rounded-full border border-[#d8ceb8] dark:border-slate-700 bg-white/80 hover:bg-[#efe9da] dark:hover:bg-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"><Edit3 className="w-3.5 h-3.5 text-[#123c2f]" /><span>Düzenle</span></button>
                            <button onClick={() => handleDeleteListing(item.id)} className="px-4 py-2 rounded-full border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /><span>Sil</span></button>
                          </div>
                        </div>

                        {isApproved && (
                          <div className="pt-3 border-t border-emerald-200/60 bg-emerald-50/60 dark:bg-emerald-950/20 px-4 py-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <span className="font-black text-emerald-900 dark:text-emerald-300">
                              🟩 İlanınız Onaylandı! Seçtiğiniz tarih ve saat aralığında ({formattedPlanDate || '09:00 - 17:00'}{item.plannedDeliverySlot ? ` • ${item.plannedDeliverySlot}` : ''}) {branchInfo.name} birimine teslim edebilirsiniz.
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* EŞYA BAĞIŞLA */}
        {viewMode === 'create_listing' && (
          <div className={`${card} max-w-2xl mx-auto p-6 sm:p-8`}>
            <div className={`mb-6 pb-4 border-b ${darkMode ? 'border-slate-800' : 'border-[#d8ceb8]'}`}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#123c2f] bg-[#123c2f]/10 border border-[#d9a40b]/35 px-3 py-1 rounded-full">Eşya Bağış Formu</span>
              <h2 className="font-serif text-2xl font-bold mt-2.5">Kullanmadığınız Eşyayı Bağışlayın</h2>
              <p className="text-xs opacity-75 mt-1">Eşya bilgilerini, ulaştıracağınız Hüdayi Vakfı birimini ve teslim günü/saatini belirleyerek onay sürecini başlatın.</p>
            </div>
            <form onSubmit={handleCreateListing} className="space-y-5 text-xs">
              <div><label className="block font-bold mb-1.5 opacity-80">Eşya Başlığı</label>
                <input type="text" required value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder="Örn: Çalışma Masası ve Sandalye Takımı" className={inputCls} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="block font-bold mb-1.5 opacity-80">Kategori</label><Select value={itemCategory} options={CATEGORIES} onChange={setItemCategory} darkMode={darkMode} /></div>
                <div><label className="block font-bold mb-1.5 opacity-80">Eşya Durumu / Kondisyonu</label><Select value={itemCondition} options={CONDITIONS} onChange={setItemCondition} darkMode={darkMode} /></div>
              </div>

              {/* Hüdayi Vakfı Teslim Birimi Seçimi */}
              <div className="space-y-2.5">
                <label className="block font-bold opacity-80 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#123c2f]" /> Ulaştıracağınız Hüdayi Vakfı Birimi
                </label>
                <Select
                  value={itemBranch}
                  options={VAKIF_BRANCHES.map((b) => b.name)}
                  onChange={setItemBranch}
                  darkMode={darkMode}
                />
                <div className="p-3.5 rounded-2xl border border-[#d9a40b]/45 bg-gradient-to-br from-[#144335]/10 to-[#d9a40b]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-[#123c2f] dark:text-white block">{selectedCreateBranch.name}</span>
                    <span className="text-[11px] opacity-80 block">{selectedCreateBranch.address}</span>
                    <span className="text-[10px] font-bold text-[#9a6f07] flex items-center gap-1 pt-0.5">
                      <Clock className="w-3 h-3" /> Kabul Saatleri: 09:00 - 17:00
                    </span>
                  </div>
                  <a
                    href={selectedCreateBranch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#123c2f] hover:underline bg-white/90 dark:bg-slate-900 px-3 py-1.5 rounded-full border border-[#d9a40b]/40 w-fit shrink-0"
                  >
                    <MapPin className="w-3 h-3 text-[#b8860b]" />
                    <span>Haritada Gör</span>
                  </a>
                </div>
              </div>

              {/* Teslim Günü ve Saat Aralığı */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1.5 opacity-80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#123c2f]" /> Planlanan Teslim Günü
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={itemDeliveryDate}
                    onChange={(e) => setItemDeliveryDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1.5 opacity-80 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#123c2f]" /> Teslim Saat Aralığı (09:00 - 17:00)
                  </label>
                  <Select
                    value={itemDeliverySlot}
                    options={DELIVERY_SLOTS}
                    onChange={setItemDeliverySlot}
                    darkMode={darkMode}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5 opacity-80">Eşya Fotoğrafı Yükle</label>
                <div className={`border-2 border-dashed rounded-2xl p-4 text-center ${darkMode ? 'border-slate-800 bg-slate-950' : 'border-[#d8ceb8] bg-white/80'}`}>
                  {itemImage ? (
                    <div className="space-y-2">
                      <img src={itemImage} alt="Önizleme" className="w-full h-36 object-cover rounded-xl" />
                      <button type="button" onClick={() => setItemImage(null)} className="text-rose-600 font-bold hover:underline text-[11px]">Fotoğrafı Kaldır / Değiştir</button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center space-y-2 py-4">
                      <div className="w-10 h-10 rounded-full bg-[#123c2f]/10 text-[#123c2f] flex items-center justify-center border border-[#d9a40b]/35"><ImageIcon className="w-5 h-5" /></div>
                      <div><span className="font-bold block">Fotoğraf seçmek için tıklayın</span><span className="text-[10px] opacity-60">PNG, JPG veya WEBP (Max. 5MB)</span></div>
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, false)} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              <button type="submit" disabled={isSaving} className={`${primaryBtn} w-full font-extrabold py-4 px-4 text-xs disabled:opacity-60`}>{isSaving ? 'Gönderiliyor...' : 'Eşya Bağışla & Onaya Gönder'}</button>
            </form>
          </div>
        )}

        {/* BAĞIŞ GEÇMİŞİ */}
        {viewMode === 'history' && (() => {
          const filtered = myDonationHistory.filter((r) => historyTab === 'fatura' ? r.type === 'fatura' : historyTab === 'esya' ? r.type === 'esya' : true);
          return (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className={`${card} p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#123c2f] bg-[#123c2f]/10 border border-[#d9a40b]/35 px-3 py-1 rounded-full">Resmi Arşiv</span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold pt-1">Bağış Geçmişim &amp; Makbuzlar</h2>
                  <p className="text-xs opacity-75 max-w-xl">Ödediğiniz faturaları ve bağışlarınızı inceleyin, makbuzlarınızı indirin.</p>
                </div>
                <div className="bg-[#f3ede0] border border-[#d9a40b]/40 px-5 py-3 rounded-2xl text-center shrink-0">
                  <span className="text-[10px] font-bold opacity-70 block uppercase">Toplam Destek</span>
                  <span className="font-serif text-xl font-black text-[#123c2f]">{totalDonatedAmount.toLocaleString('tr-TR')} TL</span>
                </div>
              </div>
              <div className={tabsWrap}>
                <button onClick={() => setHistoryTab('all')} className={tabBtn(historyTab === 'all')}>Tüm Bağışlar ({myDonationHistory.length})</button>
                <button onClick={() => setHistoryTab('fatura')} className={tabBtn(historyTab === 'fatura')}>Faturalar</button>
                <button onClick={() => setHistoryTab('esya')} className={tabBtn(historyTab === 'esya')}>Eşya / Diğer</button>
              </div>
              {filtered.length === 0 ? (
                <div className={`${card} p-12 text-center space-y-3`}>
                  <div className="w-16 h-16 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl mx-auto flex items-center justify-center border border-[#d9a40b]/35"><History className="w-8 h-8" /></div>
                  <h3 className="font-serif text-lg font-bold">Bu kategoride henüz bağış kaydınız bulunmuyor</h3>
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((r) => (
                    <div key={r.id} className={`${card} p-5 sm:p-6 hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5`}>
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 rounded-2xl bg-[#123c2f]/10 text-[#123c2f] flex items-center justify-center border border-[#d9a40b]/35 shrink-0">
                          {r.type === 'esya' ? <Package className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`${badge} ${r.type === 'esya' ? warnBadge : okBadge}`}>
                              {r.type === 'esya' ? 'Vakıf Merkez Teslimi Planlandı' : 'Kayıtlı'}
                            </span>
                            {r.location && <span className="text-[11px] opacity-65 flex items-center gap-1"><MapPin className="w-3 h-3 text-[#b8860b]" /> {r.location}</span>}
                            <span className="text-[11px] opacity-55">• {r.date}</span>
                          </div>
                          <h3 className="font-serif text-lg font-bold">{r.title}</h3>
                          <p className="text-xs opacity-75">Belge Numarası: <strong className="text-[#123c2f]">{r.receiptNo}</strong></p>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-4 shrink-0">
                        {r.type === 'esya' ? (
                          <div className="sm:text-right">
                            <span className="text-[10px] opacity-65 block font-semibold">Teslimat Noktası</span>
                            <span className="font-serif text-base font-black text-[#123c2f]">Üsküdar Vakıf Merkezi (09:00-17:00)</span>
                          </div>
                        ) : (
                          <div className="sm:text-right"><span className="text-[10px] opacity-65 block font-semibold">Ödenen Tutar</span><span className="font-serif text-2xl font-black text-[#123c2f]">{r.amount} TL</span></div>
                        )}
                        <button onClick={() => handleDownloadReceipt(r.receiptNo, r.title, r.amount, r.location, r.date)} className={`${primaryBtn} flex items-center gap-2 text-xs py-3 px-5`}><Download className="w-4 h-4 text-[#f6d365]" /><span>PDF Makbuz İndir</span></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* VAKIF ONAY SÜRECİ */}
        {viewMode === 'verification' && (() => {
          const list = bySubmissionTab(verificationTab);
          return (
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="bg-gradient-to-br from-[#144335] via-[#0f3529] to-[#081f18] text-white p-8 rounded-[2rem] shadow-lg border border-[#d9a40b]/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#f6d365]/40 text-xs font-extrabold text-[#f6d365]"><ShieldCheck className="w-4 h-4" /><span>Vakıf Denetim Masası &amp; Şeffaflık Takibi</span></div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#fff8e7]">Eşya Bağışı Onay ve Süreç Merkezi</h2>
                    <p className="text-emerald-100/90 text-xs sm:text-sm leading-relaxed max-w-xl">Bağışladığınız eşyaların inceleme ve onay durumlarını buradan takip edebilirsiniz.</p>
                  </div>
                  <div className="bg-white/10 border border-[#f6d365]/35 p-4 rounded-2xl flex items-center gap-4 shrink-0">
                    <div className="text-center"><span className="text-[10px] uppercase font-bold block text-emerald-100">Onaylanan</span><span className="font-serif text-2xl font-black text-emerald-300">{approvedCount}</span></div>
                    <div className="w-px h-8 bg-[#f6d365]/30"></div>
                    <div className="text-center"><span className="text-[10px] uppercase font-bold block text-emerald-100">İncelemede</span><span className="font-serif text-2xl font-black text-[#f6d365]">{pendingCount}</span></div>
                  </div>
                </div>
              </div>
              <div className={tabsWrap}>
                <button onClick={() => setVerificationTab('all')} className={tabBtn(verificationTab === 'all')}>Tüm İlanlarım ({mySubmittedListings.length})</button>
                <button onClick={() => setVerificationTab('approved')} className={tabBtn(verificationTab === 'approved')}>Onaylanan ({approvedCount})</button>
                <button onClick={() => setVerificationTab('pending')} className={tabBtn(verificationTab === 'pending')}>İncelemede ({pendingCount})</button>
              </div>
              {list.length === 0 ? (
                <div className={`${card} p-12 text-center space-y-3`}>
                  <div className="w-16 h-16 bg-[#123c2f]/10 text-[#123c2f] rounded-2xl mx-auto flex items-center justify-center border border-[#d9a40b]/35"><FileCheck className="w-8 h-8" /></div>
                  <h3 className="font-serif text-lg font-bold">Bu filtrede eşya ilanı bulunmuyor</h3>
                </div>
              ) : (
                <div className="space-y-6">
                  {list.map((l) => {
                    const ok = isApprovedStatus(l.status);
                    const branchInfo = getBranchInfo(l.deliveryBranch);
                    const planStr = l.plannedDeliveryDate
                      ? `${new Date(l.plannedDeliveryDate).toLocaleDateString('tr-TR')}${l.plannedDeliverySlot ? ` • ${l.plannedDeliverySlot}` : ''}`
                      : '09:00 - 17:00';
                    return (
                      <div key={l.id} className={`${card} p-6 sm:p-7 hover:shadow-md space-y-5`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#d8ceb8] dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${ok ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>{ok ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}</div>
                            <div>
                              <span className="text-[10px] font-bold opacity-65 uppercase tracking-wider">İlan ID: #{String(l.id).slice(0, 8)} • {l.category}</span>
                              <h3 className="font-serif text-lg font-bold mt-0.5">{l.title}</h3>
                            </div>
                          </div>
                          <StatusPill s={l.status} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                          <div className="md:col-span-4">
                            <div className="w-full h-44 rounded-2xl bg-[#efe9da] dark:bg-slate-950 border border-[#d8ceb8] dark:border-slate-800 overflow-hidden flex items-center justify-center relative">
                              {l.image ? <img src={l.image} alt={l.title} className="w-full h-full object-cover" /> : <div className="text-center p-4"><Package className="w-10 h-10 text-[#123c2f] mx-auto mb-1 opacity-60" /><span className="text-[11px] font-bold opacity-60 block">Fotoğraf Yüklenmedi</span></div>}
                              <div className="absolute bottom-2.5 left-2.5 bg-[#0b2920]/85 text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-[#f6d365]/30"><MapPin className="w-3 h-3 text-[#f6d365]" /> {branchInfo.name}</div>
                            </div>
                          </div>
                          <div className="md:col-span-8 space-y-4 text-xs">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {[['Kondisyon Durumu', l.condition], ['Teslim Birimi & Zamanı', `${branchInfo.name} (${planStr})`], ['Eksper Raporu', ok ? 'Onaylandı & Teslime Hazır' : 'İnceleme Sırasında']].map(([k, v]) => (
                                <div key={k} className={`p-3 rounded-2xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-[#f3ede0] border-[#d8ceb8]'}`}><span className="text-[10px] opacity-65 block font-bold uppercase">{k}</span><span className="font-extrabold mt-0.5 block">{v}</span></div>
                              ))}
                            </div>
                            <div className={`p-4 rounded-2xl border ${ok ? 'bg-emerald-50/80 border-emerald-200' : 'bg-amber-50/80 border-amber-200'}`}>
                              <p className="text-xs leading-relaxed text-slate-700">{ok ? `Bu eşya vakıf uzmanlarınca onaylanmıştır. Belirlediğiniz ${planStr} zaman aralığında ${branchInfo.name} noktasına teslim edebilirsiniz.` : 'Eşyanızın fotoğrafları ve kondisyon beyanı vakıf inceleme komisyonumuzca değerlendirilmektedir. Ortalama onay süresi 24 saattir.'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
      </main>

      <footer className="bg-[#0b2920] text-emerald-100/75 py-12 px-6 sm:px-12 lg:px-20 mt-20 border-t border-[#d9a40b]/35">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-[#f6d365] block mb-1">AZİZ MAHMÛD</span>
            <span className="font-serif text-xl sm:text-2xl font-black tracking-wider text-white block">HÜDÂYİ VAKFI</span>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2.5 text-xs font-semibold">
            <a href="#" className="hover:text-[#f6d365] transition-colors">Kurumsal Sayfa</a>
            <a href="#" className="hover:text-[#f6d365] transition-colors">Hesap Numaralarımız</a>
            <a href="#" className="hover:text-[#f6d365] transition-colors">İletişim</a>
            <a href="#" className="hover:text-[#f6d365] transition-colors">KVKK Aydınlatma Metni</a>
            <a href="#" className="hover:text-[#f6d365] transition-colors">Bilgi Güvenliği ve Gizlilik Politikası</a>
          </div>
        </div>
      </footer>
    </div>
  );
}