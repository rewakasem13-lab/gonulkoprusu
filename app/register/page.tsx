'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import PasswordInput from '../lib/PasswordInput';
import { auth, db } from '../lib/firebase';
import {
  CheckCircle2,
  AlertCircle,
  User,
  CreditCard,
  Phone,
  Calendar,
  Mail,
  Lock,
  MapPin,
  Building2,
  Home,
  Heart,
  HeartHandshake,
  BookOpen,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';

const CITIES = [
  'Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya','Ardahan','Artvin',
  'Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa',
  'Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum',
  'Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkâri','Hatay','Iğdır','Isparta','İstanbul','İzmir',
  'Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kilis','Kırıkkale','Kırklareli',
  'Kırşehir','Kocaeli','Konya','Kütahya','Malatya','Manisa','Mardin','Mersin','Muğla','Muş','Nevşehir',
  'Niğde','Ordu','Osmaniye','Rize','Sakarya','Samsun','Siirt','Sinop','Sivas','Şanlıurfa','Şırnak',
  'Tekirdağ','Tokat','Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak',
];

const inputClass =
  'w-full border border-[#d8ceb8] bg-white/90 rounded-2xl py-3 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 shadow-2xs transition-all focus:outline-none focus:border-[#0b1f3a] focus:ring-4 focus:ring-[#0b1f3a]/10';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [tcNo, setTcNo] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [selectedCity, setSelectedCity] = useState('İstanbul');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (tcNo.length !== 11) {
      setErrorMsg('Hata: T.C. Kimlik Numarası eksiksiz 11 haneli olmalıdır.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Hata: Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;

      // Firestore 'users' koleksiyonuna bağışçı olarak kaydet
      const baseData = {
        role: 'donor',
        fullName,
        identityNo: tcNo,
        tcNo,
        phone,
        age,
        email,
        city: selectedCity,
        district: selectedDistrict,
        address: fullAddress,
        approvalStatus: 'approved',
        status: 'active',
        reportUrl: '',
        reportName: '',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', uid), baseData);

      await signOut(auth);

      setIsSubmitted(true);
      setSuccessMsg('Bağışçı kaydınız oluşturuldu! Şimdi giriş yapabilirsiniz.');
    } catch (err: any) {
      console.error(err);
      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'Bu e-posta ile zaten bir hesap var.',
        'auth/invalid-email': 'Geçersiz e-posta adresi.',
        'auth/weak-password': 'Şifre çok zayıf (en az 6 karakter).',
      };
      setErrorMsg(messages[err.code] || 'Kayıt sırasında bir hata oluştu: ' + (err.message || err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[#f3efe6]">
      <div className="w-full max-w-6xl bg-[#fcf9f2] rounded-[2.25rem] shadow-[0_25px_70px_-15px_rgba(11,31,58,0.22)] border border-[#d9a40b]/35 overflow-hidden grid md:grid-cols-12">
        {/* Sol Panel - Gün Batımı İstanbul Boğazı & Kız Kulesi Manzarası + Lacivert Cam Kartlar */}
        <div className="hidden md:flex md:col-span-4 flex-col justify-between p-8 text-white relative overflow-hidden bg-[#0b1f3a]">
          {/* Arka Plan Boğaz & Kız Kulesi Görseli */}
          <img
            src="https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=1200&q=80"
            alt="İstanbul Boğazı ve Kız Kulesi Gün Batımı"
            className="absolute inset-0 w-full h-full object-cover object-center scale-105 opacity-75"
          />

          {/* Kurumsal Lacivert & Altın Atmosferik Geçiş Katmanları */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#08172b]/90 via-[#0f294a]/45 to-[#061120]/95" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#08172b]/75 via-transparent to-[#d9a40b]/25" />

          {/* Üst Amblem ve Vakıf Başlığı */}
          <div className="relative z-10 flex flex-col items-center text-center pt-2">
            <div className="font-serif font-black text-3xl tracking-widest text-[#f6d365] drop-shadow-sm">
              HV
            </div>
            <BookOpen className="w-6 h-6 text-[#f6d365] my-1.5 opacity-90" />
            <h2 className="font-serif font-bold tracking-[0.14em] text-sm text-[#fff3c4] uppercase drop-shadow-xs">
              AZİZ MAHMUD HÜDAYİ VAKFI
            </h2>
            <div className="flex items-center gap-2.5 mt-1.5 w-full justify-center">
              <span className="h-[1px] w-7 bg-[#f6d365]/60" />
              <span className="text-[10px] tracking-[0.22em] text-[#fde68a] uppercase font-semibold">
                GÖNÜL KÖPRÜSÜ
              </span>
              <span className="h-[1px] w-7 bg-[#f6d365]/60" />
            </div>
          </div>

          {/* Alt Kısım Cam Efektli (Glassmorphism) Güven Kartları */}
          <div className="relative z-10 space-y-3 mt-auto pt-16">
            <div className="bg-[#08172b]/70 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between gap-2.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#fde68a] bg-[#d9a40b]/25 border border-[#f6d365]/30 px-2.5 py-0.5 rounded-full">
                    <Heart className="w-3 h-3 fill-[#f6d365] text-[#f6d365]" /> Vakıf Bağışçı Portalı
                  </span>
                  <div className="text-2xl font-black text-white tracking-tight mt-2">100K+</div>
                  <p className="text-[11px] text-sky-100/90 leading-snug mt-0.5">
                    Vakıf güvencesiyle desteklenen hane ve gönül köprüsü
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-white/5 border border-[#f6d365]/30 flex items-center justify-center shrink-0 text-[#fde68a]">
                  <HeartHandshake className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="bg-[#08172b]/75 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#d9a40b]/25 border border-[#f6d365]/50 flex items-center justify-center shrink-0 text-[#fde68a] mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#fff3c4]">Şeffaf &amp; Güvenli Bağış</h3>
                <p className="text-[11px] text-sky-100/85 leading-relaxed mt-0.5">
                  Katkılarınız doğrudan doğrulanmış ihtiyaç sahiplerine ulaştırılır ve her aşaması takip edilir.
                </p>
              </div>
            </div>

            <div className="text-center pt-2">
              <span className="text-[10px] text-sky-100/75">
                © 2026 Aziz Mahmud Hüdayi Vakfı • Gönül Köprüsü
              </span>
            </div>
          </div>
        </div>

        {/* Sağ Panel - Krem Zemin, Altın Çerçeve & Geniş Kayıt Formu */}
        <div className="md:col-span-8 p-4 sm:p-6 relative flex flex-col justify-center bg-gradient-to-br from-[#fcf9f2] via-[#f8f3e6] to-[#f2ead8]">
          {/* Arka Plan Dekoratif Zarif Boğaz / Köprü Kemeri Silüeti (SVG Watermark) */}
          <svg
            viewBox="0 0 420 180"
            className="absolute bottom-0 right-0 w-72 sm:w-96 text-[#c9b486]/20 pointer-events-none select-none"
            fill="currentColor"
          >
            <path d="M0 180v-25c45-55 115-85 210-85s165 30 210 85v25h-22c-38-45-102-70-188-70S60 135 22 180H0zm120 0v-62h12v62h-12zm84 0v-74h12v74h-12zm84 0v-62h12v62h-12z" />
          </svg>

          {/* İç Altın-Lacivert Zarif Çerçeve */}
          <div className="relative z-10 border border-[#d9a40b]/35 rounded-[1.75rem] bg-white/55 backdrop-blur-xs p-6 sm:p-9 lg:px-12 max-h-screen overflow-y-auto">
            {/* Üst Hap (Pill) Sekme Geçişi */}
            <div className="flex justify-end sm:justify-center mb-5">
              <div className="inline-flex items-center bg-[#efe9da] p-1 rounded-full border border-[#d9a40b]/30 shadow-2xs">
                <Link
                  href="/login"
                  className="px-7 py-2 rounded-full text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Giriş Yap
                </Link>
                <span className="px-7 py-2 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#0f294a] to-[#08172b] text-white shadow-xs">
                  Kayıt Ol
                </span>
              </div>
            </div>

            {isSubmitted ? (
              <div className="text-center space-y-4 py-12 bg-white/80 rounded-3xl border border-[#d9a40b]/30 p-8 shadow-xs">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-slate-900">Kaydınız Tamamlandı</h2>
                <p className="font-medium text-slate-600 text-xs max-w-sm mx-auto leading-relaxed">
                  {successMsg}
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0f294a] to-[#08172b] hover:from-[#153661] hover:to-[#0c213d] text-white text-xs font-bold px-8 py-3.5 rounded-full shadow-sm transition-all"
                >
                  Giriş Sayfasına Git <ArrowRight className="w-4 h-4 text-[#f6d365]" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
                <div className="text-center mb-5">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b1f3a] tracking-tight">
                    Bağışçı Hesabı Oluşturun
                  </h1>
                  <p className="text-slate-600 mt-1 text-xs font-medium">
                    Bilgilerinizi girin, hemen bağış yapmaya başlayın.
                  </p>

                  {/* İnce Altın Kalp Ayırıcı */}
                  <div className="flex items-center justify-center gap-3 mt-3.5">
                    <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#d9a40b]/70" />
                    <Heart className="w-3.5 h-3.5 text-[#b8860b]" />
                    <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#d9a40b]/70" />
                  </div>
                </div>

                {/* Ad Soyad & T.C. Kimlik */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      Adınız Soyadınız <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        className={inputClass}
                        placeholder="Örn: Fatma Demir"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value.replace(/[0-9]/g, ''))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      T.C. Kimlik No (11 Rakam) <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        className={inputClass}
                        placeholder="11 haneli T.C."
                        maxLength={11}
                        value={tcNo}
                        onChange={(e) => setTcNo(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                  </div>
                </div>

                {/* Telefon & Yaş */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      Telefon Numarası <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        className={inputClass}
                        placeholder="05XX XXX XX XX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      Yaşınız <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        className={inputClass}
                        placeholder="Örn: 42"
                        maxLength={3}
                        value={age}
                        onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                  </div>
                </div>

                {/* E-posta & Şifre */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      E-posta <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        type="email"
                        className={inputClass}
                        placeholder="ornek@mail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      Şifre <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                      <PasswordInput
                        required
                        className={inputClass}
                        placeholder="En az 6 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Şehir & İlçe */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      Şehir (İl) <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        className={`${inputClass} appearance-none pr-9 cursor-pointer`}
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1.5 text-slate-700">
                      İlçe <span className="text-[#b8860b]">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        required
                        className={inputClass}
                        placeholder="Örn: Beylikdüzü"
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Açık Adres */}
                <div>
                  <label className="block font-bold mb-1.5 text-slate-700">
                    Açık Adres (Mahalle, Sokak, Kapı No) <span className="text-[#b8860b]">*</span>
                  </label>
                  <div className="relative">
                    <Home className="w-4 h-4 text-[#0b1f3a]/65 absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      required
                      rows={2}
                      className="w-full border border-[#d8ceb8] bg-white/90 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 shadow-2xs transition-all focus:outline-none focus:border-[#0b1f3a] focus:ring-4 focus:ring-[#0b1f3a]/10"
                      placeholder="Örn: Fatih Mah. Gül Sok. No: 12 Daire: 4"
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3 font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#13335c] via-[#0b1f3a] to-[#061120] hover:from-[#183f70] hover:to-[#0a1b33] disabled:opacity-60 text-white font-extrabold py-4 rounded-full shadow-[0_12px_25px_-6px_rgba(11,31,58,0.45)] transition-all cursor-pointer mt-2"
                >
                  {loading ? (
                    'Hesap Oluşturuluyor...'
                  ) : (
                    <>
                      Bağışçı Hesabımı Oluştur <ArrowRight className="w-4 h-4 text-[#f6d365]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}