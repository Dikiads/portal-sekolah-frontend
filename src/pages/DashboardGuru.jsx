import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import AddMaterial from '../components/AddMaterial';
import MaterialList from '../components/MaterialList';
import AttendanceList from '../components/AttendanceList';
import AddQuiz from '../components/AddQuiz';
import TeacherAttendanceInput from '../components/TeacherAttendanceInput';
import api from '../utils/api';

const DashboardGuru = () => {
  const nama = localStorage.getItem('nama') || 'Guru';
  const [activeTab, setActiveTab] = useState('utama');
  const navigate = useNavigate();
  
  const [refreshKey, setRefreshKey] = useState(0);
  const [stats, setStats] = useState({ totalMateri: 0, totalKelas: 0 });
  const [classList, setClassList] = useState([]);
  const [selectedClassForStats, setSelectedClassForStats] = useState('');
  const [todaySummary, setTodaySummary] = useState({ hadir: 0, izin: 0, sakit: 0, alpa: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  const getLocalDateString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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

        setStats({ totalMateri: materialCount, totalKelas: classesData.length });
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
    Swal.fire({
      title: 'Keluar Aplikasi?',
      text: 'Apakah Anda yakin ingin keluar dari akun ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1e3a8a',
      cancelButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        navigate('/login');
      }
    });
  };

  const handleMaterialAdded = () => {
    setRefreshKey(oldKey => oldKey + 1);
    setActiveTab('list-materi');
  };

  const menuItems = [
    { id: 'utama', label: 'Dashboard', icon: 'fa-solid fa-house' },
    { id: 'buat-materi', label: 'Buat Materi', icon: 'fa-solid fa-pen-nib' },
    { id: 'list-materi', label: 'Materi', icon: 'fa-solid fa-book-open' },
    { id: 'buat-kuis', label: 'Kuis', icon: 'fa-solid fa-brain' },
    { id: 'input-absen', label: 'Input Absen', icon: 'fa-solid fa-clipboard-user' },
    { id: 'absen', label: 'Rekap', icon: 'fa-solid fa-chart-pie' },
  ];

  return (
    <main className="min-h-screen bg-gray-50 pb-24 md:pb-10 p-4 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <header className="bg-blue-900 text-white p-6 md:p-8 rounded-2xl border-l-8 border-yellow-400 shadow-lg mb-6 md:mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-xl md:text-3xl font-bold mb-1 md:mb-2">Selamat datang, Guru {nama}!</h2>
            <p className="text-blue-100 text-xs md:text-base">Pusat kendali akademik dan pemantauan siswa.</p>
          </div>
          <button 
            onClick={handleLogout}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-sm hover:bg-red-700 transition-all shadow"
          >
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </header>

        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="hidden md:flex md:w-1/4 bg-white p-6 rounded-2xl shadow-sm h-fit border-l-4 border-yellow-400 flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-100">Menu Navigasi</h3>
              <nav className="flex flex-col gap-2">
                {menuItems.map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-3 ${activeTab === item.id ? 'bg-blue-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    <i className={`${item.icon} w-5 text-center`}></i> {item.label}
                  </button>
                ))}
              </nav>
            </div>
            <button 
              onClick={handleLogout}
              className="mt-8 text-left px-4 py-3 rounded-lg font-bold text-red-600 hover:bg-red-50 transition-all border border-red-100 flex items-center gap-3"
            >
              <i className="fa-solid fa-right-from-bracket w-5 text-center"></i> Keluar (Logout)
            </button>
          </aside>

          <section className="w-full md:w-3/4">
            {activeTab === 'utama' && (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-blue-900 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Total Kelas Terdaftar</p>
                      <h4 className="text-3xl font-bold text-blue-900 mt-1">{loadingStats ? '...' : stats.totalKelas} Kelas</h4>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl text-2xl text-blue-900"><i className="fa-solid fa-school"></i></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Materi Diposting</p>
                      <h4 className="text-3xl font-bold text-gray-800 mt-1">{loadingStats ? '...' : stats.totalMateri} Topik</h4>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-xl text-2xl text-yellow-600"><i className="fa-solid fa-book-bookmark"></i></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-green-600">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">Rekap Kehadiran Hari Ini</h3>
                      <p className="text-xs text-gray-400 mt-0.5">Real-time tanggal hari ini</p>
                    </div>
                    <select 
                      value={selectedClassForStats}
                      onChange={(e) => setSelectedClassForStats(e.target.value)}
                      className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-xs font-medium"
                    >
                      {classList.map((c) => (
                        <option key={c.id} value={c.id}>{c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-green-700 uppercase">Hadir</span>
                      <span className="text-3xl font-extrabold text-green-800">{todaySummary.hadir}</span>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-blue-700 uppercase">Izin</span>
                      <span className="text-3xl font-extrabold text-blue-800">{todaySummary.izin}</span>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-yellow-700 uppercase">Sakit</span>
                      <span className="text-3xl font-extrabold text-yellow-800">{todaySummary.sakit}</span>
                    </div>
                    <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-red-700 uppercase">Alpa</span>
                      <span className="text-3xl font-extrabold text-red-800">{todaySummary.alpa}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Tabel Riwayat Rekap Absensi</h3>
                  <AttendanceList />
                </div>
              </div>
            )}

            {activeTab === 'buat-materi' && <AddMaterial onMaterialAdded={handleMaterialAdded} />}
            {activeTab === 'list-materi' && <MaterialList key={refreshKey} />}
            {activeTab === 'buat-kuis' && <AddQuiz />}
            {activeTab === 'input-absen' && <TeacherAttendanceInput />}
            {activeTab === 'absen' && <AttendanceList />}
          </section>

        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg flex justify-around items-center py-2 px-1 z-50">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center w-full py-1 text-[10px] font-semibold transition-all ${
              activeTab === item.id ? 'text-blue-900 scale-105' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <i className={`${item.icon} text-lg mb-0.5`}></i>
            <span className="truncate w-full text-center">{item.label}</span>
          </button>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center w-full py-1 text-[10px] font-semibold text-red-500"
        >
          <i className="fa-solid fa-right-from-bracket text-lg mb-0.5"></i>
          <span>Keluar</span>
        </button>
      </div>
    </main>
  );
};

export default DashboardGuru;