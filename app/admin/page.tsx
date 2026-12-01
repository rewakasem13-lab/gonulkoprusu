'use client';

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  doc, getDoc, updateDoc, addDoc, collection, onSnapshot, serverTimestamp, deleteField,
} from 'firebase/firestore';
import { adminAuth as auth, adminDb as db } from '../lib/firebase-admin';
import {
  ShieldCheck, FileText, Package, CheckCircle2, XCircle, Clock, MapPin, LogOut, Search,
  Calendar, Gift, Check, X, Sparkles, Flame, Menu, LayoutDashboard, HeartHandshake, TrendingUp,
  ArrowRight, Phone, Mail, Receipt, Moon, Sun, Lock, AlertCircle,
} from 'lucide-react';

type Tab = 'dashboard' | 'requests' | 'donations' | 'donors';
type UrgencyLevel = 'Normal' | 'Orta' | 'Acil';
type RequestFilterTab = 'Tümü' | 'Acil' | 'Fatura' | 'Eşya' | 'Karşılanan';

const fmtDate = (ts: any) =>
  ts?.seconds ? new Date(ts.seconds * 1000).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';

export default function AdminDashboardPage() {
  const [authReady, setAuthReady] = useState(false);
  const [rawRequests, setRawRequests] = useState<any[]>([]);
  const [rawListings, setRawListings] = useState<any[]>([]);
  const [rawUsers, setRawUsers] = useState<any[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [notification, setNotification] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [requestFilterTab, setRequestFilterTab] = useState<RequestFilterTab>('Tümü');
  const [donationFilterTab, setDonationFilterTab] = useState<'Tümü' | 'Bekleyen İncelemeler' | 'Onaylananlar / Ödenenler'>('Tümü');
  const [donorSearch, setDonorSearch] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  // ---- Talep bazlı seçilen karşılayıcı bağışçı UID'leri ----
  const [selectedFulfillerByReq, setSelectedFulfillerByReq] = useState<Record<string, string>>({});

  // ---- Eşya Bağışı İste Modalı ----
  const [isItemRequestOpen, setIsItemRequestOpen] = useState(false);
  const [itemCategory, setItemCategory] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemUrgency, setItemUrgency] = useState<UrgencyLevel>('Normal');
  const [itemDescription, setItemDescription] = useState('');
  const [itemLocation, setItemLocation] = useState('Üsküdar / İstanbul (Hüdayi Vakfı Genel Merkezi)');
  const [submittingItemRequest, setSubmittingItemRequest] = useState(false);

  // ---- Fatura Desteği İste Modalı ----
  const [isInvoiceRequestOpen, setIsInvoiceRequestOpen] = useState(false);
  const [invoiceType, setInvoiceType] = useState('Doğalgaz Faturası');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceUrgency, setInvoiceUrgency] = useState<UrgencyLevel>('Normal');
  const [invoiceInstitution, setInvoiceInstitution] = useState('');
  const [invoiceDueDate, setInvoiceDueDate] = useState('');
  const [invoiceDescription, setInvoiceDescription] = useState('');
  const [submittingInvoiceRequest, setSubmittingInvoiceRequest] = useState(false);

  const notify = (msg: string, ms = 4000) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), ms);
  };

  // ---- Oturum + admin kontrolü ----
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { window.location.href = '/admin-giris'; return; }
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!snap.exists() || (snap.data() as any).role !== 'admin') {
          window.location.href = '/admin-giris';
          return;
        }
        setAdminEmail(user.email || '');
      } catch (e) {
        console.error(e);
        window.location.href = '/admin-giris';
        return;
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // ---- Canlı veri ----
  useEffect(() => {
    if (!authReady) return;
    const onErr = (name: string) => (err: any) => {
      console.error(name, err);
      setLoadError(`${name} okunamadı: ${err.message}`);
    };
    const u1 = onSnapshot(collection(db, 'requests'),
      (s) => setRawRequests(s.docs.map((d) => ({ ...(d.data() as any), id: d.id }))), onErr('requests'));
    const u2 = onSnapshot(collection(db, 'itemListings'),
      (s) => setRawListings(s.docs.map((d) => ({ ...(d.data() as any), id: d.id }))), onErr('itemListings'));
    const u3 = onSnapshot(collection(db, 'users'),
      (s) => setRawUsers(s.docs.map((d) => ({ ...(d.data() as any), id: d.id }))), onErr('users'));
    return () => { u1(); u2(); u3(); };
  }, [authReady]);

  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setCurrentDateTime(n.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' • ' + n.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }));
    };
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, []);

  // ---- Veriyi ekranın beklediği biçime çevir ----
  const userMap: Record<string, any> = {};
  rawUsers.forEach((u) => { userMap[u.id] = u; });
  const userName = (uid?: string) => (uid && (userMap[uid]?.fullName || userMap[uid]?.name || userMap[uid]?.email)) || '-';
  const userPhone = (uid?: string) => (uid && userMap[uid]?.phone) || '-';

  const requests: any[] = [];

  type Card = {
    key: string; kind: 'listing' | 'invoice'; id: string; title: string; category: string; city: string; district: string;
    donorName: string; donorPhone: string; amount: number; imageUrl: string | null; description: string;
    stage: 'pending' | 'waiting' | 'done'; date: string; createdAt: any;
  };

  const cards: Card[] = [];

  const donors = rawUsers
    .filter((u) => u.role === 'donor')
    .map((u) => ({
      id: u.id,
      fullName: u.fullName || u.name || u.email || '-',
      identityNo: u.identityNo || u.tcNo || u.tc || '-',
      phone: u.phone || '-',
      email: u.email || '-',
      address: [u.address, u.district, u.city].filter(Boolean).join(', ') || '-',
      status: 'Aktif Bağışçı',
      date: fmtDate(u.createdAt),
    }));

  // ---- İşlemler ----
  const run = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); notify(ok); }
    catch (e: any) { console.error(e); notify('İşlem başarısız: ' + (e?.message || '')); }
  };

  const handleCreateItemRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const kindText = itemCategory.trim();
    if (!kindText) { notify('Lütfen eşya türünü girin.'); return; }
    const qty = Math.max(1, Number(itemQuantity) || 1);
    const locText = itemLocation.trim() || 'Üsküdar / İstanbul (Hüdayi Vakfı Genel Merkezi)';
    const parts = locText.split('/').map((p) => p.trim());
    const district = parts[0] || 'Üsküdar';
    const city = (parts[1] || 'İstanbul').replace(/\(.*\)/, '').trim() || 'İstanbul';
    const descText = itemDescription.trim() || 'Vakıf ihtiyacı kapsamında talep edilen eşya';
    setSubmittingItemRequest(true);
    try {
      await addDoc(collection(db, 'itemListings'), {
        title: `${kindText} (${qty} Adet)`,
        quantity: qty,
        category: kindText,
        urgency: itemUrgency,
        urgencyLevel: itemUrgency,
        condition: `${descText} • Konum: ${locText}`,
        location: locText,
        district,
        city,
        status: 'Onaylandı & Yayında',
        source: 'vakif_talebi',
        createdByAdmin: adminEmail || 'admin',
        createdAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'requests'), {
        title: `${kindText} (${qty} Adet)`,
        requestTitle: kindText,
        description: descText,
        category: kindText,
        type: 'esya',
        quantity: qty,
        amount: 0,
        urgency: itemUrgency,
        urgencyLevel: itemUrgency,
        institution: locText,
        city,
        district,
        applicantName: 'Hüdayi Vakfı Kurumsal Talep',
        applicantAddress: locText,
        status: 'approved',
        statusText: 'Vakıf Onayladı / Bağışçı Bekleniyor',
        paymentStatus: 'approved',
        source: 'vakif_talebi',
        approvedAt: serverTimestamp(),
        createdByAdmin: adminEmail || 'admin',
        createdAt: serverTimestamp(),
      });
      setItemCategory('');
      setItemQuantity('1');
      setItemUrgency('Normal');
      setItemDescription('');
      setItemLocation('Üsküdar / İstanbul (Hüdayi Vakfı Genel Merkezi)');
      setIsItemRequestOpen(false);
      notify('Eşya bağışı talebi oluşturuldu.');
    } catch (err: any) {
      console.error(err);
      notify('Eşya talebi kaydedilemedi: ' + (err?.message || ''));
    } finally {
      setSubmittingItemRequest(false);
    }
  };

  const handleCreateInvoiceRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(invoiceAmount);
    if (!invoiceType.trim() || !numericAmount || numericAmount <= 0) {
      notify('Lütfen fatura türünü ve geçerli bir tutar (TL) girin.');
      return;
    }
    setSubmittingInvoiceRequest(true);
    try {
      await addDoc(collection(db, 'requests'), {
        title: invoiceDescription.trim() ? `${invoiceType.trim()} — ${invoiceDescription.trim()}` : invoiceType.trim(),
        requestTitle: invoiceType.trim(),
        description: invoiceDescription.trim() || `${invoiceType.trim()} destek talebi`,
        category: 'Fatura Ödemesi',
        type: 'fatura',
        amount: numericAmount,
        urgency: invoiceUrgency,
        urgencyLevel: invoiceUrgency,
        institution: invoiceInstitution.trim() || invoiceType.trim(),
        dueDate: invoiceDueDate.trim() || '-',
        city: 'İstanbul',
        district: 'Üsküdar',
        applicantName: 'Hüdayi Vakfı Kurumsal Destek',
        applicantAddress: 'Üsküdar / İstanbul (Hüdayi Vakfı Genel Merkezi)',
        status: 'approved',
        statusText: 'Vakıf Onayladı / Bağışçı Bekleniyor',
        paymentStatus: 'approved',
        source: 'vakif_talebi',
        approvedAt: serverTimestamp(),
        createdByAdmin: adminEmail || 'admin',
        createdAt: serverTimestamp(),
      });
      setInvoiceType('Doğalgaz Faturası');
      setInvoiceAmount('');
      setInvoiceUrgency('Normal');
      setInvoiceInstitution('');
      setInvoiceDueDate('');
      setInvoiceDescription('');
      setIsInvoiceRequestOpen(false);
      notify('Fatura desteği talebi oluşturuldu.');
    } catch (err: any) {
      console.error(err);
      notify('Fatura talebi kaydedilemedi: ' + (err?.message || ''));
    } finally {
      setSubmittingInvoiceRequest(false);
    }
  };

 const handleApproveRequest = (id: string, chosenDonorUid?: string) => {
   const targetReq = requests.find((x) => x.id === id);
   const selectedUid = chosenDonorUid || selectedFulfillerByReq[id] || targetReq?.fulfilledBy || targetReq?.requestedBy || '';
   const updatePayload: Record<string, any> = {
     status: 'approved',
     statusText: selectedUid ? `Bağışçı Atandı (${userName(selectedUid)})` : 'Vakıf Onayladı / Bağışçı Bekleniyor',
     approvedAt: serverTimestamp(),
     paymentStatus: 'approved',
   };
   if (selectedUid) {
     updatePayload.fulfilledBy = selectedUid;
     updatePayload.requestedBy = selectedUid;
   }
   return run(
     () => updateDoc(doc(db, 'requests', id), updatePayload),
     selectedUid
       ? `Talep ${userName(selectedUid)} bağışçısı seçilerek onaylandı.`
       : 'Talep onaylandı, bağışçılara açıldı.'
   );
 };
 const handleRejectRequest = (id: string) =>
 run(() => updateDoc(doc(db, 'requests', id), {
    status: 'rejected',
    statusText: 'Vakıf Tarafından Reddedildi',
  }), 'Talep reddedildi.');

  const approveListing = (id: string) =>
    run(() => updateDoc(doc(db, 'itemListings', id), { status: 'Onaylandı & Yayında' }), 'Eşya bağışı onaylandı.');
  const rejectListing = (id: string) =>
    run(() => updateDoc(doc(db, 'itemListings', id), { status: 'Reddedildi' }), 'Eşya bağışı reddedildi.');

  const approveInvoicePayment = (id: string) =>
    run(() => updateDoc(doc(db, 'requests', id), { paymentStatus: 'approved' }), 'Onaylandı, bağışçı ödeme yapabilir.');
  const rejectInvoicePayment = (id: string) =>
    run(() => updateDoc(doc(db, 'requests', id), { paymentStatus: 'none', requestedBy: deleteField(), requestedAt: deleteField() }), 'Bağışçı isteği reddedildi.');

  const markPaid = (c: Card) => {
    const r = rawRequests.find((x) => x.id === c.id);
    if (!r) return;
    return run(async () => {
      const donorUid = r.requestedBy || '';
      await updateDoc(doc(db, 'requests', r.id), { paymentStatus: 'paid', paidBy: donorUid, paidAt: serverTimestamp() });
      if (donorUid) {
        await addDoc(collection(db, 'donations'), {
          userId: donorUid, type: 'fatura', title: r.title || r.requestTitle || r.category || 'Fatura Ödemesi', amount: Number(r.amount) || 0,
          location: [r.district, r.city].filter(Boolean).join(', '),
          receiptNo: `MAK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          createdAt: serverTimestamp(),
        });
      }
    }, 'Ödeme kaydedildi, bağışçının geçmişine eklendi.');
  };

  // ---- Filtreler ----
  const filteredRequests = requests.filter((r) => {
    if (requestFilterTab === 'Acil') return r.urgency === 'Acil';
    if (requestFilterTab === 'Fatura') return r.type === 'fatura' || /fatura/i.test(r.category);
    if (requestFilterTab === 'Eşya') return r.type === 'esya' && !/fatura/i.test(r.category);
    if (requestFilterTab === 'Karşılanan') return r.isFulfilled;
    return true;
  });
  const filteredCards = cards.filter((c) => {
    if (donationFilterTab === 'Bekleyen İncelemeler') return c.stage === 'pending';
    if (donationFilterTab === 'Onaylananlar / Ödenenler') return c.stage === 'done';
    return true;
  });
  const filteredDonors = donors.filter((d) =>
    d.fullName.toLowerCase().includes(donorSearch.toLowerCase()) || d.identityNo.includes(donorSearch));

  const pendingCards = cards.filter((c) => c.stage === 'pending');
  const pendingCardCount = pendingCards.length;
  const waitingCardCount = cards.filter((c) => c.stage === 'waiting').length;
  const doneCards = cards.filter((c) => c.stage === 'done');
  const doneCardCount = doneCards.length;
  const doneListingCount = doneCards.filter((c) => c.kind === 'listing').length;
  const doneInvoiceCount = doneCards.filter((c) => c.kind === 'invoice').length;
  const listingRatio = doneCardCount > 0 ? Math.round((doneListingCount / doneCardCount) * 100) : 0;
  const invoiceRatio = doneCardCount > 0 ? 100 - listingRatio : 0;
  const urgentCount = requests.filter((r) => r.urgency === 'Acil' && r.status === 'pending_review').length;

  if (!authReady) {
    return <div className="min-h-screen flex items-center justify-center bg-[#f6f2e9] text-[#0C3533] text-sm font-bold">Yükleniyor...</div>;
  }

  // ---- Stil yardımcıları (Bağışçı ekran rengi + Vakıf asıl teal/koyu zümrüt #17A2B8 / #0C3533 / #0A2322) ----
  const d = isDarkMode;
  const panel = `rounded-[1.75rem] border shadow-[0_10px_30px_-10px_rgba(12,53,51,0.08)] ${d ? 'bg-[#0C3533] border-[#17A2B8]/40 text-white' : 'bg-[#fcf9f2] border-[#d9a40b]/30 text-slate-800'}`;
  const tabsBox = `p-1.5 rounded-full border flex items-center gap-1.5 flex-wrap ${d ? 'bg-[#092927] border-[#17A2B8]/30' : 'bg-[#efe9da] border-[#d9a40b]/30'}`;
  const tabBtn = (a: boolean) => `px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${a ? 'bg-gradient-to-r from-[#17A2B8] to-[#0C3533] text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'}`;
  const inputCls = `rounded-2xl py-3 pl-11 pr-4 text-xs font-medium focus:outline-none focus:border-[#17A2B8] focus:ring-4 focus:ring-[#17A2B8]/15 w-full transition-all ${d ? 'bg-[#092927] border border-[#17A2B8]/30 text-white' : 'bg-white/95 border border-[#dfd6c3] text-slate-900 placeholder:text-slate-400'}`;
  const modalInputCls = `rounded-2xl py-2.5 px-3.5 text-xs font-medium focus:outline-none focus:border-[#17A2B8] focus:ring-4 focus:ring-[#17A2B8]/15 w-full transition-all ${d ? 'bg-[#092927] border border-[#17A2B8]/35 text-white placeholder:text-slate-400' : 'bg-white border border-[#dfd6c3] text-slate-900 placeholder:text-slate-400'}`;
  const miniBox = `p-3 rounded-2xl border ${d ? 'bg-[#092927] border-[#17A2B8]/25' : 'bg-[#f3ede0] border-[#d8ceb8]'}`;
  const miniLabel = 'text-[10px] opacity-65 block font-bold uppercase tracking-wider';
  const miniVal = 'font-extrabold';
  const rejectBtn = `font-bold py-3 px-4 rounded-full text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer border ${d ? 'bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border-rose-800' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'}`;
  const okBtn = 'bg-gradient-to-r from-[#17A2B8] via-[#117A8B] to-[#0C3533] hover:brightness-105 text-white font-bold py-3 px-4 rounded-full text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_8px_20px_-6px_rgba(23,162,184,0.45)]';
  const doneBox = `text-xs font-bold border py-3 px-4 rounded-full flex items-center gap-2 w-full justify-center ${d ? 'text-[#17A2B8] bg-[#092927] border-[#17A2B8]/40' : 'text-[#0C3533] bg-[#e6f6f8] border-[#17A2B8]/35'}`;
  const th = 'py-4 px-6';

  const navItems: { tab: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { tab: 'dashboard', label: 'Dashboard (Genel Bakış)', icon: <LayoutDashboard className="w-4 h-4 text-[#17A2B8]" /> },
    { tab: 'requests', label: 'Hak Sahibi Taleplerini Yönet', icon: <FileText className="w-4 h-4 text-[#17A2B8]" />, count: requests.length },
    { tab: 'donations', label: 'Bağışçı Onay & Fatura Ödemeleri', icon: <Gift className="w-4 h-4 text-[#17A2B8]" />, count: cards.length },
    { tab: 'donors', label: 'Bağışçılar Listesi', icon: <HeartHandshake className="w-4 h-4 text-[#17A2B8]" />, count: donors.length },
  ];

  const statCards: {
    label: string;
    value: number;
    sub: string;
    badge: string;
    ratio: number;
    icon: React.ReactNode;
    tab: Tab;
  }[] = [];

  const renderUrgencySelector = (value: UrgencyLevel, onChange: (val: UrgencyLevel) => void) => (
    <div className="space-y-1">
      <label className="font-bold flex items-center gap-1.5">
        <Flame className="w-3.5 h-3.5 text-[#17A2B8]" />
        <span>Aciliyet Durumu</span>
      </label>
      <div className="grid grid-cols-3 gap-2">
        {(['Normal', 'Orta', 'Acil'] as UrgencyLevel[]).map((level) => {
          const active = value === level;
          const activeStyle =
            level === 'Acil'
              ? 'bg-rose-600 text-white border-rose-700'
              : level === 'Orta'
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-gradient-to-r from-[#17A2B8] to-[#0C3533] text-white border-[#17A2B8]';
          const idleStyle = d
            ? 'bg-[#092927] text-slate-200 border-[#17A2B8]/30 hover:border-[#17A2B8]/60'
            : 'bg-white text-slate-700 border-[#dfd6c3] hover:border-[#17A2B8]/60';
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              className={`py-2 px-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${active ? activeStyle : idleStyle}`}
            >
              {level}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen font-sans relative selection:bg-[#17A2B8] selection:text-white flex flex-col justify-between transition-colors duration-300 ${d ? 'bg-[#0A2322] text-white' : 'bg-[#f6f2e9] text-slate-800'}`}>
      <div>
        {/* Yan panel */}
        <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)} />
        <aside className={`fixed top-0 left-0 bottom-0 w-80 z-50 shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 bg-[#fcf9f2] backdrop-blur-xl text-slate-800 border-r border-[#d9a40b]/35 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-5 border-b border-[#d8ceb8]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white rounded-2xl shadow-sm border border-[#d9a40b]/40"><ShieldCheck className="w-5 h-5" /></div>
                <div>
                  <span className="font-serif font-bold text-sm tracking-wide block leading-tight text-[#0C3533]">VAKIF YÖNETİMİ</span>
                  <span className="text-[10px] text-[#17A2B8] font-extrabold tracking-widest uppercase">KONTROL MERKEZİ</span>
                </div>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-500 hover:text-slate-900 rounded-xl bg-[#efe9da] hover:bg-[#e5decb] transition-all cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2 pt-1">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 mb-3">Yönetim Menüsü</h4>
              {navItems.map((n) => {
                const active = activeTab === n.tab;
                return (
                  <button key={n.tab} onClick={() => { setActiveTab(n.tab); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${active ? 'bg-gradient-to-r from-[#17A2B8]/15 to-[#0C3533]/10 text-[#0C3533] border border-[#17A2B8]/40 font-extrabold shadow-2xs' : 'bg-[#f3ede0]/70 hover:bg-[#efe9da] text-slate-700 hover:text-slate-900'}`}>
                    <div className="flex items-center gap-3">{n.icon}<span>{n.label}</span></div>
                    {n.count !== undefined && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${active ? 'bg-[#0C3533] text-white' : 'bg-[#fcf9f2] text-[#0C3533] border border-[#d8ceb8]'}`}>
                        {n.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-4 border-t border-[#d8ceb8] text-[11px] text-slate-500 text-center font-medium tracking-wide">
            Aziz Mahmud Hüdayi Vakfı © 2026
          </div>
        </aside>

        {/* Header */}
        <header className={`sticky top-0 z-40 backdrop-blur-md border-b shadow-2xs ${d ? 'bg-[#0C3533]/95 border-[#17A2B8]/35 text-white' : 'bg-[#fcf9f2]/95 border-[#d9a40b]/30 text-slate-800'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="p-3 rounded-2xl bg-[#efe9da] border border-[#d8ceb8] text-[#0C3533] hover:bg-[#e5decb] cursor-pointer transition-colors"><Menu className="w-5 h-5" /></button>
              <div className="h-8 w-px bg-[#d8ceb8] hidden sm:block"></div>
              <div className="flex items-center gap-3.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
                <div className="p-2.5 bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white rounded-2xl shadow-md border border-[#d9a40b]/40"><ShieldCheck className="w-5 h-5" /></div>
                <div>
                  <span className="font-serif font-bold text-base tracking-tight block leading-none text-[#0C3533] dark:text-white">HÜDAYİ VAKFI</span>
                  <span className="text-[10px] text-[#17A2B8] font-extrabold tracking-[0.16em] uppercase mt-1 block">Yönetim ve Denetim Masası</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-[11px] font-bold ${d ? 'bg-[#092927] border-[#17A2B8]/35 text-white' : 'bg-[#f3ede0] border-[#d9a40b]/35 text-slate-700'}`}>
                <Calendar className="w-4 h-4 text-[#17A2B8]" /><span>{currentDateTime}</span>
              </div>
              <button onClick={() => setIsDarkMode(!d)} className="p-3 rounded-full bg-[#efe9da] border border-[#d8ceb8] text-[#0C3533] hover:bg-[#e5decb] cursor-pointer transition-colors">
                {d ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
              </button>
              <div className={`flex items-center gap-3 px-4 py-2 rounded-full border ${d ? 'bg-[#17A2B8]/15 border-[#17A2B8]/35' : 'bg-[#f3ede0] border-[#d9a40b]/40'}`}>
                <div className="w-9 h-9 bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white border border-[#d9a40b]/50 rounded-full flex items-center justify-center font-black text-xs">YD</div>
                <div className="hidden md:block text-left">
                  <div className="flex items-center gap-1.5"><span className="font-extrabold text-xs block leading-tight">Yönetici Yetkilisi</span><span className="w-2 h-2 rounded-full bg-[#17A2B8] animate-pulse"></span></div>
                  <span className="text-[10px] text-[#17A2B8] font-bold block mt-0.5">{adminEmail}</span>
                </div>
              </div>
              <button onClick={async () => { await signOut(auth); window.location.href = '/admin-giris'; }}
                className="p-2.5 px-3.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors">
                <LogOut className="w-4 h-4" /><span className="hidden xl:inline">Çıkış</span>
              </button>
            </div>
          </div>
        </header>

        {/* Hero / Üst Panel */}
        <section className="relative text-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8 shadow-md overflow-hidden bg-[#0C3533] border-b border-[#d9a40b]/35">
          <img 
            src="https://www.hudayivakfi.org/uploads/2021/01/zekat_mali_korur_omru_bereketlendirir2.jpg" 
            alt="Aziz Mahmud Hüdayi Vakfı İnsani Yardım Görseli" 
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-75" 
          />
          
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2322]/90 via-[#0C3533]/75 to-[#17A2B8]/35"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#071b1a]/80 via-transparent to-transparent"></div>
          
          <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3.5 max-w-xl">
              <div className="inline-flex items-center gap-2 bg-[#092927]/85 text-[#f6d365] border border-[#17A2B8]/50 px-4 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-[#17A2B8]" /><span>Hüdâyi Vakfı • Yetkili Denetim Masası</span><span className="w-2 h-2 rounded-full bg-[#17A2B8] animate-pulse"></span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#fff8e7] drop-shadow-md">
                Genel Bakış &amp; Operasyon Merkezi
              </h1>
              <div className="flex items-center gap-2">
                <span className="h-[1px] w-10 bg-[#17A2B8]" />
                <Sparkles className="w-3 h-3 text-[#f6d365]" />
                <span className="h-[1px] w-10 bg-[#17A2B8]" />
              </div>
              <p className="text-cyan-50/95 text-xs sm:text-sm leading-relaxed font-medium max-w-lg">
                Hak sahibi taleplerini, bağışçı onaylarını ve ödemeleri buradan güvenle yönetebilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3.5 shrink-0">
              {[
                { t: 'Toplam Talep', v: requests.length, s: 'Kayıtlı Talep', b: 'border-[#17A2B8]/45', c: 'text-white', tc: 'text-cyan-200', sc: 'text-cyan-100/80', icon: <FileText className="w-3.5 h-3.5 opacity-80" /> },
                { t: 'Bekleyen', v: pendingCardCount, s: 'Bağışçı Onayı', b: 'border-amber-300/50', c: 'text-[#f6d365]', tc: 'text-amber-200', sc: 'text-amber-100/80', icon: <AlertCircle className="w-3.5 h-3.5 opacity-80" /> },
                { t: 'Acil Durum', v: urgentCount, s: 'Kritik Talep', b: 'border-rose-300/45', c: 'text-rose-200', tc: 'text-rose-200', sc: 'text-rose-100/80', icon: <Flame className="w-3.5 h-3.5 opacity-80" /> },
              ].map((s) => (
                <div key={s.t} className={`w-32 h-32 bg-[#092927]/85 border ${s.b} rounded-3xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-md`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${s.tc} flex items-center justify-between`}>{s.t} {s.icon}</span>
                  <div><span className={`font-serif text-3xl font-black ${s.c}`}>{s.v}</span><span className={`text-[10px] ${s.sc} block mt-0.5`}>{s.s}</span></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          {notification && (
            <div className="bg-[#fcf9f2] dark:bg-[#0C3533] border border-[#17A2B8]/45 p-4 rounded-3xl flex items-center gap-3 shadow-md">
              <CheckCircle2 className="w-5 h-5 text-[#17A2B8] shrink-0" /><span className="text-xs font-bold">{notification}</span>
            </div>
          )}
          {loadError && (
            <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold">{loadError} — Firestore Rules'ta admin yetkisini kontrol edin.</div>
          )}

          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {statCards.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {statCards.map((s) => (
                    <div
                      key={s.label}
                      onClick={() => setActiveTab(s.tab)}
                      className={`group relative overflow-hidden p-7 rounded-[1.75rem] border shadow-[0_12px_32px_-12px_rgba(12,53,51,0.14)] hover:shadow-[0_16px_36px_-12px_rgba(23,162,184,0.25)] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between space-y-5 ${
                        d
                          ? 'bg-gradient-to-br from-[#0e3f3d] via-[#0C3533] to-[#082423] border-[#17A2B8]/45 text-white'
                          : 'bg-gradient-to-br from-[#f3ecdc] via-[#faf6ed] to-[#efe5d1] border-[#17A2B8]/30 text-[#0C3533]'
                      }`}
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#17A2B8] to-[#0C3533]" />
                      <div className="pointer-events-none absolute -right-3 -bottom-3 opacity-[0.06] text-[#0C3533] dark:text-[#17A2B8] scale-150 transition-transform duration-300 group-hover:scale-[1.65]">
                        {s.icon}
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full border ${
                          d
                            ? 'bg-[#092927]/90 text-cyan-100 border-[#17A2B8]/35'
                            : 'bg-[#fcf9f2]/95 text-[#0C3533] border-[#17A2B8]/25 shadow-2xs'
                        }`}>
                          {s.label}
                        </span>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white border border-[#17A2B8]/50 shadow-sm shrink-0">
                          {s.icon}
                        </div>
                      </div>

                      <div className="relative z-10">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-serif text-4xl font-black tracking-tight">{s.value}</h3>
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                            d
                              ? 'bg-[#17A2B8]/15 text-cyan-200 border-[#17A2B8]/35'
                              : 'bg-[#fcf9f2]/85 text-[#0C3533] border-[#17A2B8]/25'
                          }`}>
                            {s.badge}
                          </span>
                        </div>

                        <div className="h-[1px] w-full bg-gradient-to-r from-[#17A2B8]/40 to-transparent my-3" />

                        <div className="w-full h-1.5 rounded-full bg-[#0C3533]/10 dark:bg-white/10 overflow-hidden mb-2.5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#17A2B8] to-[#0C3533] transition-all duration-500"
                            style={{ width: `${s.ratio}%` }}
                          />
                        </div>

                        <span className="text-[11px] font-extrabold text-[#17A2B8] flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                          <TrendingUp className="w-4 h-4 shrink-0" /> {s.sub}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                <div className={`lg:col-span-2 ${panel} p-6 sm:p-8 space-y-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ceb8] pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-2xl border ${d ? 'bg-amber-950/60 text-amber-300 border-amber-800/40' : 'bg-[#f3ede0] text-[#0C3533] border-[#d9a40b]/35'}`}><Flame className="w-5 h-5" /></div>
                      <div><h3 className="font-serif text-lg font-bold">İnceleme Bekleyen Bağış Talepleri</h3><p className={`text-[11px] ${d ? 'text-slate-400' : 'text-slate-500'}`}>Bağışçılardan gelen ve inceleme bekleyen bağış talepleri.</p></div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setIsItemRequestOpen(true)}
                        className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#efe9da] hover:bg-[#e5decb] text-[#0C3533] border border-[#d8ceb8] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-[#17A2B8]" />
                        <span>Eşya Bağışı İste</span>
                      </button>
                      <button
                        onClick={() => setIsInvoiceRequestOpen(true)}
                        className="px-3.5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#17A2B8] to-[#0C3533] text-white hover:brightness-105 inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#f6d365]" />
                        <span>Fatura Desteği İste</span>
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {pendingCards.slice(0, 4).map((c) => (
                      <div key={c.key} className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${d ? 'bg-[#092927] border-[#145350]' : 'bg-[#f3ede0]/80 border-[#d8ceb8] hover:border-[#17A2B8]/50'}`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#17A2B8] text-white text-[9px] font-black uppercase">Bağış Talebi</span>
                            <span className={`text-xs font-bold ${d ? 'text-[#fde68a]' : 'text-[#17A2B8]'}`}>{c.category}</span>
                          </div>
                          <h4 className="font-serif text-sm font-bold">{c.title}</h4>
                          <span className="text-[11px] text-slate-600 dark:text-slate-400">Bağışçı: <strong>{c.donorName}</strong> ({c.district}/{c.city})</span>
                        </div>
                        <button onClick={() => { setDonationFilterTab('Bekleyen İncelemeler'); setActiveTab('donations'); }} className="px-4 py-2 bg-gradient-to-r from-[#17A2B8] to-[#0C3533] text-white rounded-full text-xs font-bold hover:brightness-105 shrink-0 cursor-pointer shadow-2xs">İncele</button>
                      </div>
                    ))}
                    {pendingCardCount === 0 && <p className="text-xs opacity-60 text-center py-6">İnceleme bekleyen bağış talebi yok.</p>}
                  </div>
                </div>

                <div className={`rounded-[1.75rem] border shadow-[0_10px_30px_-10px_rgba(12,53,51,0.08)] p-6 sm:p-8 space-y-5 ${d ? 'bg-[#0C3533] border-[#17A2B8]/40' : 'bg-[#fcf9f2] border-[#d9a40b]/35'}`}>
                  <div className="flex items-center gap-2.5 pb-4 border-b border-[#d8ceb8]">
                    <div className="p-2.5 bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white rounded-2xl border border-[#d9a40b]/40"><ShieldCheck className="w-5 h-5" /></div>
                    <div>
                      <span className="font-serif text-base font-bold text-[#0C3533] dark:text-white block">Operasyonel Kısayollar</span>
                      <span className={`text-[10px] ${d ? 'text-slate-400' : 'text-slate-500'}`}>Bağış akışı ve hızlı geçişler</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      onClick={() => { setDonationFilterTab('Bekleyen İncelemeler'); setActiveTab('donations'); }}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between group cursor-pointer transition-all ${d ? 'bg-[#092927] hover:bg-[#145350] border-[#145350]' : 'bg-[#f3ede0]/80 hover:bg-[#efe9da] border-[#d8ceb8] hover:border-[#17A2B8]/50'}`}
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="text-xs font-bold">Bekleyen Bağış İncelemeleri</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">{pendingCardCount}</span>
                        <ArrowRight className="w-4 h-4 text-[#17A2B8] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>

                    <button
                      onClick={() => { setDonationFilterTab('Tümü'); setActiveTab('donations'); }}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between group cursor-pointer transition-all ${d ? 'bg-[#092927] hover:bg-[#145350] border-[#145350]' : 'bg-[#f3ede0]/80 hover:bg-[#efe9da] border-[#d8ceb8] hover:border-[#17A2B8]/50'}`}
                    >
                      <div className="flex items-center gap-3">
                        <Receipt className="w-4 h-4 text-[#17A2B8] shrink-0" />
                        <span className="text-xs font-bold">Ödeme Bekleyen İşlemler</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#17A2B8] text-white">{waitingCardCount}</span>
                        <ArrowRight className="w-4 h-4 text-[#17A2B8] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>

                    <button
                      onClick={() => { setDonationFilterTab('Onaylananlar / Ödenenler'); setActiveTab('donations'); }}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between group cursor-pointer transition-all ${d ? 'bg-[#092927] hover:bg-[#145350] border-[#145350]' : 'bg-[#f3ede0]/80 hover:bg-[#efe9da] border-[#d8ceb8] hover:border-[#17A2B8]/50'}`}
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-[#17A2B8] shrink-0" />
                        <span className="text-xs font-bold">Tamamlanan Bağış Kayıtları</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${d ? 'bg-[#0C3533] text-cyan-200 border-[#17A2B8]/40' : 'bg-[#fcf9f2] text-[#0C3533] border-[#d8ceb8]'}`}>{doneCardCount}</span>
                        <ArrowRight className="w-4 h-4 text-[#17A2B8] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab('donors')}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between group cursor-pointer transition-all ${d ? 'bg-[#092927] hover:bg-[#145350] border-[#145350]' : 'bg-[#f3ede0]/80 hover:bg-[#efe9da] border-[#d8ceb8] hover:border-[#17A2B8]/50'}`}
                    >
                      <div className="flex items-center gap-3">
                        <HeartHandshake className="w-4 h-4 text-[#17A2B8] shrink-0" />
                        <span className="text-xs font-bold">Kayıtlı Bağışçılar Listesi</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${d ? 'bg-[#0C3533] text-cyan-200 border-[#17A2B8]/40' : 'bg-[#fcf9f2] text-[#0C3533] border-[#d8ceb8]'}`}>{donors.length}</span>
                        <ArrowRight className="w-4 h-4 text-[#17A2B8] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>
                  </div>

                  <div className={`${miniBox} space-y-3`}>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="opacity-75">Onaylanan Bağış Dağılımı</span>
                      <span className="text-[#17A2B8]">{doneCardCount} Onaylı</span>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex justify-between font-semibold">
                        <span>Eşya Bağışı ({doneListingCount})</span>
                        <span>%{listingRatio}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0C3533]/10 dark:bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-[#17A2B8]" style={{ width: `${listingRatio}%` }} />
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex justify-between font-semibold">
                        <span>Fatura / Destek ({doneInvoiceCount})</span>
                        <span>%{invoiceRatio}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0C3533]/10 dark:bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-[#0C3533] dark:bg-amber-300" style={{ width: `${invoiceRatio}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-[#d8ceb8]">
                    <span className={miniLabel}>Son Tamamlanan Kayıtlar</span>
                    {doneCards.slice(0, 2).map((item) => (
                      <div key={item.key} className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${d ? 'bg-[#092927]/70 border-[#145350]' : 'bg-[#f3ede0]/60 border-[#d8ceb8]'}`}>
                        <span className="font-bold truncate">{item.title}</span>
                        <span className="text-[10px] font-semibold opacity-70 shrink-0">{item.date}</span>
                      </div>
                    ))}
                    {doneCards.length === 0 && (
                      <p className="text-[11px] opacity-60 py-1">Henüz tamamlanan bağış kaydı yok.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TALEPLER */}
          {activeTab === 'requests' && (
            <div className="space-y-6">
              <div className={`${panel} p-6 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                <div className={tabsBox}>
                  {(['Tümü', 'Acil', 'Fatura', 'Eşya', 'Karşılanan'] as const).map((t) => (
                    <button key={t} onClick={() => setRequestFilterTab(t)} className={tabBtn(requestFilterTab === t)}>{t}</button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                  <button
                    onClick={() => setIsItemRequestOpen(true)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold bg-[#efe9da] hover:bg-[#e5decb] text-[#0C3533] border border-[#d8ceb8] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <Package className="w-3.5 h-3.5 text-[#17A2B8]" />
                    <span>Eşya Bağışı İste</span>
                  </button>
                  <button
                    onClick={() => setIsInvoiceRequestOpen(true)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#17A2B8] to-[#0C3533] text-white hover:brightness-105 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-2xs shrink-0"
                  >
                    <Receipt className="w-3.5 h-3.5 text-[#f6d365]" />
                    <span>Fatura Desteği İste</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredRequests.length === 0 ? (
                  <div className={`${panel} p-12 text-center space-y-3 col-span-full`}>
                    <div className="w-12 h-12 bg-[#17A2B8]/15 text-[#17A2B8] rounded-2xl flex items-center justify-center mx-auto"><Search className="w-6 h-6" /></div>
                    <h4 className="font-serif text-sm font-bold">Gösterilecek talep bulunamadı</h4>
                  </div>
                ) : filteredRequests.map((req) => {
                  const activeChosenDonor = selectedFulfillerByReq[req.id] || req.fulfilledBy || req.requestedBy || req.fulfillmentCandidates[0] || '';
                  return (
                  <div key={req.id} className={`${panel} p-7 hover:shadow-md transition-all flex flex-col justify-between space-y-5`}>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${req.status === 'pending_review' ? 'bg-amber-50 text-amber-900 border-amber-300/70' : req.status === 'approved' ? 'bg-[#e6f6f8] text-[#0C3533] border-[#17A2B8]/35' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                          {req.status === 'pending_review' ? 'İnceleme Bekliyor' : req.status === 'approved' ? 'Onaylandı' : 'Reddedildi'}
                        </span>
                        {req.urgency && (
                          <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full border flex items-center gap-1.5 text-white ${req.urgency === 'Acil' ? 'bg-rose-500 border-rose-600' : req.urgency === 'Orta' ? 'bg-amber-500 border-amber-600' : 'bg-[#17A2B8] border-[#117A8B]'}`}>
                            <Flame className="w-3.5 h-3.5" /><span>{req.urgency}</span>
                          </span>
                        )}
                        <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#efe9da] text-[#0C3533] border border-[#d8ceb8]">{req.category}</span>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-base font-bold leading-snug">{req.title}</h3>
                        <p className={`text-xs ${d ? 'text-slate-400' : 'text-slate-600'}`}>
                          <strong>Hak Sahibi:</strong> {req.applicantName} ({req.phone}) • <MapPin className="w-3.5 h-3.5 inline text-[#17A2B8]" /> {req.district} / {req.city}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#d8ceb8] text-xs">
                        <div className={miniBox}><span className={miniLabel}>Hane Kişi Sayısı</span><strong className={miniVal}>{req.householdCount === '-' ? '-' : `${req.householdCount} Kişi`}</strong></div>
                        <div className={miniBox}><span className={miniLabel}>Aylık Hane Geliri</span><strong className={miniVal}>{req.monthlyIncome}</strong></div>
                        <div className={miniBox}><span className={miniLabel}>Destek Tutarı</span><strong className="font-extrabold text-[#17A2B8]">{req.amount > 0 ? `${req.amount} TL` : req.institution}</strong></div>
                        <div className={miniBox}><span className={miniLabel}>Talep Tarihi</span><strong className={miniVal}>{req.date}</strong></div>
                      </div>
                      <div className={`p-3 rounded-2xl border text-xs space-y-2 ${d ? 'bg-[#092927] border-[#17A2B8]/30' : 'bg-[#f3ede0] border-[#d8ceb8]'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0C3533] dark:text-white flex items-center gap-1.5">
                            <HeartHandshake className="w-3.5 h-3.5 text-[#17A2B8]" /> Karşılamak İsteyen Bağışçılar
                          </span>
                          {req.fulfillmentCandidates.length > 1 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">
                              {req.fulfillmentCandidates.length} Bağışçı Çakışması
                            </span>
                          )}
                        </div>
                        {req.fulfillmentCandidates.length > 0 ? (
                          <div className="space-y-1.5">
                            {req.fulfillmentCandidates.map((candUid: string) => {
                              const isSelected = activeChosenDonor === candUid;
                              return (
                                <button
                                  key={candUid}
                                  type="button"
                                  onClick={() => setSelectedFulfillerByReq((prev) => ({ ...prev, [req.id]: candUid }))}
                                  className={`w-full text-left px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                    isSelected
                                      ? 'bg-gradient-to-r from-[#17A2B8]/20 to-[#0C3533]/15 border-[#17A2B8] text-[#0C3533] dark:text-white'
                                      : d
                                        ? 'bg-[#0C3533] border-[#145350] text-slate-200 hover:border-[#17A2B8]/50'
                                        : 'bg-white border-[#dfd6c3] text-slate-700 hover:border-[#17A2B8]/50'
                                  }`}
                                >
                                  <span className="truncate">{userName(candUid)}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${isSelected ? 'bg-[#17A2B8] text-white' : 'bg-[#efe9da] text-slate-600'}`}>
                                    {isSelected ? 'Seçili' : 'Seç'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[11px] opacity-70">Henüz bu talebi karşılamak isteyen bağışçı yok.</p>
                        )}
                      </div>
                      {req.type === 'fatura' && (
                        <div className="p-3 rounded-2xl bg-[#f3ede0] border border-[#d8ceb8] text-xs space-y-2">
                          <div className="font-extrabold text-[#0C3533] flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-[#17A2B8]" /> Yalnızca Vakıf Görünümü (Fatura Detayı)</div>
                          <div><strong className="opacity-70">Kurum / Abone:</strong> {req.institution}</div>
                          <div><strong className="opacity-70">Son Ödeme Tarihi:</strong> {req.dueDate}</div>
                          <div><strong className="opacity-70">Teslimat / Adres:</strong> {req.applicantAddress || '-'}</div>
                          {req.invoicePhoto && <img src={req.invoicePhoto} alt="Fatura" className="w-full h-28 object-cover rounded-xl border border-[#d8ceb8]" />}
                        </div>
                      )}
                    </div>
                    <div className="pt-3 border-t border-[#d8ceb8] mt-auto">
                      {req.status === 'pending_review' ? (
                        <div className="flex items-center gap-2.5">
                          <button onClick={() => handleRejectRequest(req.id)} className={`flex-1 ${rejectBtn}`}><XCircle className="w-4 h-4" /><span>Reddet</span></button>
                          <button onClick={() => handleApproveRequest(req.id, activeChosenDonor)} className={`flex-1 ${okBtn}`}><CheckCircle2 className="w-4 h-4 text-[#f6d365]" /><span>Onayla</span></button>
                        </div>
                      ) : req.status === 'approved' ? (
                        <div className="space-y-2">
                          <span className={doneBox}><CheckCircle2 className="w-4 h-4 text-[#17A2B8]" /> Onaylandı (Bağışçılara Açıldı)</span>
                          {req.fulfillmentCandidates.length > 0 && (
                            <button onClick={() => handleApproveRequest(req.id, activeChosenDonor)} className={`${okBtn} w-full py-2.5`}>
                              <Check className="w-4 h-4 text-[#f6d365]" />
                              <span>Seçili Bağışçıyı Ata ({userName(activeChosenDonor)})</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className={`${doneBox} !text-rose-800 !bg-rose-50 !border-rose-200`}><XCircle className="w-4 h-4 text-rose-700" /> Talep Reddedildi</span>
                      )}
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          )}

          {/* BAĞIŞÇI ONAY & ÖDEMELER */}
          {activeTab === 'donations' && (
            <div className="space-y-6">
              <div className={`${panel} p-6 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                <div className={tabsBox}>
                  {(['Tümü', 'Bekleyen İncelemeler', 'Onaylananlar / Ödenenler'] as const).map((t) => (
                    <button key={t} onClick={() => setDonationFilterTab(t)} className={tabBtn(donationFilterTab === t)}>
                      {t}
                      {t === 'Bekleyen İncelemeler' && <span className="ml-2 bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black">{pendingCardCount}</span>}
                    </button>
                  ))}
                </div>
                <div className={`text-xs font-bold px-4 py-2 rounded-full border ${d ? 'bg-[#092927] border-[#17A2B8]/35' : 'bg-[#f3ede0] border-[#d9a40b]/35 text-slate-700'}`}>
                  Aktif Bağış Kalemi: <span className="text-[#17A2B8] font-black">{filteredCards.length}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredCards.length === 0 ? (
                  <div className={`${panel} p-12 text-center space-y-3 col-span-full`}>
                    <div className="w-12 h-12 bg-[#17A2B8]/15 text-[#17A2B8] rounded-2xl flex items-center justify-center mx-auto"><Search className="w-6 h-6" /></div>
                    <h4 className="font-serif text-sm font-bold">Bu sekmede gösterilecek öğe bulunmuyor.</h4>
                  </div>
                ) : filteredCards.map((c) => {
                  const isListing = c.kind === 'listing';
                  const header = c.stage === 'waiting' || c.stage === 'pending' && !isListing
                    ? 'bg-gradient-to-br from-[#17A2B8] via-[#117A8B] to-[#0C3533] text-white'
                    : 'bg-gradient-to-br from-[#0C3533] via-[#117A8B] to-[#0A2322] text-white';
                  return (
                    <div key={c.key} className={`rounded-[1.75rem] overflow-hidden hover:shadow-md transition-all flex flex-col justify-between border shadow-[0_10px_30px_-10px_rgba(12,53,51,0.08)] ${d ? 'bg-[#0C3533] border-[#17A2B8]/40' : 'bg-[#fcf9f2] border-[#d9a40b]/30'}`}>
                      <div>
                        {c.imageUrl ? (
                          <div className="relative h-48 w-full bg-[#efe9da] overflow-hidden">
                            <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                            <span className="absolute top-3 left-3 bg-[#092927]/80 text-[#f6d365] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">{c.category}</span>
                            <span className="absolute top-3 right-3 bg-[#17A2B8] text-white text-[10px] font-extrabold px-3 py-1 rounded-full">Bağışçı Fotoğrafı</span>
                          </div>
                        ) : (
                          <div className={`p-6 ${header}`}>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-white/15 text-[#f6d365] tracking-wider">{c.category}</span>
                              {isListing ? <Package className="w-6 h-6 text-[#f6d365] opacity-90" /> : <Receipt className="w-6 h-6 text-[#f6d365] opacity-90" />}
                            </div>
                            <div className="mt-6"><span className="font-serif text-2xl font-black text-white">{c.amount > 0 ? `${c.amount} TL` : 'Bağış Desteği'}</span></div>
                          </div>
                        )}
                        <div className="p-7 space-y-4">
                          <div className={`flex items-center justify-between text-xs font-semibold ${d ? 'text-slate-400' : 'text-slate-500'}`}>
                            <span>{c.date}</span><span className="font-bold text-[#17A2B8]">{c.district} / {c.city}</span>
                          </div>
                          <h3 className="font-serif text-base font-bold leading-snug">{c.title}</h3>
                          <p className={`text-xs leading-relaxed font-medium ${d ? 'text-slate-300' : 'text-slate-600'}`}>{c.description}</p>
                          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#d8ceb8]">
                            <div className={miniBox}><span className={miniLabel}>{isListing ? 'Eşyayı Ekleyen Bağışçı' : 'Ödemeyi Yapacak Hayırsever'}</span><strong className={`${miniVal} text-xs truncate block mt-0.5`}>{c.donorName}</strong></div>
                            <div className={miniBox}><span className={miniLabel}>{isListing ? 'İletişim / Tel' : 'Fatura Tutarı'}</span><strong className="text-xs text-[#17A2B8] font-extrabold block mt-0.5">{isListing ? c.donorPhone : `${c.amount} TL`}</strong></div>
                          </div>
                        </div>
                      </div>

                      <div className="p-7 pt-0 mt-auto">
                        {c.stage === 'pending' ? (
                          <div className="space-y-2.5">
                            <button onClick={() => (isListing ? approveListing(c.id) : approveInvoicePayment(c.id))} className={`${okBtn} w-full py-3.5`}>
                              <Check className="w-4 h-4 text-[#f6d365]" /><span>{isListing ? 'Bağış Eşyasını Onayla ve Vitrine Çıkar' : 'Ödeme İsteğini Onayla'}</span>
                            </button>
                            <button onClick={() => (isListing ? rejectListing(c.id) : rejectInvoicePayment(c.id))} className={`${rejectBtn} w-full`}>
                              <X className="w-4 h-4" /><span>{isListing ? 'Bu Bağışı Reddet' : 'İsteği Reddet'}</span>
                            </button>
                          </div>
                        ) : c.stage === 'waiting' ? (
                          <div className="space-y-3">
                            <div className={`text-[11px] font-bold border py-3.5 px-4 rounded-2xl text-center flex items-center justify-center gap-2 ${d ? 'text-amber-300 bg-amber-950/60 border-amber-800' : 'text-amber-900 bg-amber-50 border-amber-300/70'}`}>
                              <Clock className="w-4 h-4 text-amber-600 animate-spin" /> Ödeme Bekliyor (Bağışçı İşlemi)
                            </div>
                            <button onClick={() => markPaid(c)} className="w-full py-2.5 bg-[#17A2B8] hover:bg-[#117A8B] text-white rounded-full text-xs font-bold cursor-pointer">
                              Ödeme Alındı Olarak İşaretle
                            </button>
                          </div>
                        ) : (
                          <div className={`text-[11px] font-bold border py-3.5 px-4 rounded-full text-center flex items-center justify-center gap-2 ${d ? 'text-[#17A2B8] bg-[#092927] border-[#17A2B8]/40' : 'text-[#0C3533] bg-[#e6f6f8] border-[#17A2B8]/35'}`}>
                            <CheckCircle2 className="w-4 h-4 text-[#17A2B8]" /> {isListing ? 'Onaylandı & Vitrinde Yayınlandı' : 'Ödeme Tamamlandı'}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* BAĞIŞÇILAR */}
          {activeTab === 'donors' && (
            <div className={`${panel} overflow-hidden`}>
              <div className={`p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-[#d8ceb8] ${d ? 'bg-[#092927]' : 'bg-[#f3ede0]'}`}>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-serif text-lg font-bold">Kayıtlı Bağışçılar Havuzu Listesi</h3>
                    <span className="text-xs font-black bg-[#0C3533] text-white px-3 py-1 rounded-full">{filteredDonors.length} Bağışçı</span>
                  </div>
                  <p className={`text-xs mt-1 font-medium ${d ? 'text-slate-400' : 'text-slate-600'}`}>Sisteme kayıtlı hayırsever bağışçılarımız.</p>
                </div>
                <div className="relative sm:w-72">
                  <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="İsim veya T.C. ile ara..." value={donorSearch} onChange={(e) => setDonorSearch(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className={`font-bold border-b border-[#d8ceb8] tracking-wider ${d ? 'bg-[#092927] text-slate-300' : 'bg-[#efe9da]/70 text-[#0C3533]'}`}>
                      <th className={th}>Tam Adı Soyadı</th><th className={th}>T.C. Kimlik No</th><th className={th}>Telefon</th><th className={th}>E-Posta</th><th className={th}>Adres / Lokasyon</th><th className={th}>Kayıt Tarihi</th><th className={th}>Durumu</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-medium align-middle ${d ? 'divide-[#145350] text-slate-200' : 'divide-[#d8ceb8]/70 text-slate-700'}`}>
                    {filteredDonors.length === 0 ? (
                      <tr><td colSpan={7} className="py-12 text-center font-bold opacity-60">Bağışçı bulunamadı.</td></tr>
                    ) : filteredDonors.map((x) => (
                      <tr key={x.id} className="hover:bg-[#f3ede0]/50 transition-colors">
                        <td className={`${th} font-extrabold whitespace-nowrap`}>{x.fullName}</td>
                        <td className={`${th} font-mono font-bold whitespace-nowrap`}>{x.identityNo}</td>
                        <td className={`${th} font-bold whitespace-nowrap`}><span className="inline-flex items-center gap-1.5"><Phone className="w-4 h-4 text-[#17A2B8]" /> {x.phone}</span></td>
                        <td className={`${th} whitespace-nowrap`}><span className="inline-flex items-center gap-1.5"><Mail className="w-4 h-4 text-[#17A2B8]" /> {x.email}</span></td>
                        <td className={`${th} max-w-xs truncate`} title={x.address}><span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#17A2B8] shrink-0" /> {x.address}</span></td>
                        <td className={`${th} whitespace-nowrap opacity-75`}>{x.date}</td>
                        <td className={`${th} whitespace-nowrap`}><span className="inline-block px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-[#e6f6f8] text-[#0C3533] border-[#17A2B8]/35">{x.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Eşya Bağışı İste Modalı */}
      {isItemRequestOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`${panel} w-full max-w-lg p-6 sm:p-7 space-y-5`}>
            <div className="flex items-center justify-between border-b border-[#d8ceb8] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold">Eşya Bağışı İste</h3>
                  <p className="text-[11px] opacity-70">Hak sahibi taleplerinde yayınlanacak eşya talebi oluşturun.</p>
                </div>
              </div>
              <button onClick={() => setIsItemRequestOpen(false)} className="p-2 rounded-xl bg-[#efe9da] text-slate-700 hover:bg-[#e5decb] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateItemRequest} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold block">Eşya Türü</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Battaniye"
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Adet</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
              </div>

              {renderUrgencySelector(itemUrgency, setItemUrgency)}

              <div className="space-y-1">
                <label className="font-bold block">Açıklama</label>
                <textarea
                  rows={3}
                  placeholder="Eşya hakkında kısa açıklama..."
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className={modalInputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#17A2B8]" />
                  <span>Vakıf Konumu</span>
                </label>
                <input
                  type="text"
                  required
                  value={itemLocation}
                  onChange={(e) => setItemLocation(e.target.value)}
                  className={modalInputCls}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#d8ceb8]">
                <button
                  type="button"
                  onClick={() => setIsItemRequestOpen(false)}
                  className={rejectBtn}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submittingItemRequest}
                  className={okBtn}
                >
                  {submittingItemRequest ? 'Kaydediliyor...' : 'Eşya Bağışı Talebi Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fatura Desteği İste Modalı */}
      {isInvoiceRequestOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`${panel} w-full max-w-lg p-6 sm:p-7 space-y-5`}>
            <div className="flex items-center justify-between border-b border-[#d8ceb8] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-gradient-to-br from-[#17A2B8] to-[#0C3533] text-white">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold">Fatura Desteği İste</h3>
                  <p className="text-[11px] opacity-70">Fatura türü, tutarı ve detaylarını girerek destek talebi açın.</p>
                </div>
              </div>
              <button onClick={() => setIsInvoiceRequestOpen(false)} className="p-2 rounded-xl bg-[#efe9da] text-slate-700 hover:bg-[#e5decb] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceRequest} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Fatura Türü</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Doğalgaz Faturası"
                    value={invoiceType}
                    onChange={(e) => setInvoiceType(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Fatura Tutarı (TL)</label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    placeholder="Örn: 1450"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
              </div>

              {renderUrgencySelector(invoiceUrgency, setInvoiceUrgency)}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Kurum / Abone Bilgisi</label>
                  <input
                    type="text"
                    placeholder="Örn: İGDAŞ / Abone No"
                    value={invoiceInstitution}
                    onChange={(e) => setInvoiceInstitution(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Son Ödeme Tarihi</label>
                  <input
                    type="text"
                    placeholder="Örn: 15.12.2026"
                    value={invoiceDueDate}
                    onChange={(e) => setInvoiceDueDate(e.target.value)}
                    className={modalInputCls}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold block">Fatura Bilgileri / Açıklama</label>
                <textarea
                  rows={3}
                  placeholder="Fatura dönemi, hane durumu veya ek notlar..."
                  value={invoiceDescription}
                  onChange={(e) => setInvoiceDescription(e.target.value)}
                  className={modalInputCls}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#d8ceb8]">
                <button
                  type="button"
                  onClick={() => setIsInvoiceRequestOpen(false)}
                  className={rejectBtn}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submittingInvoiceRequest}
                  className={okBtn}
                >
                  {submittingInvoiceRequest ? 'Kaydediliyor...' : 'Fatura Desteği Talebi Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-[#092927] text-cyan-100/75 py-12 px-6 sm:px-12 lg:px-20 mt-20 border-t border-[#17A2B8]/35">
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