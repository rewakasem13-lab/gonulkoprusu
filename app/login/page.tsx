'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { donorAuth, donorDb } from '../lib/firebase-donor';
import {
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  BookOpen,
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      console.log('1) giriş deneniyor');
      const cred = await signInWithEmailAndPassword(donorAuth, email.trim(), password);
      console.log('2) auth tamam, uid:', cred.user.uid);

      const snap = await getDoc(doc(donorDb, 'users', cred.user.uid));
      console.log('3) firestore cevap verdi, belge var mı:', snap.exists());

      if (!snap.exists()) {
        await signOut(donorAuth);
        setErrorMsg('Bu hesap için kayıt bilgisi bulunamadı. Lütfen önce kayıt olun.');
        setLoading(false);
        return;
      }

      const data = snap.data();
      console.log('4) rol:', data.role, '| durum:', data.status);

      if (data.role !== 'donor') {
        await signOut(donorAuth);
        setErrorMsg('Bu portal yalnızca kayıtlı bağışçı hesapları içindir.');
        setLoading(false);
        return;
      }

      console.log('5) yönlendiriliyor: /donor');
      window.location.href = '/donor';
    } catch (err: any) {
      console.error('HATA:', err);
      const messages: Record<string, string> = {
        'auth/invalid-credential': 'E-posta veya şifre hatalı.',
        'auth/invalid-email': 'Geçersiz e-posta adresi.',
        'auth/user-not-found': 'Bu e-posta ile kayıtlı hesap yok.',
        'auth/wrong-password': 'E-posta veya şifre hatalı.',
        'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen biraz bekleyin.',
        'permission-denied': 'Veritabanı erişim izni yok (Firestore kurallarını kontrol edin).',
        'unavailable': 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edin.',
      };
      setErrorMsg(messages[err.code] || 'Giriş sırasında bir hata oluştu: ' + (err.code || err.message));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[#f3efe6]">
      <div className="w-full max-w-6xl bg-[#fcf9f2] rounded-[2.25rem] shadow-[0_25px_70px_-15px_rgba(14,47,37,0.22)] border border-[#d9a40b]/30 overflow-hidden grid md:grid-cols-12">
        {/* Sol Panel - Gün Batımı Cami Manzarası & Zümrüt Cam Kartlar */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between p-8 text-white relative overflow-hidden bg-[#0e2f25]">
          {/* Arka Plan Cami Görseli */}
          <img
            src="https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1200&q=80"
            alt="İstanbul Cami Manzarası"
            className="absolute inset-0 w-full h-full object-cover object-center scale-105 opacity-75"
          />

          {/* Zümrüt & Altın Atmosferik Geçiş Katmanları */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b2920]/90 via-[#123c2f]/45 to-[#081f18]/95" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0b2920]/70 via-transparent to-[#d9a40b]/20" />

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
              <span className="h-[1px] w-8 bg-[#f6d365]/60" />
              <span className="text-[10px] tracking-[0.22em] text-[#fde68a] uppercase font-semibold">
                GÖNÜL KÖPRÜSÜ
              </span>
              <span className="h-[1px] w-8 bg-[#f6d365]/60" />
            </div>
          </div>

          {/* Alt Kısım Cam Efektli (Glassmorphism) Güven Kartları */}
          <div className="relative z-10 space-y-3 mt-auto pt-16">
            <div className="bg-[#0d2b22]/65 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#fde68a] bg-[#d9a40b]/25 border border-[#f6d365]/30 px-2.5 py-0.5 rounded-full">
                    <Heart className="w-3 h-3 fill-[#f6d365] text-[#f6d365]" /> Vakıf Bağışçı Portalı
                  </span>
                  <div className="text-2xl font-black text-white tracking-tight mt-2">100K+</div>
                  <p className="text-[11px] text-emerald-50/90 leading-snug mt-0.5">
                    Vakıf güvencesiyle desteklenen hane ve gönül köprüsü
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-[#f6d365]/30 flex items-center justify-center shrink-0 text-[#fde68a]">
                  <HeartHandshake className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-[#0d2b22]/70 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#d9a40b]/25 border border-[#f6d365]/50 flex items-center justify-center shrink-0 text-[#fde68a] mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#fff3c4]">Şeffaf &amp; Güvenli Bağış</h3>
                <p className="text-[11px] text-emerald-50/85 leading-relaxed mt-0.5">
                  Katkılarınız doğrudan doğrulanmış ihtiyaç sahiplerine ulaştırılır ve her aşaması takip edilir.
                </p>
              </div>
            </div>

            <div className="text-center pt-2">
              <span className="text-[10px] text-emerald-100/75">
                © 2026 Aziz Mahmud Hüdayi Vakfı • Gönül Köprüsü
              </span>
            </div>
          </div>
        </div>

        {/* Sağ Panel - Krem Zemin, Altın Çerçeve & Silik Cami Silüeti */}
        <div className="md:col-span-7 p-4 sm:p-6 relative flex flex-col justify-center bg-gradient-to-br from-[#fcf9f2] via-[#f8f3e6] to-[#f2ead8]">
          {/* Arka Plan Dekoratif Cami Kubbe & Minare Silüeti (SVG Watermark) */}
          <svg
            viewBox="0 0 400 220"
            className="absolute bottom-0 right-0 w-72 sm:w-80 text-[#c9b486]/20 pointer-events-none select-none"
            fill="currentColor"
          >
            <path d="M40 220V130h12v90H40zm4-115c-4 10-4 15-4 15h12s0-5-4-15l-2-12-2 12zm304 115V110h14v110h-14zm5-135c-5 12-5 25-5 25h14s0-13-5-25l-2-15-2 15zM110 220v-55c0-45 40-75 90-75s90 30 90 75v55H110zm90-95c-5 8-5 15-5 15h10s0-7-5-15l-2-10-3 10z" />
          </svg>

          {/* İç Altın-Zümrüt Zarif Çerçeve */}
          <div className="relative z-10 border border-[#d9a40b]/35 rounded-[1.75rem] bg-white/55 backdrop-blur-xs p-6 sm:p-10 flex flex-col justify-between min-h-[540px]">
            {/* Üst Hap (Pill) Sekme Geçişi */}
            <div className="flex justify-end sm:justify-center mb-6">
              <div className="inline-flex items-center bg-[#efe9da] p-1 rounded-full border border-[#d9a40b]/30 shadow-2xs">
                <span className="px-7 py-2 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#123c2f] to-[#0b2920] text-white shadow-xs">
                  Giriş Yap
                </span>
                <Link
                  href="/register"
                  className="px-7 py-2 rounded-full text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Kayıt Ol
                </Link>
              </div>
            </div>

            {/* Orta Form Alanı */}
            <form onSubmit={handleLogin} className="space-y-5 text-xs max-w-md mx-auto w-full my-auto">
              <div className="text-center">
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14241e] tracking-tight">
                  Tekrar Hoş Geldiniz
                </h1>
                <p className="text-slate-600 mt-1.5 text-xs font-medium">
                  Vakıf bağışçı hesabınıza güvenle erişin.
                </p>

                {/* İnce Altın Kalp Ayırıcı */}
                <div className="flex items-center justify-center gap-3 mt-4">
                  <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#d9a40b]/70" />
                  <Heart className="w-3.5 h-3.5 text-[#b8860b]" />
                  <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#d9a40b]/70" />
                </div>
              </div>

              {/* E-posta */}
              <div>
                <label className="block font-bold mb-1.5 text-slate-700">E-posta</label>
                <div className="flex items-center gap-2.5 border border-[#d8ceb8] bg-white/90 rounded-2xl px-4 py-3.5 shadow-2xs transition-all focus-within:border-[#123c2f] focus-within:ring-4 focus-within:ring-[#123c2f]/10">
                  <Mail className="w-4 h-4 text-[#123c2f]/70 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@mail.com"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              {/* Şifre */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-700">Şifre</label>
                  <Link href="/password" className="font-bold text-[#123c2f] hover:text-[#b8860b] hover:underline transition-colors">
                    Şifremi Unuttum?
                  </Link>
                </div>
                <div className="flex items-center gap-2.5 border border-[#d8ceb8] bg-white/90 rounded-2xl px-4 py-3.5 shadow-2xs transition-all focus-within:border-[#123c2f] focus-within:ring-4 focus-within:ring-[#123c2f]/10">
                  <Lock className="w-4 h-4 text-[#123c2f]/70 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> <span>{errorMsg}</span>
                </div>
              )}
              {infoMsg && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-3 font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> <span>{infoMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#144335] via-[#0f3529] to-[#0a241c] hover:from-[#195241] hover:to-[#0e3025] disabled:opacity-60 text-white font-extrabold py-4 rounded-full shadow-[0_12px_25px_-6px_rgba(15,53,41,0.45)] transition-all cursor-pointer"
              >
                {loading ? (
                  'Giriş yapılıyor...'
                ) : (
                  <>
                    Sisteme Giriş Yap <ArrowRight className="w-4 h-4 text-[#f6d365]" />
                  </>
                )}
              </button>

              <p className="text-center text-slate-600 pt-1">
                Hesabınız yok mu?{' '}
                <Link href="/register" className="font-extrabold text-[#123c2f] hover:text-[#b8860b] hover:underline">
                  Bağışçı Kaydı Oluştur
                </Link>
              </p>
            </form>

            {/* Alt Bilgi */}
            <div className="border-t border-[#d8ceb8]/70 pt-4 mt-6 flex items-center justify-center text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#123c2f]" /> KVKK Uyumlu Güvenli Altyapı
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}