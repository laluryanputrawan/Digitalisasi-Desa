import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  ArrowLeft, 
  RefreshCw, 
  QrCode, 
  Download, 
  Home, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { MidtransOrderSession, PaymentStatus } from '../../types/checkout';

interface PaymentStatusScreenProps {
  orderSession: MidtransOrderSession;
  onBackToHome: () => void;
  onRetryPayment: () => void;
  onStatusChange?: (newStatus: PaymentStatus) => void;
}

export const PaymentStatusScreen: React.FC<PaymentStatusScreenProps> = ({
  orderSession,
  onBackToHome,
  onRetryPayment,
  onStatusChange,
}) => {
  const [currentStatus, setCurrentStatus] = useState<PaymentStatus>(orderSession.status);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [activeInstructionTab, setActiveInstructionTab] = useState<'mbanking' | 'atm' | 'ibanking'>('mbanking');

  // Countdown timer simulasi (24 jam)
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 48 });

  useEffect(() => {
    if (currentStatus !== 'pending') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStatus]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handleSimulateStatus = (status: PaymentStatus) => {
    setCurrentStatus(status);
    if (onStatusChange) onStatusChange(status);
  };

  const handleCheckStatus = () => {
    setIsCheckingStatus(true);
    setTimeout(() => {
      setIsCheckingStatus(false);
      // Default simulasi: berubah menjadi settlement (berhasil) saat dicek
      handleSimulateStatus('settlement');
    }, 1200);
  };

  const formatRupiah = (num: number) => {
    return 'Rp' + num.toLocaleString('id-ID');
  };

  const isQris = orderSession.paymentMethod.id === 'qris';
  const paymentCode = orderSession.vaNumberDummy || orderSession.paymentCodeDummy || '8801239845761298';

  // -------------------------------------------------------------
  // TAMPILAN 1: PEMBAYARAN BERHASIL (SUCCESS / SETTLEMENT)
  // -------------------------------------------------------------
  if (currentStatus === 'settlement') {
    return (
      <div className="max-w-3xl mx-auto py-10 px-4">
        <div className="bg-white rounded-3xl border border-emerald-200/80 p-6 sm:p-10 shadow-soft text-center animate-in fade-in zoom-in-95 duration-300">
          
          {/* Success Check Icon */}
          <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 border-4 border-emerald-200 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/10">
            <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Transaksi Berhasil Diverifikasi</span>
          </span>

          <h2 className="text-2xl sm:text-3xl font-black text-forest">
            Pembayaran Berhasil!
          </h2>
          
          <p className="text-textMuted text-xs sm:text-sm mt-2 max-w-md mx-auto">
            Selamat, langganan Sistem Informasi Desa untuk <strong className="text-forest font-bold">{orderSession.buyer.villageName || 'Kantor Desa'}</strong> telah aktif.
          </p>

          {/* Kartu Ringkasan Bukti Pembayaran */}
          <div className="mt-8 bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-3.5 text-xs sm:text-sm">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <span className="text-textMuted font-medium">Nomor Invoice</span>
              <span className="font-mono font-bold text-forest">{orderSession.orderId}</span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <span className="text-textMuted font-medium">Paket Langganan</span>
              <span className="font-bold text-forest">{orderSession.selectedPackage.name}</span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <span className="text-textMuted font-medium">Durasi Lisensi</span>
              <span className="font-bold text-forest">{orderSession.duration} Bulan</span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <span className="text-textMuted font-medium">Metode Pembayaran</span>
              <span className="font-bold text-forest">{orderSession.paymentMethod.name}</span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <span className="text-textMuted font-medium">Waktu Transaksi</span>
              <span className="font-bold text-forest">{orderSession.createdAt}</span>
            </div>

            <div className="flex justify-between items-center pt-1 text-base">
              <span className="font-extrabold text-forest">Total Dibayar</span>
              <span className="font-black text-emerald-700 text-lg sm:text-xl">
                {formatRupiah(orderSession.amount)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-forest hover:bg-forest-light text-lime font-extrabold text-xs sm:text-sm transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy(orderSession.orderId, 'invoice')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedText === 'invoice' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
              <span>{copiedText === 'invoice' ? 'Tersimpan!' : 'Unduh Bukti Transaksi (PDF)'}</span>
            </button>
          </div>

          {/* Interactive Simulation Switcher */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-textMuted">
            <span>Uji coba simulasi status lain:</span>
            <button
              type="button"
              onClick={() => handleSimulateStatus('pending')}
              className="text-forest underline font-bold hover:text-emerald-700 cursor-pointer"
            >
              Menunggu Pembayaran
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSimulateStatus('expire')}
              className="text-rose-600 underline font-bold hover:text-rose-800 cursor-pointer"
            >
              Gagal / Kedaluwarsa
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAMPILAN 2: PEMBAYARAN GAGAL / KEDALUWARSA (EXPIRE / DENY)
  // -------------------------------------------------------------
  if (currentStatus === 'expire' || currentStatus === 'deny') {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <div className="bg-white rounded-3xl border border-rose-200 p-6 sm:p-10 shadow-soft text-center animate-in fade-in zoom-in-95 duration-300">
          
          {/* Failed Icon */}
          <div className="w-20 h-20 rounded-full bg-rose-50 text-rose-600 border-4 border-rose-200 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-500/10">
            <XCircle className="w-10 h-10 stroke-[2.5]" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Batas Waktu Telah Berakhir</span>
          </span>

          <h2 className="text-2xl sm:text-3xl font-black text-forest">
            Pembayaran Tidak Berhasil
          </h2>
          
          <p className="text-textMuted text-xs sm:text-sm mt-2 max-w-md mx-auto">
            Transaksi untuk nomor pesanan <strong className="text-forest">{orderSession.orderId}</strong> telah kedaluwarsa atau dibatalkan oleh gateway sistem.
          </p>

          <div className="mt-6 p-4 rounded-xl bg-rose-50/70 border border-rose-200 text-left text-xs text-rose-800">
            <p className="font-bold">Informasi Transaksi:</p>
            <p className="mt-1">
              Jangan khawatir, dana Anda tidak terpotong. Anda dapat mengulangi proses pembayaran dengan membuat nomor virtual account atau kode bayar baru.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRetryPayment}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-forest hover:bg-forest-light text-lime font-extrabold text-xs sm:text-sm transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Coba Bayar Lagi</span>
            </button>

            <button
              type="button"
              onClick={onBackToHome}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>

          {/* Interactive Simulation Switcher */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-textMuted">
            <span>Uji coba simulasi status lain:</span>
            <button
              type="button"
              onClick={() => handleSimulateStatus('pending')}
              className="text-forest underline font-bold hover:text-emerald-700 cursor-pointer"
            >
              Menunggu Pembayaran
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSimulateStatus('settlement')}
              className="text-emerald-700 underline font-bold hover:text-emerald-900 cursor-pointer"
            >
              Pembayaran Berhasil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAMPILAN 3: MENUNGGU PEMBAYARAN (PENDING INSTRUCTION SCREEN)
  // -------------------------------------------------------------
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Top Breadcrumb & Status Pill */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 gap-3">
        <div>
          <button
            type="button"
            onClick={onRetryPayment}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-textMuted hover:text-forest transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ubah Metode Pembayaran</span>
          </button>
          <h2 className="text-xl sm:text-2xl font-black text-forest">
            Menunggu Pembayaran
          </h2>
          <p className="text-xs text-textMuted mt-0.5">
            Selesaikan transfer sebelum batas waktu untuk aktivasi otomatis
          </p>
        </div>

        {/* Countdown Box */}
        <div className="bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-2xl flex items-center gap-3">
          <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
          <div>
            <div className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">
              Batas Waktu Pembayaran
            </div>
            <div className="text-sm sm:text-base font-black font-mono text-amber-900">
              {String(timeLeft.hours).padStart(2, '0')}:
              {String(timeLeft.minutes).padStart(2, '0')}:
              {String(timeLeft.seconds).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Nomor Pembayaran & Panduan */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Card Nomor Rekening / VA / QRIS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-7 rounded bg-slate-100 border flex items-center justify-center font-bold text-xs text-forest">
                  {orderSession.paymentMethod.logoText}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-forest">
                    {orderSession.paymentMethod.name}
                  </h4>
                  <span className="text-[10px] text-textMuted">Verifikasi otomatis oleh Midtrans</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Menunggu Transfer
              </span>
            </div>

            {/* Nomor VA atau QRIS Code */}
            {isQris ? (
              <div className="py-6 text-center">
                <div className="w-48 h-48 mx-auto bg-white p-3 rounded-2xl border-2 border-slate-200 shadow-sm flex flex-col items-center justify-center">
                  <QrCode className="w-36 h-36 text-forest" />
                  <span className="text-[10px] font-bold text-textMuted mt-1">QRIS NASIONAL</span>
                </div>
                <p className="text-xs text-textMuted mt-3">
                  Pindai QR di atas menggunakan aplikasi BCA Mobile, Livin, GoPay, OVO, ShopeePay, atau Dana
                </p>
              </div>
            ) : (
              <div className="py-5">
                <span className="text-xs font-bold text-textMuted block mb-1.5">
                  Nomor Virtual Account / Kode Pembayaran:
                </span>
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 gap-2">
                  <span className="font-mono text-base sm:text-lg font-black text-forest tracking-wider select-all">
                    {paymentCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(paymentCode, 'code')}
                    className="px-3 py-1.5 rounded-lg bg-forest text-lime text-xs font-bold hover:bg-forest-light transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedText === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedText === 'code' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Total Pembayaran */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-textMuted block">Total Tagihan:</span>
                <span className="text-xl sm:text-2xl font-black text-forest">
                  {formatRupiah(orderSession.amount)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(String(orderSession.amount), 'amount')}
                className="text-xs font-bold text-forest hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                {copiedText === 'amount' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedText === 'amount' ? 'Tersalin' : 'Salin Nominal'}</span>
              </button>
            </div>
          </div>

          {/* Panduan Pembayaran Langkah Demi Langkah */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
            <h4 className="text-sm font-extrabold text-forest mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              <span>Panduan Cara Pembayaran</span>
            </h4>

            {/* Tabs Platform */}
            <div className="flex gap-2 p-1 bg-slate-100 rounded-xl mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveInstructionTab('mbanking')}
                className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                  activeInstructionTab === 'mbanking' ? 'bg-white text-forest shadow-xs' : 'text-textMuted'
                }`}
              >
                Mobile Banking
              </button>
              <button
                type="button"
                onClick={() => setActiveInstructionTab('atm')}
                className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                  activeInstructionTab === 'atm' ? 'bg-white text-forest shadow-xs' : 'text-textMuted'
                }`}
              >
                ATM
              </button>
              <button
                type="button"
                onClick={() => setActiveInstructionTab('ibanking')}
                className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                  activeInstructionTab === 'ibanking' ? 'bg-white text-forest shadow-xs' : 'text-textMuted'
                }`}
              >
                Internet Banking
              </button>
            </div>

            {/* Langkah-langkah */}
            <ol className="space-y-2.5 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
              {activeInstructionTab === 'mbanking' && (
                <>
                  <li>Buka aplikasi Mobile Banking pada smartphone Anda dan lakukan Login.</li>
                  <li>Pilih menu <strong>Transfer</strong> &gt; <strong>Virtual Account / Antar Bank</strong>.</li>
                  <li>Masukkan nomor Virtual Account: <strong className="font-mono text-forest">{paymentCode}</strong>.</li>
                  <li>Pastikan nama instansi penerima adalah <strong>PT Digital Desa Indonesia</strong>.</li>
                  <li>Periksa nominal tagihan sebesar <strong className="text-forest font-bold">{formatRupiah(orderSession.amount)}</strong>.</li>
                  <li>Masukkan PIN Mobile Banking Anda untuk mengonfirmasi transaksi.</li>
                  <li>Simpan struk digital, sistem Midtrans akan memverifikasi dalam 5-10 detik.</li>
                </>
              )}

              {activeInstructionTab === 'atm' && (
                <>
                  <li>Masukkan kartu ATM dan 6 digit PIN kartu Anda di mesin ATM.</li>
                  <li>Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer</strong> &gt; <strong>Ke Rekening Virtual Account</strong>.</li>
                  <li>Ketik nomor pembayaran Virtual Account: <strong className="font-mono text-forest">{paymentCode}</strong>.</li>
                  <li>Di layar konfirmasi, pastikan rincian pesanan dan nama desa sudah sesuai.</li>
                  <li>Tekan <strong>Ya / Benar</strong> untuk mengeksekusi transfer.</li>
                  <li>Simpan struk ATM fisik sebagai bukti transaksi pengadaan APBDes.</li>
                </>
              )}

              {activeInstructionTab === 'ibanking' && (
                <>
                  <li>Login ke portal Internet Banking resmi bank Anda melalui browser.</li>
                  <li>Pilih menu <strong>Pembayaran Tagihan</strong> &gt; <strong>Virtual Account</strong>.</li>
                  <li>Pilih rekening debit Anda dan masukkan nomor Virtual Account <strong className="font-mono text-forest">{paymentCode}</strong>.</li>
                  <li>Masukkan kode otentikasi Token Bank atau SMS OTP yang dikirimkan.</li>
                  <li>Transaksi selesai, invoice otomatis terbit dan dikirimkan ke email Anda.</li>
                </>
              )}
            </ol>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Pesanan & Tombol Cek Status */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
            <h4 className="text-sm font-extrabold text-forest pb-3 border-b border-slate-100">
              Rincian Pemesanan
            </h4>

            <div className="py-3.5 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-textMuted">Nomor Pesanan</span>
                <span className="font-mono font-bold text-forest">{orderSession.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Paket Layanan</span>
                <span className="font-bold text-forest">{orderSession.selectedPackage.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Durasi Langganan</span>
                <span className="font-bold text-forest">{orderSession.duration} Bulan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Kantor Desa</span>
                <span className="font-bold text-forest truncate max-w-[170px]">
                  {orderSession.buyer.villageName || 'Desa Sukamaju'}
                </span>
              </div>
              {orderSession.buyer.subdomain && (
                <div className="flex justify-between">
                  <span className="text-textMuted">Subdomain Tenant</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {orderSession.buyer.subdomain}.desadigital.id
                  </span>
                </div>
              )}
              {orderSession.buyer.district && (
                <div className="flex justify-between">
                  <span className="text-textMuted">Wilayah</span>
                  <span className="font-medium text-forest truncate max-w-[170px]">
                    {orderSession.buyer.district}, {orderSession.buyer.regency}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-textMuted">Pemesan / Operator</span>
                <span className="font-bold text-forest truncate max-w-[170px]">
                  {orderSession.buyer.fullName || 'Budi Santoso'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">WhatsApp</span>
                <span className="font-mono text-forest">{orderSession.buyer.whatsapp}</span>
              </div>
            </div>

            {/* Tombol Cek Status Pembayaran (Interaktif) */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={isCheckingStatus}
                className="w-full py-3.5 px-4 rounded-xl bg-forest hover:bg-forest-light text-lime font-black text-xs sm:text-sm transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                <span>{isCheckingStatus ? 'Memeriksa Verifikasi Bank...' : 'Cek Status Pembayaran'}</span>
              </button>

              <button
                type="button"
                onClick={onBackToHome}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Selesaikan Nanti (Kembali ke Beranda)</span>
              </button>
            </div>

            {/* Fast Interactive Simulation Bar for Reviewer */}
            <div className="mt-5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] text-emerald-900">
              <span className="font-bold block mb-1 text-forest flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-lime" />
                <span>Simulasi Pengujian Frontend:</span>
              </span>
              <span>Uji coba alur status pembayaran:</span>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => handleSimulateStatus('settlement')}
                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  Simulasi Berhasil ✓
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateStatus('expire')}
                  className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
                >
                  Simulasi Gagal ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
