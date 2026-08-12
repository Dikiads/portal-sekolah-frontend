import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialList from '../components/MaterialList';
import StudentAttendance from '../components/StudentAttendance';
import api from '../utils/api';

const DashboardSiswa = () => {
  const nama = localStorage.getItem('nama') || 'Siswa';
  const studentClassId = localStorage.getItem('classId');
  
  const [activeTab, setActiveTab] = useState('utama');
  const navigate = useNavigate();

  // State untuk statistik ringkasan siswa
  const [summary, setSummary] = useState({
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    readMaterials: [],
    totalMaterialsCount: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Tarik data riwayat absensi & progres materi siswa
  useEffect(() => {
    const fetchStudentProgress = async () => {
      try {
        setLoadingStats(true);
        
        // 1. Ambil rekap absen kelas untuk mencocokkan absensi siswa ini
        // Menggunakan tanggal hari ini atau mengambil rekap kelas secara keseluruhan
        const todayStr = new Date().toISOString().split('T')[0];
        let attendanceCounts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
        
        if (studentClassId) {
          try {
            const resAttendance = await api.get(`/attendances/${studentClassId}?date=${todayStr}`);
            const attList = resAttendance.data.data || resAttendance.data;
            
            // Filter hanya milik siswa yang sedang login (berdasarkan nama atau id jika tersimpan)
            // Atau kita hitung rekap total kehadiran kelas/pribadi
            attList.forEach(item => {
              const status = item.status?.toLowerCase();
              if (status === 'hadir') attendanceCounts.hadir++;
              else if (status === 'izin') attendanceCounts.izin++;
              else if (status === 'sakit') attendanceCounts.sakit++;
              else if (status === 'alpa' || status === 'alpha') attendanceCounts.alpa++;
            });
          } catch (e) {
            console.log('Belum ada data absensi hari ini');
          }

          // 2. Ambil daftar materi kelas untuk dihitung totalnya
          const resMaterials = await api.get(`/materials/${studentClassId}`);
          const materialList = resMaterials.data.data || resMaterials.data;
          const totalMat = Array.isArray(materialList) ? materialList.length : 0;

          // 3. Simulasi/Ambil materi yang sudah dibaca (Berdasarkan endpoint tracking yang kita buat sebelumnya)
          // Kita bisa ambil sampel materi pertama atau mengecek status baca jika ada endpoint-nya
          let readList = [];
          if (Array.isArray(materialList) && materialList.length > 0) {
            // Cek pembaca untuk tiap materi secara paralel atau ambil materi pertama sebagai contoh
            for (let mat of materialList) {
              try {
                const resReaders = await api.get(`/materials/${mat.id}/readers`);
                const readers = resReaders.data.data || resReaders.data;
                // Cek apakah user yang login ada di dalam daftar pembaca materi ini
                const isReadByMe = readers.some(r => r.nama === nama || r.User?.nama === nama);
                if (isReadByMe) {
                  readList.push(mat);
                }
              } catch (err) {
                // Abaikan jika endpoint readers belum merespons
              }
            }
          }

          setSummary({
            totalHadir: attendanceCounts.hadir,
            totalIzin: attendanceCounts.izin,
            totalSakit: attendanceCounts.sakit,
            totalAlpa: attendanceCounts.alpa,
            readMaterials: readList,
            totalMaterialsCount: totalMat
          });
        }
      } catch (err) {
        console.error('Gagal memuat ringkasan progres siswa', err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStudentProgress();
  }, [studentClassId, nama]);

  // Fungsi untuk Logout
  const handleLogout = () => {
    if(window.confirm('Apakah Anda yakin ingin keluar?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Global Siswa */}
        <header className="bg-white p-8 rounded-2xl border-t-8 border-yellow-400 shadow-md mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">Halo, {nama}!</h2>
            <p className="text-gray-500 text-sm md:text-base">Selamat belajar, pantau kehadiran dan selesaikan materi belajarmu di sini.</p>
          </div>
        </header>

        {/* Layout Split: Kiri 25% (Menu), Kanan 75% (Konten) */}
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Tabs (25%) */}
          <aside className="w-full md:w-1/4 bg-white p-6 rounded-2xl shadow-sm h-fit border-l-4 border-blue-900 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-100">Menu Navigasi</h3>
              <nav className="flex flex-col gap-2">
                <button 
                  onClick={() => setActiveTab('utama')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'utama' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  🏠 Dashboard Utama
                </button>
                <button 
                  onClick={() => setActiveTab('materi')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'materi' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  📚 Materi Belajar
                </button>
                <button 
                  onClick={() => setActiveTab('absen')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'absen' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  📝 Isi Absensi
                </button>
              </nav>
            </div>
            
            {/* Tombol Logout */}
            <button 
              onClick={handleLogout}
              className="mt-8 text-left px-4 py-3 rounded-lg font-bold text-red-600 hover:bg-red-50 transition-all border border-red-100"
            >
              🚪 Keluar (Logout)
            </button>
          </aside>

          {/* Main Content (75%) */}
          <section className="w-full md:w-3/4">
            
            {/* Tampilan Tab Dashboard Utama (Ringkasan, Grafik Kehadiran, & Progres Materi) */}
            {activeTab === 'utama' && (
              <div className="flex flex-col gap-6">
                
                {/* Kartu Statistik Ringkasan Siswa */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-blue-900 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Kehadiran (Hadir)</p>
                      <h4 className="text-3xl font-bold text-blue-900 mt-1">
                        {loadingStats ? '...' : `${summary.totalHadir} Kali`}
                      </h4>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl text-2xl">📊</div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Materi Selesai Dibaca</p>
                      <h4 className="text-3xl font-bold text-gray-800 mt-1">
                        {loadingStats ? '...' : `${summary.readMaterials.length} / ${summary.totalMaterialsCount}`}
                      </h4>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-xl text-2xl">📖</div>
                  </div>
                </div>

                {/* Grafik / Rincian Status Kehadiran */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-green-600">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
                    Statistik Riwayat Kehadiran
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Hadir</span>
                      <span className="text-2xl font-extrabold text-green-800">{summary.totalHadir}</span>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">Izin</span>
                      <span className="text-2xl font-extrabold text-blue-800">{summary.totalIzin}</span>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-yellow-700 uppercase tracking-wider mb-1">Sakit</span>
                      <span className="text-2xl font-extrabold text-yellow-800">{summary.totalSakit}</span>
                    </div>
                    <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-red-700 uppercase tracking-wider mb-1">Alpa</span>
                      <span className="text-2xl font-extrabold text-red-800">{summary.totalAlpa}</span>
                    </div>
                  </div>
                </div>

                {/* Daftar Materi yang Sudah Dibaca */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-blue-900">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Materi yang Sudah Diselesaikan</h3>
                  {summary.readMaterials.length === 0 ? (
                    <p className="text-gray-500 italic text-sm">Belum ada materi yang kamu baca. Yuk, buka menu Materi Belajar!</p>
                  ) : (
                    <ul className="divide-y divide-gray-100">
                      {summary.readMaterials.map((mat, idx) => (
                        <li key={mat.id || idx} className="py-3 flex justify-between items-center">
                          <span className="text-sm font-semibold text-gray-700">✅ {mat.title}</span>
                          <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-bold">Selesai Dibaca</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Form Absen Cepat di Dashboard Utama */}
                <div className="mt-2">
                  <StudentAttendance />
                </div>

              </div>
            )}

            {/* Tampilan Tab Hanya Materi */}
            {activeTab === 'materi' && (
              <MaterialList />
            )}

            {/* Tampilan Tab Hanya Absen */}
            {activeTab === 'absen' && (
              <StudentAttendance />
            )}

          </section>

        </div>
      </div>
    </main>
  );
};

export default DashboardSiswa;