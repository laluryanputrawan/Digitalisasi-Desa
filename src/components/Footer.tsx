import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Clock, ShieldCheck, LogIn } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="kontak" className="bg-forest-dark text-white border-t border-forest-light relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-lime/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Kolom 1: Logo, Nama, Deskripsi */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <img 
                src="/images/logo.png" 
                alt="Logo Sistem Informasi Desa" 
                className="w-11 h-11 rounded-xl object-contain shadow-glow-lime shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-extrabold text-xl text-white tracking-tight">
                  Sistem Informasi Desa
                </span>
                <span className="text-xs text-lime font-medium tracking-wider uppercase">
                  Pemerintahan & Kependudukan
                </span>
              </div>
            </div>

            <p className="text-emerald-100/80 text-sm leading-relaxed max-w-sm">
              Platform tata kelola digital administrasi desa dan kependudukan untuk mewujudkan pelayanan publik yang cepat, transparan, dan akuntabel.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-emerald-200/70">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-surface border border-forest-light text-lime">
                <ShieldCheck className="w-3.5 h-3.5" />
                Sertifikasi Keamanan Data SIAK Desa
              </span>
            </div>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-bold text-lime uppercase tracking-widest">
              Navigasi Halaman
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a 
                  href="#beranda" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Beranda</span>
                </a>
              </li>
              <li>
                <a 
                  href="#tentang" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Tentang Sistem</span>
                </a>
              </li>
              <li>
                <a 
                  href="#fitur" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Fitur Unggulan</span>
                </a>
              </li>
              <li>
                <a 
                  href="#keunggulan" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Keunggulan</span>
                </a>
              </li>
              <li>
                <a 
                  href="#statistik" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Statistik Desa</span>
                </a>
              </li>
              <li>
                <a 
                  href="#alur" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Alur Pelayanan</span>
                </a>
              </li>
              <li>
                <a 
                  href="#paket" 
                  className="text-emerald-100/80 hover:text-white hover:translate-x-1 inline-flex items-center gap-1 transition-all"
                >
                  <span>Paket Berlangganan</span>
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-lime hover:text-lime-hover hover:translate-x-1 inline-flex items-center gap-1.5 font-bold transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Portal Masuk Sistem SID</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Informasi Kantor Desa */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold text-lime uppercase tracking-widest">
              Informasi Kantor Desa
            </h4>
            <ul className="space-y-3.5 text-sm text-emerald-100/90">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Alamat Kantor Desa:</span>
                  <span>Jl. Raya Praja Desa No. 12, Kecamatan Sukamaju, Kabupaten Indonesia 40123</span>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <span className="font-semibold block text-white">Email Resmi:</span>
                  <a href="mailto:kontak@desa.go.id" className="hover:text-lime transition-colors">
                    kontak@desa.go.id
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <span className="font-semibold block text-white">Nomor Telepon:</span>
                  <a href="tel:02187654321" className="hover:text-lime transition-colors">
                    (021) 8765-4321
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3 pt-1">
                <Clock className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Jam Operasional Pelayanan:</span>
                  <span>Senin – Jumat : 08.00 – 15.00 WIB</span>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright */}
        <div className="mt-14 pt-8 border-t border-forest-light flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/60">
          <p>
            Copyright © 2026 Sistem Informasi Desa. All Rights Reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="hover:text-emerald-100 transition-colors">
              Kebijakan Privasi Data Kependudukan
            </span>
            <span className="hover:text-emerald-100 transition-colors">
              Syarat & Ketentuan Layanan
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
