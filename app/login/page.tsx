'use client';

import React, { useState } from 'react';
import { Heart, User, Shield, Mail, Lock, ArrowRight, CheckCircle, ShieldAlert } from 'lucide-react';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<'donor' | 'needy'>('donor');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  
  // Bildirim State'leri
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Basit bir simülasyon kontrolü (Örn: Boş bırakılmadıysa veya örnek şifre doğrulaması)
    if (identifier.trim() !== '' && password.trim() !== '') {
      
      // Örnek hata senaryosu (Kullanıcı adı "hatali" girilirse hata mesajı gösterir)
      if (identifier === 'hatali') {
        setErrorMessage('Giriş başarısız! Lütfen bilgilerinizi kontrol edin.');
        return;
      }

      if (selectedRole === 'donor') {
        setSuccessMessage('Giriş başarılı! Bağışçı paneline yönlendiriliyorsunuz...');
        setTimeout(() => {
          window.location.href = '/donor';
        }, 1200);
      } else {
        setSuccessMessage('Giriş başarılı! İhtiyaç sahibi paneline yönlendiriliyorsunuz...');
        setTimeout(() => {
          window.location.href = '/needy'; // İhtiyaç sahibi sayfasına yönlendirme
        }, 1200);
      }
    } else {
      setErrorMessage('Lütfen e-posta ve şifrenizi eksiksiz girin.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden grid md:grid-cols-12 min-h-[620px]">
        
        {/* Sol Taraf: Tanıtım Paneli (Teal) */}
        <div className="hidden md:flex md:col-span-5 text-white p-10 flex-col justify-between relative overflow-hidden bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-black/20 rounded-full blur-3xl -ml-24 -mb-24 pointer-events-none"></div>

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/25 shadow-sm flex items-center justify-center text-amber-300 font-black">
              HV
            </div>
            <span className="font-extrabold text-lg tracking-wider">AZİZ MAHMUD HÜDAYİ</span>
          </div>

          <div className="relative z-10 my-auto">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3.5 backdrop-blur-md border bg-teal-500/20 text-teal-100 border-teal-300/30">
              Giriş Portalı
            </span>
            <h2 className="text-3xl font-extrabold leading-tight mb-4 tracking-tight">
              İyiliğe ve İhtiyaca Ortak Olun
            </h2>
            <p className="text-white/85 text-xs sm:text-sm leading-relaxed mb-6 font-normal">
              Vakfımızın denetiminde, bağışçılar ve ihtiyaç sahipleri arasında doğrudan ve güvenli bir bağ kuruyoruz.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs text-white/95 font-medium">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-teal-300" />
                <span>Onaylı Fatura & Zekat Ödemeleri</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/95 font-medium">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-teal-300" />
                <span>PDF Onaylı Beyan Formları</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-white/60 font-medium">
            © 2026 Aziz Mahmud Hüdayi Vakfı • Gönül Köprüsü
          </div>
        </div>

        {/* Sağ Taraf: Giriş Form Alanı */}
        <div className="col-span-12 md:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between">
          <div>
            
            {/* Üst Sekmeler */}
            <div className="flex gap-8 border-b border-slate-200 pb-3 mb-8 w-full">
              <span className="text-base font-bold pb-1 text-slate-900 border-b-2 border-teal-600">
                Giriş Yap
              </span>
              <a href="/register" className="text-base font-bold pb-1 text-slate-400 hover:text-slate-600 transition-all">
                Kayıt Ol & Form Doldur
              </a>
            </div>

            {/* Başarılı Giriş Bildirimi (Yeşil) */}
            {successMessage && (
              <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-sm animate-pulse">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span className="font-bold">{successMessage}</span>
              </div>
            )}

            {/* Hatalı Giriş Bildirimi (Kırmızı) */}
            {errorMessage && (
              <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-sm">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span className="font-bold">{errorMessage}</span>
              </div>
            )}

            {/* Form Başlığı */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800 mb-1">Tekrar Hoş Geldiniz</h3>
              <p className="text-slate-400 text-xs">Rolünüzü seçip bilgilerinizi girerek platforma erişebilirsiniz.</p>
            </div>

            {/* Rol Seçimi (Bağışçı ve İhtiyaç Sahibi) */}
            <div className="mb-6">
              <span className="block text-xs font-semibold text-slate-500 mb-2.5">Platformdaki Rolünüzü Seçin</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('donor')}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedRole === 'donor' 
                      ? 'border-teal-600 bg-teal-50/80 text-teal-800 font-bold shadow-sm' 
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
                      ? 'border-teal-600 bg-teal-50/80 text-teal-800 font-bold shadow-sm' 
                      : 'border-slate-100 text-slate-600 bg-slate-50/50 hover:border-slate-200'
                  }`}
                >
                  <User className="w-4 h-4 mb-1.5" />
                  <span className="text-[11px]">İhtiyacım Var</span>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">Kullanıcı Adı veya E-posta</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="E-posta veya kullanıcı adı"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 font-medium text-slate-800 focus:outline-none focus:border-teal-600 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block font-semibold text-slate-600">Şifre</label>
                  <a href="#" className="text-[10px] font-bold text-teal-700 hover:underline">
                    Şifremi Unuttum
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 font-medium text-slate-800 focus:outline-none focus:border-teal-600 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-teal-700 hover:bg-teal-800 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <span>Sisteme Giriş Yap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Alt Kısım */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-teal-700" />
              KVKK Uyumlu Güvenli Altyapı ve Veri Koruma
            </span>
          </div>

        </div>
      </div>
    </main>
  );
}