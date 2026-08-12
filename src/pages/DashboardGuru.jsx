import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddMaterial from '../components/AddMaterial';
import MaterialList from '../components/MaterialList';
import AttendanceList from '../components/AttendanceList';
import AddQuiz from '../components/AddQuiz'; // 🛠️ Tambahan komponen kuis guru
import TeacherAttendanceInput from '../components/TeacherAttendanceInput'; // 🛠️ Tambahan komponen guru input absensi siswa
import api from '../utils/api';

const DashboardGuru = () => {
  const nama = localStorage.getItem('nama') || 'Guru';
  const [activeTab, setActiveTab] = useState('utama'); // 'utama' | 'buat-materi' | 'list-materi' | 'buat-kuis' | 'input-absen' | 'absen'
  const navigate = useNavigate();
  
  const [refreshKey, setRefreshKey] = useState(0);

  const [stats, setStats] = useState({
    totalMateri: 0,
    totalKelas: 0,
  });
  
  const [classList, setClassList] = useState([]);
  const [selectedClassForStats, setSelectedClassForStats] = useState('');
  const [todaySummary, setTodaySummary] = useState({ hadir: 0, izin: 0, sakit: 0, alpa: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  // Fungsi helper tanggal lokal
  const getLocalDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const resClasses = await api.get('/classes');
        const classesData = resClasses.data.data || resClasses.data;
        setClassList(Array.isArray(classesData) ? classesData : []);

        let materialCount = 0;
        if (classesData.length > 0) {
          setSelectedClassForStats(classesData[0].id);
          const resMat = await api.get(`/materials/${classesData[0].id}`);
          const matData = resMat.data.data || resMat.data;
          materialCount = Array.isArray(matData) ? matData.length : 0;
        }

        setStats({
          totalMateri: materialCount,
          totalKelas: classesData.length,
        });
      } catch (err) {
        console.error('Gagal memuat statistik dashboard', err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchDashboardStats();
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedClassForStats) return;

    const fetchTodayAttendanceSummary = async () => {
      try {
        const todayStr = getLocalDateString();
        const response = await api.get(`/attendances/${selectedClassForStats}?date=${todayStr}`);
        const attendanceData = response.data.data || [];

        let hadir = 0, izin = 0, sakit = 0, alpa = 0;
        attendanceData.forEach(item => {
          const status = item.status?.toLowerCase();
          if (status === 'hadir') hadir++;
          else if (status === 'izin') izin++;
          else if (status === 'sakit') sakit++;
          else if (status === 'alpa' || status === 'alpha') alpa++;
        });

        setTodaySummary({ hadir, izin, sakit, alpa });
      } catch (err) {
        setTodaySummary({ hadir: 0, izin: 0, sakit: 0, alpa: 0 });
      }
    };

    fetchTodayAttendanceSummary();
  }, [selectedClassForStats]);

  const handleLogout = () => {
    if(window.confirm('Apakah Anda yakin ingin keluar?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  const handleMaterialAdded = () => {
    setRefreshKey(oldKey => oldKey + 1);
    setActiveTab('list-materi'); // Otomatis pindah ke daftar materi setelah sukses buat
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <header className="bg-blue-900 text-white p-8 rounded-2xl border-l-8 border-yellow-400 shadow-lg mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Selamat datang, Guru {nama}!</h2>
            <p className="text-blue-100 text-sm md:text-base">Pusat kendali akademik, pemantauan kehadiran, dan pengelolaan materi siswa.</p>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="w-full md:w-1/4 bg-white p-6 rounded-2xl shadow-sm h-fit border-l-4 border-yellow-400 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-100">Menu Navigasi</h3>
              <nav className="flex flex-col gap-2">
                <button 
                  onClick={() => setActiveTab('utama')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'utama' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  🏠 Dashboard Utama
                </button>
                <button 
                  onClick={() => setActiveTab('buat-materi')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'buat-materi' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  ✍️ Buat Materi Baru
                </button>
                <button 
                  onClick={() => setActiveTab('list-materi')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'list-materi' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  📚 Daftar Materi
                </button>
                <button 
                  onClick={() => setActiveTab('buat-kuis')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'buat-kuis' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  🧠 Buat Soal Kuis
                </button>
                {/* 🛠️ Tombol Tab Input Absen oleh Guru */}
                <button 
                  onClick={() => setActiveTab('input-absen')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'input-absen' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  📝 Input Absen Siswa
                </button>
                <button 
                  onClick={() => setActiveTab('absen')}
                  className={`text-left px-4 py-3 rounded-lg font-semibold transition-all ${activeTab === 'absen' ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  📊 Rekap Absensi
                </button>
              </nav>
            </div>

            <button 
              onClick={handleLogout}
              className="mt-8 text-left px-4 py-3 rounded-lg font-bold text-red-600 hover:bg-red-50 transition-all border border-red-100"
            >
              🚪 Keluar (Logout)
            </button>
          </aside>

          <section className="w-full md:w-3/4">
            
            {activeTab === 'utama' && (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-blue-900 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Total Kelas Terdaftar</p>
                      <h4 className="text-3xl font-bold text-blue-900 mt-1">
                        {loadingStats ? '...' : stats.totalKelas} Kelas
                      </h4>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl text-2xl">🏫</div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Materi Diposting (Aktif)</p>
                      <h4 className="text-3xl font-bold text-gray-800 mt-1">
                        {loadingStats ? '...' : stats.totalMateri} Topik
                      </h4>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-xl text-2xl">📖</div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-green-600">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">Rekap Kehadiran Hari Ini</h3>
                      <p className="text-xs text-gray-400 mt-0.5">Menampilkan data absensi real-time tanggal hari ini</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-gray-600">Pilih Kelas:</label>
                      <select 
                        value={selectedClassForStats}
                        onChange={(e) => setSelectedClassForStats(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-xs font-medium"
                      >
                        {classList.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Hadir</span>
                      <span className="text-3xl font-extrabold text-green-800">{todaySummary.hadir}</span>
                      <span className="block text-[10px] text-green-600 mt-1">Siswa</span>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">Izin</span>
                      <span className="text-3xl font-extrabold text-blue-800">{todaySummary.izin}</span>
                      <span className="block text-[10px] text-blue-600 mt-1">Siswa</span>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-yellow-700 uppercase tracking-wider mb-1">Sakit</span>
                      <span className="text-3xl font-extrabold text-yellow-800">{todaySummary.sakit}</span>
                      <span className="block text-[10px] text-yellow-600 mt-1">Siswa</span>
                    </div>

                    <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-red-700 uppercase tracking-wider mb-1">Alpa</span>
                      <span className="text-3xl font-extrabold text-red-800">{todaySummary.alpa}</span>
                      <span className="block text-[10px] text-red-600 mt-1">Siswa</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Tabel Riwayat Rekap Absensi</h3>
                  <AttendanceList />
                </div>
              </div>
            )}

            {activeTab === 'buat-materi' && (
              <AddMaterial onMaterialAdded={handleMaterialAdded} />
            )}

            {activeTab === 'list-materi' && (
              <MaterialList key={refreshKey} />
            )}

            {activeTab === 'buat-kuis' && (
              <AddQuiz />
            )}

            {/* 🛠️ Tampilan Tab Input Absen Siswa oleh Guru */}
            {activeTab === 'input-absen' && (
              <TeacherAttendanceInput />
            )}

            {activeTab === 'absen' && (
              <AttendanceList />
            )}

          </section>

        </div>
      </div>
    </main>
  );
};

export default DashboardGuru;