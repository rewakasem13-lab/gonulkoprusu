'use client';

import React, { useState } from 'react';
import { 
  Building2, Heart, ShieldCheck, FileText, Package, 
  Check, X, Search, Filter, UserCheck, AlertTriangle, 
  TrendingUp, Users, FileSpreadsheet, Eye, MoreVertical, 
  Menu, LogOut, CheckCircle2, Clock, Calendar, ArrowUpRight,
  Bell, CheckCircle, XCircle, Info, FileSearch, Layers,
  Flame, MapPin, Radio, Compass, Baby, Download, History, MessageSquare, Send, FileCheck, UserPlus, Trash2, Printer, ArrowRight, User
} from 'lucide-react';

export default function MultiScreenApp() {
  // Uygulama İçi Rol / Ekran Yönetimi ('home' | 'login' | 'register' | 'admin' | 'needy' | 'donor')
  const [activeScreen, setActiveScreen] = useState<'home' | 'login' | 'register' | 'admin' | 'needy' | 'donor'>('home');

  // Ortak Veri Tabanı Simülasyonu
  const [applicants, setApplicants] = useState([
    {
      id: 'APP-2026-01',
      fullName: 'Fatma Demir',
      tcNo: '12345678901',
      district: 'Sancaktepe / İstanbul',
      phone: '+90 532 111 22 33',
      familyMembers: 5,
      monthlyIncome: '4,500 TL',
      status: 'pending', // 'pending' | 'approved'
      supportTypes: ['Doğalgaz Faturası', 'Çocuk Giyim'],
      appliedDate: '15.10.2026 14:20',
      details: {
        address: 'Fatih Mah. Gül Sok. No: 12/4 Sancaktepe',
        disabilityStatus: 'Var (%40 Yetim Çocuk Var)',
        housingType: 'Kiracı (3,000 TL)',
        explanation: 'Eşimi kaybettim, 3 çocukla kiradayım. Kış öncesi doğalgaz ve giyim desteğine ihtiyacımız var.'
      }
    }
  ]);

  const [pendingItems, setPendingItems] = useState([
    {
      id: 101,
      invoiceId: 'INV-2026-88',
      source: 'needy',
      type: 'fatura',
      applicant: 'Fatma D. (Sancaktepe - Hak Sahibi)',
      phone: '+90 532 *** ** 12',
      title: 'Ekim Ayı Doğalgaz Faturası',
      category: 'Doğalgaz Faturası',
      institution: 'İGDÂŞ',
      amount: 820,
      urgency: 'critical',
      urgencyText: '🔴 Çok Acil (Tüm Faturalar Kırmızı)',
      riskScore: 98,
      fieldNote: 'Saha Uzmanı Ahmet T.: Evde 3 yetim çocuk var.',
      description: 'Kesinti ihbarnamesi geldi, ödenmezse gaz kesilecek.',
      date: '15.10.2026 14:20'
    }
  ]);

  const [auditLogs, setAuditLogs] = useState([
    { id: 1, time: '15.10.2026 14:05', user: 'Süper Admin (Ahmet Y.)', action: 'Hak Sahibi Tescili Onaylandı', target: 'Meryem S. (Esenyurt)' }
  ]);

  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);

  // Form Kayıt State'leri (İhtiyaç Sahibi Kayıt Formu)
  const [regForm, setRegForm] = useState({
    fullName: '',
    tcNo: '',
    phone: '',
    district: 'Sancaktepe / İstanbul',
    familyMembers: '3',
    monthlyIncome: '',
    housingType: 'Kiracı',
    supportType: 'Doğalgaz Faturası',
    explanation: ''
  });

  const showToast = (text: string, type: 'success' | 'error' | 'warning') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.fullName || !regForm.tcNo || !regForm.phone) {
      showToast('Lütfen zorunlu alanları doldurun.', 'error');
      return;
    }

    const newApp = {
      id: `APP-2026-${Date.now().toString().slice(-2)}`,
      fullName: regForm.fullName,
      tcNo: regForm.tcNo,
      district: regForm.district,
      phone: regForm.phone,
      familyMembers: Number(regForm.familyMembers),
      monthlyIncome: regForm.monthlyIncome ? `${regForm.monthlyIncome} TL` : '0 TL',
      status: 'pending',
      supportTypes: [regForm.supportType],
      appliedDate: new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }),
      details: {
        address: regForm.district,
        disabilityStatus: 'Beyan Edildi',
        housingType: regForm.housingType,
        explanation: regForm.explanation || 'Ek açıklama girilmedi.'
      }
    };

    setApplicants([newApp, ...applicants]);
    showToast('Başvuru formunuz başarıyla Vakıf Kuruluna iletildi. Onay bekleniyor.', 'success');
    setActiveScreen('login');
  };

  const printApplicantFormPDF = (applicant: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Başvuru Formu - ${applicant.fullName}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; border-bottom: 2px solid #047857; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { margin: 0; color: #047857; font-size: 22px; }
            .header p { margin: 5px 0 0 0; color: #d97706; font-size: 14px; font-weight: bold; }
            .section { margin-bottom: 25px; }
            .section-title { font-size: 14px; font-weight: bold; background-color: #f1f5f9; padding: 8px 12px; border-left: 4px solid #047857; margin-bottom: 12px; }
            .row { display: flex; margin-bottom: 8px; font-size: 13px; }
            .label { font-weight: bold; width: 180px; color: #64748b; }
            .value { font-weight: 600; color: #0f172a; flex: 1; }
            .box { background: #fafafa; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; font-size: 13px; font-style: italic; }
            .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>AZİZ MAHMUD HÜDAYİ VAKFI</h1>
            <p>SOSYAL YARDIM & HAK SAHİBİ BEYAN FORMU</p>
          </div>
          <div class="section">
            <div class="section-title">1. KİŞİSEL BİLGİLER</div>
            <div class="row"><div class="label">Başvuru Sahibi:</div><div class="value">${applicant.fullName}</div></div>
            <div class="row"><div class="label">T.C. Kimlik No:</div><div class="value">${applicant.tcNo}</div></div>
            <div class="row"><div class="label">Telefon:</div><div class="value">${applicant.phone}</div></div>
            <div class="row"><div class="label">İlçe:</div><div class="value">${applicant.district}</div></div>
          </div>
          <div class="section">
            <div class="section-title">2. SOSYO-EKONOMİK DURUM</div>
            <div class="row"><div class="label">Hane Halkı Sayısı:</div><div class="value">${applicant.familyMembers} Kişi</div></div>
            <div class="row"><div class="label">Aylık Gelir:</div><div class="value">${applicant.monthlyIncome}</div></div>
            <div class="row"><div class="label">Talep Türü:</div><div class="value">${applicant.supportTypes.join(', ')}</div></div>
          </div>
          <div class="section">
            <div class="section-title">3. BEYAN AÇIKLAMASI</div>
            <div class="box">"${applicant.details.explanation}"</div>
          </div>
          <div class="footer">Aziz Mahmud Hüdayi Vakfı Resmi Evrak Sistemidir.</div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 relative font-sans">
      
      {/* TOAST BİLDİRİMİ */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 max-w-md w-full animate-in slide-in-from-top duration-300">
          <div className={`p-4 rounded-2xl shadow-2xl border flex items-center gap-3 ${
            toastMessage.type === 'success' ? 'bg-emerald-900 text-white border-emerald-700' : 'bg-rose-900 text-white border-rose-700'
          }`}>
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <p className="text-xs font-medium">{toastMessage.text}</p>
          </div>
        </div>
      )}

      {/* ================= 1. ANA GİRİŞ SEÇİM EKRANI (HOME) ================= */}
      {activeScreen === 'home' && (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
          <div className="max-w-4xl w-full text-center space-y-8">
            <div className="space-y-3">
              <div className="w-16 h-16 bg-emerald-800 border-2 border-amber-400 rounded-3xl flex items-center justify-center text-amber-400 font-black text-2xl mx-auto shadow-2xl">
                HV
              </div>
              <span className="text-amber-400 font-black text-xs tracking-widest uppercase block">
                AZİZ MAHMUD HÜDAYİ VAKFI
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Gönül Köprüsü Sosyal Yardımlaşma Platformu
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto">
                İhtiyaç sahipleri, bağışçılar ve vakıf yöneticileri için geliştirilmiş tam entegre kurumsal yönetim sistemi. Lütfen giriş yapacağınız rolü seçin:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto pt-4">
              
              <div 
                onClick={() => setActiveScreen('register')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-white cursor-pointer transition-all hover:scale-105 space-y-3 group text-center"
              >
                <div className="w-12 h-12 bg-amber-400 text-slate-900 rounded-2xl flex items-center justify-center mx-auto font-black shadow-lg">
                  <UserPlus className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-base">İhtiyaç Sahibiyim</h3>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Yardım almak için başvuru formu doldurun, evraklarınızı iletin.
                </p>
                <span className="text-amber-400 text-xs font-bold inline-flex items-center gap-1 group-hover:underline">
                  Kayıt Ol / Başvur <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div 
                onClick={() => setActiveScreen('donor')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-white cursor-pointer transition-all hover:scale-105 space-y-3 group text-center"
              >
                <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center mx-auto font-black shadow-lg">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-base">Bağışçıyım</h3>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Acil faturaları görün, zekat veya bağış desteği sağlayın.
                </p>
                <span className="text-emerald-400 text-xs font-bold inline-flex items-center gap-1 group-hover:underline">
                  Bağış Paneli <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div 
                onClick={() => setActiveScreen('admin')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-white cursor-pointer transition-all hover:scale-105 space-y-3 group text-center"
              >
                <div className="w-12 h-12 bg-slate-800 border border-slate-700 text-amber-400 rounded-2xl flex items-center justify-center mx-auto font-black shadow-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-base">Vakıf Yöneticisi</h3>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Formları inceleyin, PDF indirip tescil onaylayın, SMS gönderin.
                </p>
                <span className="text-amber-400 text-xs font-bold inline-flex items-center gap-1 group-hover:underline">
                  Yönetim Masası <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ================= 2. İHTİYAÇ SAHİBİ KAYIT & FORM EKRANI ================= */}
      {activeScreen === 'register' && (
        <div className="min-h-screen py-12 px-4 flex items-center justify-center">
          <div className="max-w-xl w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-2.5 py-1 rounded-md">
                  Vakıf Kayıt Portalı
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-1">İhtiyaç Sahibi Başvuru Formu</h2>
              </div>
              <button onClick={() => setActiveScreen('home')} className="text-xs font-bold text-slate-500 hover:text-slate-900">
                ← Ana Menü
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ad Soyad *</label>
                  <input 
                    type="text" 
                    required
                    value={regForm.fullName}
                    onChange={e => setRegForm({...regForm, fullName: e.target.value})}
                    placeholder="Örn: Ayşe Kaya"
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">T.C. Kimlik No *</label>
                  <input 
                    type="text" 
                    required
                    maxLength={11}
                    value={regForm.tcNo}
                    onChange={e => setRegForm({...regForm, tcNo: e.target.value})}
                    placeholder="11 haneli T.C."
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cep Telefonu *</label>
                  <input 
                    type="text" 
                    required
                    value={regForm.phone}
                    onChange={e => setRegForm({...regForm, phone: e.target.value})}
                    placeholder="05XX XXX XX XX"
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">İlçe / Bölge</label>
                  <select 
                    value={regForm.district}
                    onChange={e => setRegForm({...regForm, district: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none bg-white"
                  >
                    <option>Sancaktepe / İstanbul</option>
                    <option>Sultanbeyli / İstanbul</option>
                    <option>Esenyurt / İstanbul</option>
                    <option>Ümraniye / İstanbul</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hane Halkı Sayısı</label>
                  <input 
                    type="number" 
                    value={regForm.familyMembers}
                    onChange={e => setRegForm({...regForm, familyMembers: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Aylık Toplam Gelir</label>
                  <input 
                    type="text" 
                    value={regForm.monthlyIncome}
                    onChange={e => setRegForm({...regForm, monthlyIncome: e.target.value})}
                    placeholder="Örn: 3000"
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Talep Edilen Destek Türü</label>
                <select 
                  value={regForm.supportType}
                  onChange={e => setRegForm({...regForm, supportType: e.target.value})}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none bg-white"
                >
                  <option>Doğalgaz Faturası Desteği</option>
                  <option>Elektrik Faturası Desteği</option>
                  <option>Bebek Beşiği / Mama</option>
                  <option>Öğrenci Çalışma Masası / Baza</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Özel Durum / Beyan Açıklaması</label>
                <textarea 
                  rows={3}
                  value={regForm.explanation}
                  onChange={e => setRegForm({...regForm, explanation: e.target.value})}
                  placeholder="Lütfen durumunuzu kısaca açıklayın..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Başvuru Formunu Vakfa Gönder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= 3. BAĞIŞÇI EKRANI (DONOR) ================= */}
      {activeScreen === 'donor' && (
        <div className="min-h-screen py-12 px-4 max-w-4xl mx-auto space-y-6">
          <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl flex items-center justify-between">
            <div>
              <span className="bg-emerald-800 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">
                Bağışçı Paneli
              </span>
              <h2 className="text-2xl font-black mt-1">Acil Destek Bekleyen Faturalar</h2>
              <p className="text-emerald-200 text-xs mt-1">İhtiyaç sahiplerinin onaylanmış faturalarını inceleyip doğrudan ödeme yapabilirsiniz.</p>
            </div>
            <button onClick={() => setActiveScreen('home')} className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-xl">
              ← Ana Menü
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full uppercase">
                  🔴 Çok Acil (Gaz Kesinti İhbarnamesi)
                </span>
                <h4 className="font-extrabold text-sm text-slate-900 mt-1">Fatma D. - Sancaktepe (İGDÂŞ Doğalgaz Faturası)</h4>
                <p className="text-xs text-slate-500">Tutar: 820 TL • Evde 3 yetim çocuk bulunuyor.</p>
              </div>
              <button 
                onClick={() => showToast('Fatura ödeme talebiniz alındı! Yönetici onayından sonra teşekkür SMS’i gönderilecektir.', 'success')}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm cursor-pointer"
              >
                Bu Faturayı Öde (820 TL)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. VAKIF YÖNETİM MASASI (ADMIN - GELİŞTİRDİĞİMİZ EKRAN) ================= */}
      {activeScreen === 'admin' && (
        <div className="space-y-6 pb-12">
          
          {/* ÜST NAVBAR */}
          <header className="bg-slate-900 text-white border-b border-slate-800 shadow-md">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-800 border-2 border-amber-400 rounded-xl flex items-center justify-center text-amber-400 font-black text-sm">
                  HV
                </div>
                <div>
                  <span className="font-black text-xs tracking-wider text-amber-400 block uppercase leading-none">
                    AZİZ MAHMUD HÜDAYİ VAKFI
                  </span>
                  <span className="text-[10px] text-slate-300 font-bold uppercase">
                    Yönetim Masası & Hak Sahibi Tescili
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setActiveScreen('home')} 
                className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-4 py-2 rounded-xl border border-slate-700 cursor-pointer"
              >
                ← Ana Menüye Dön
              </button>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-6 space-y-6">
            
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md uppercase">
                  Evrak Kontrol Masası
                </span>
                <h2 className="text-lg font-black text-slate-900 mt-1">İhtiyaç Sahibi Başvuru Formları ({applicants.length})</h2>
                <p className="text-xs text-slate-500">Vatandaşların doldurduğu formları PDF olarak inceleyebilir, tescil edebilir veya silebilirsiniz.</p>
              </div>
            </div>

            <div className="space-y-4">
              {applicants.map(app => (
                <div key={app.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl font-bold ${
                      app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                    }`}>
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-slate-900">{app.fullName}</h4>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                        }`}>
                          {app.status === 'approved' ? 'Hak Sahibi Tescilli' : 'Onay Bekliyor'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {app.district} • Gelir: {app.monthlyIncome} • {app.familyMembers} Kişilik Aile
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => printApplicantFormPDF(app)}
                      className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-600" />
                      <span>PDF Yazdır</span>
                    </button>

                    {app.status === 'pending' && (
                      <button 
                        onClick={() => {
                          setApplicants(applicants.map(a => a.id === app.id ? {...a, status: 'approved'} : a));
                          showToast(`${app.fullName} kaydı ONAYLANDI.`, 'success');
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-sm"
                      >
                        Tescil Et
                      </button>
                    )}

                    <button 
                      onClick={() => {
                        setApplicants(applicants.filter(a => a.id !== app.id));
                        showToast('Başvuru silindi.', 'error');
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold p-2 rounded-xl cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </main>
        </div>
      )}

    </div>
  );
}