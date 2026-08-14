import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import MaterialList from '../components/MaterialList';
import StudentAttendance from '../components/StudentAttendance';
import api from '../utils/api';

const DashboardSiswa = () => {
  const nama = localStorage.getItem('nama') || 'Siswa';
  const studentClassId = localStorage.getItem('classId');
  
  const [activeTab, setActiveTab] = useState('utama');
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    readMaterials: [],
    totalMaterialsCount: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStudentProgress = async () => {
      try {
        setLoadingStats(true);
        const todayStr = new Date().toISOString().split('T')[0];
        let attendanceCounts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
        
        if (studentClassId) {
          try {
            const resAttendance = await api.get(`/attendances/${studentClassId}?date=${todayStr}`);
            const attList = resAttendance.data.data || resAttendance.data;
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

          const resMaterials = await api.get(`/materials/${studentClassId}`);
          const materialList = resMaterials.data.data || resMaterials.data;
          const totalMat = Array.isArray(materialList) ? materialList.length : 0;

          let readList = [];
          if (Array.isArray(materialList) && materialList.length > 0) {
            for (let mat of materialList) {
              try {
                const resReaders = await api.get(`/materials/${mat.id}/readers`);
                const readers = resReaders.data.data || resReaders.data;
                const isReadByMe = readers.some(r => r.nama === nama || r.User?.nama === nama);
                if (isReadByMe) readList.push(mat);
              } catch (err) {}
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

  const studentMenuItems = [
    { id: 'utama', label: 'Dashboard', icon: 'fa-solid fa-house' },
    { id: 'materi', label: 'Materi', icon: 'fa-solid fa-book-open' },
    { id: 'absen', label: 'Absensi', icon: 'fa-solid fa-clipboard-user' },
  ];

  return (
    <main className="min-h-screen bg-gray-50 pb-24 md:pb-10 p-4 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <header className="bg-white p-6 md:p-8 rounded-2xl border-t-8 border-yellow-400 shadow-md mb-6 md:mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-xl md:text-3xl font-bold text-blue-900 mb-1 md:mb-2">Halo, {nama}!</h2>
            <p className="text-gray-500 text-xs md:text-base">Selamat belajar, pantau kehadiran dan materi belajarmu.</p>
          </div>
          <button 
            onClick={handleLogout}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-sm hover:bg-red-700 transition-all shadow"
          >
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </header>

        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="hidden md:flex md:w-1/4 bg-white p-6 rounded-2xl shadow-sm h-fit border-l-4 border-blue-900 flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-100">Menu Navigasi</h3>
              <nav className="flex flex-col gap-2">
                {studentMenuItems.map((item) => (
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
                      <p className="text-sm font-semibold text-gray-500">Kehadiran (Hadir)</p>
                      <h4 className="text-3xl font-bold text-blue-900 mt-1">{loadingStats ? '...' : `${summary.totalHadir} Kali`}</h4>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl text-2xl text-blue-900"><i className="fa-solid fa-circle-check"></i></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Materi Selesai Dibaca</p>
                      <h4 className="text-3xl font-bold text-gray-800 mt-1">{loadingStats ? '...' : `${summary.readMaterials.length} / ${summary.totalMaterialsCount}`}</h4>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-xl text-2xl text-yellow-600"><i className="fa-solid fa-book-open-reader"></i></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-green-600">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">Statistik Riwayat Kehadiran</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-green-700 uppercase">Hadir</span>
                      <span className="text-2xl font-extrabold text-green-800">{summary.totalHadir}</span>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-blue-700 uppercase">Izin</span>
                      <span className="text-2xl font-extrabold text-blue-800">{summary.totalIzin}</span>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-yellow-700 uppercase">Sakit</span>
                      <span className="text-2xl font-extrabold text-yellow-800">{summary.totalSakit}</span>
                    </div>
                    <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-center">
                      <span className="block text-xs font-bold text-red-700 uppercase">Alpa</span>
                      <span className="text-2xl font-extrabold text-red-800">{summary.totalAlpa}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-blue-900">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Materi yang Sudah Diselesaikan</h3>
                  {summary.readMaterials.length === 0 ? (
                    <p className="text-gray-500 italic text-sm">Belum ada materi yang kamu baca. Yuk, buka menu Materi!</p>
                  ) : (
                    <ul className="divide-y divide-gray-100">
                      {summary.readMaterials.map((mat, idx) => (
                        <li key={mat.id || idx} className="py-3 flex justify-between items-center">
                          <span className="text-sm font-semibold text-gray-700"><i className="fa-solid fa-bookmark text-blue-900 mr-2"></i> {mat.title}</span>
                          <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-bold">Selesai</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-2">
                  <StudentAttendance />
                </div>
              </div>
            )}

            {activeTab === 'materi' && <MaterialList />}
            {activeTab === 'absen' && <StudentAttendance />}
          </section>

        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg flex justify-around items-center py-2 px-1 z-50">
        {studentMenuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center w-full py-1 text-xs font-semibold transition-all ${
              activeTab === item.id ? 'text-blue-900 scale-105' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <i className={`${item.icon} text-xl mb-0.5`}></i>
            <span>{item.label}</span>
          </button>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center w-full py-1 text-xs font-semibold text-red-500"
        >
          <i className="fa-solid fa-right-from-bracket text-xl mb-0.5"></i>
          <span>Keluar</span>
        </button>
      </div>
    </main>
  );
};

export default DashboardSiswa;