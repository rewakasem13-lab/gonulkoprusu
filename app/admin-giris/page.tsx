'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { adminAuth, adminDb } from '../lib/firebase-admin';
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

const PRIMARY_PHOTO_URL =
  'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1200&q=80';
const FALLBACK_PHOTO_URL =
  'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string>(PRIMARY_PHOTO_URL);
  const [hidePhoto, setHidePhoto] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handlePhotoError = () => {
    if (photoUrl !== FALLBACK_PHOTO_URL) {
      setPhotoUrl(FALLBACK_PHOTO_URL);
    } else {
      setHidePhoto(true);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const cred = await signInWithEmailAndPassword(adminAuth, email.trim(), password);
      const snap = await getDoc(doc(adminDb, 'users', cred.user.uid));

      if (!snap.exists()) {
        await signOut(adminAuth);
        setErrorMsg('Bu hesap için kayıt bilgisi bulunamadı.');
        setLoading(false);
        return;
      }

      const data = snap.data() as any;
      if (data.role !== 'admin') {
        await signOut(adminAuth);
        setErrorMsg('Bu hesabın vakıf yönetim paneline erişim yetkisi yok.');
        setLoading(false);
        return;
      }

      setInfoMsg('Yetkili girişi başarılı. Vakıf yönetim paneline yönlendiriliyorsunuz...');
      setTimeout(() => {
        router.push('/admin');
      }, 800);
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
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[#f3ebe8]">
      <div className="w-full max-w-6xl bg-[#fcf9f5] rounded-[2.25rem] shadow-[0_25px_70px_-15px_rgba(66,10,20,0.28)] border border-[#c88a2b]/35 overflow-hidden grid md:grid-cols-12">
        {/* Sol Panel - Tarayıcıdan Yüklenen Görsel & Bordo Cam Kartlar */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between p-8 text-white relative overflow-hidden bg-[#3a0912]">
          {!hidePhoto && (
            <img
              src={photoUrl}
              alt="Vakıf ve Mimari Görünüm"
              onError={handlePhotoError}
              className="absolute inset-0 w-full h-full object-cover object-center scale-105 opacity-75"
            />
          )}

          {/* Bordo & Altın Atmosferik Geçiş Katmanları */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#330710]/90 via-[#5c121e]/45 to-[#24040a]/95" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#330710]/70 via-transparent to-[#e5a93c]/20" />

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
                VAKIF YÖNETİM
              </span>
              <span className="h-[1px] w-8 bg-[#f6d365]/60" />
            </div>
          </div>

          {/* Alt Kısım Cam Efektli (Glassmorphism) Güven Kartları */}
          <div className="relative z-10 space-y-3 mt-auto pt-16">
            <div className="bg-[#330710]/70 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#fde68a] bg-[#c88a2b]/25 border border-[#f6d365]/30 px-2.5 py-0.5 rounded-full">
                    <Heart className="w-3 h-3 fill-[#f6d365] text-[#f6d365]" /> Vakıf Yönetim Portalı
                  </span>
                  <div className="text-2xl font-black text-white tracking-tight mt-2">Hüdayi Vakfı</div>
                  <p className="text-[11px] text-rose-50/90 leading-snug mt-0.5">
                    Vakıf merkezi onay, denetim ve bağış teslimat yönetimi
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-[#f6d365]/30 flex items-center justify-center shrink-0 text-[#fde68a]">
                  <HeartHandshake className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-[#330710]/75 backdrop-blur-md border border-[#f6d365]/40 rounded-2xl p-4 shadow-xl flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#c88a2b]/25 border border-[#f6d365]/50 flex items-center justify-center shrink-0 text-[#fde68a] mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#fff3c4]">Yetkili Denetim &amp; Onay</h3>
                <p className="text-[11px] text-rose-50/85 leading-relaxed mt-0.5">
                  İhtiyaç talepleri ve eşya bağışları vakıf yetkilileri tarafından incelenip şeffaf biçimde onaylanır.
                </p>
              </div>
            </div>

            <div className="text-center pt-2">
              <span className="text-[10px] text-rose-100/75">
                © 2026 Aziz Mahmud Hüdayi Vakfı • Gönül Köprüsü
              </span>
            </div>
          </div>
        </div>

        {/* Sağ Panel - Krem Zemin, Altın-Bordo Çerçeve & Silik Mimari Silüet */}
        <div className="md:col-span-7 p-4 sm:p-6 relative flex flex-col justify-center bg-gradient-to-br from-[#fcf9f5] via-[#f9f1ec] to-[#f3e6e1]">
          <svg
            viewBox="0 0 400 220"
            className="absolute bottom-0 right-0 w-72 sm:w-80 text-[#9e4756]/15 pointer-events-none select-none"
            fill="currentColor"
          >
            <path d="M55 215V120L200 52L345 120V215H55ZM95 140H125V172H95V140ZM145 140H175V172H145V140ZM225 140H255V172H225V140ZM275 140H305V172H275V140ZM178 215V175C178 161 188 152 200 152C212 152 222 161 222 175V215H178Z" />
          </svg>

          <div className="relative z-10 border border-[#c88a2b]/35 rounded-[1.75rem] bg-white/60 backdrop-blur-xs p-6 sm:p-10 flex flex-col justify-between min-h-[540px]">
            <div className="flex justify-end sm:justify-center mb-6">
              <div className="inline-flex items-center bg-[#f2e6e2] p-1 rounded-full border border-[#c88a2b]/35 shadow-2xs">
                <span className="px-7 py-2 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#5c121e] to-[#380810] text-white shadow-xs">
                  Vakıf Yönetici Girişi
                </span>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-5 text-xs max-w-md mx-auto w-full my-auto">
              <div className="text-center">
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2d0c12] tracking-tight">
                  Tekrar Hoş Geldiniz
                </h1>
                <p className="text-slate-600 mt-1.5 text-xs font-medium">
                  Vakıf yönetim ve onay paneline yetkili hesabınızla erişin.
                </p>

                <div className="flex items-center justify-center gap-3 mt-4">
                  <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#c88a2b]/75" />
                  <Heart className="w-3.5 h-3.5 text-[#9e4756]" />
                  <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#c88a2b]/75" />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5 text-slate-700">E-posta</label>
                <div className="flex items-center gap-2.5 border border-[#dec8c2] bg-white/90 rounded-2xl px-4 py-3.5 shadow-2xs transition-all focus-within:border-[#6b1524] focus-within:ring-4 focus-within:ring-[#6b1524]/10">
                  <Mail className="w-4 h-4 text-[#6b1524]/75 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yonetici@hudai.org.tr"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-700">Şifre</label>
                </div>
                <div className="flex items-center gap-2.5 border border-[#dec8c2] bg-white/90 rounded-2xl px-4 py-3.5 shadow-2xs transition-all focus-within:border-[#6b1524] focus-within:ring-4 focus-within:ring-[#6b1524]/10">
                  <Lock className="w-4 h-4 text-[#6b1524]/75 shrink-0" />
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
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3 font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> <span>{infoMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#681423] via-[#4d0d18] to-[#32060e] hover:from-[#7a1829] hover:to-[#5e111f] disabled:opacity-60 text-white font-extrabold py-4 rounded-full shadow-[0_12px_25px_-6px_rgba(77,13,24,0.45)] transition-all cursor-pointer"
              >
                {loading ? (
                  'Giriş yapılıyor...'
                ) : (
                  <>
                    Sisteme Giriş Yap <ArrowRight className="w-4 h-4 text-[#f6d365]" />
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-[#e2d0ca]/80 pt-4 mt-6 flex items-center justify-center text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#6b1524]" /> KVKK Uyumlu Güvenli Vakıf Altyapısı
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}