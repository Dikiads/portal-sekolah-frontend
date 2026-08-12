import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const AttendanceList = () => {
  const [classList, setClassList] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  
  const [filterMode, setFilterMode] = useState('tanggal');
  
  // Memperbaiki string tanggal hari ini sesuai waktu lokal device
  const getLocalDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateString();
  const currentMonthStr = todayStr.substring(0, 7);
  
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await api.get('/classes');
        const data = response.data.data || response.data;
        setClassList(Array.isArray(data) ? data : []);
        if (data.length > 0) setSelectedClass(data[0].id);
      } catch (err) {
        setError('Gagal memuat daftar kelas');
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (!selectedClass) return;

    const fetchAttendanceReport = async () => {
      setLoading(true);
      setError('');
      try {
        // Menembak endpoint sesuai backend: /attendances/:classId?date=YYYY-MM-DD
        const response = await api.get(`/attendances/${selectedClass}?date=${selectedDate}`);
        const data = response.data.data || response.data;
        setAttendanceData(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('Gagal memuat rekap absensi.');
        setAttendanceData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceReport();
  }, [selectedClass, selectedDate]);

  // Filter tambahan di sisi frontend untuk mode tanggal, bulan, dan rentang
  const filteredData = attendanceData.filter(item => {
    if (!item.check_in_time) return false;
    const itemDateStr = item.check_in_time.split('T')[0];

    if (filterMode === 'tanggal') {
      return itemDateStr === selectedDate;
    } else if (filterMode === 'bulan') {
      return itemDateStr.startsWith(selectedMonth);
    } else if (filterMode === 'rentang') {
      return itemDateStr >= startDate && itemDateStr <= endDate;
    }
    return true;
  });

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <header className="mb-6 flex flex-col gap-4 border-b pb-4 border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-blue-900">Rekapitulasi Kehadiran Siswa</h3>
            <p className="text-xs text-gray-400 mt-1">Kelola dan pantau laporan kehadiran siswa berdasarkan filter waktu.</p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-gray-600">Kelas:</label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm font-medium"
            >
              {classList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex rounded-lg bg-gray-200 p-1">
            <button
              onClick={() => setFilterMode('tanggal')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${filterMode === 'tanggal' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Per Tanggal
            </button>
            <button
              onClick={() => setFilterMode('bulan')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${filterMode === 'bulan' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Per Bulan
            </button>
            <button
              onClick={() => setFilterMode('rentang')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${filterMode === 'rentang' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Rentang Tanggal
            </button>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {filterMode === 'tanggal' && (
              <div className="flex items-center gap-2 w-full">
                <span className="text-xs font-semibold text-gray-600">Tanggal:</span>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg bg-white text-sm w-full"
                />
              </div>
            )}

            {filterMode === 'bulan' && (
              <div className="flex items-center gap-2 w-full">
                <span className="text-xs font-semibold text-gray-600">Bulan:</span>
                <input 
                  type="month" 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg bg-white text-sm w-full"
                />
              </div>
            )}

            {filterMode === 'rentang' && (
              <div className="flex items-center gap-2 w-full flex-wrap sm:flex-nowrap">
                <span className="text-xs font-semibold text-gray-600">Dari:</span>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg bg-white text-xs"
                />
                <span className="text-xs font-semibold text-gray-600">s/d:</span>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg bg-white text-xs"
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {loading ? (
        <p className="text-gray-500 animate-pulse py-6 text-center">Memuat rekap absensi...</p>
      ) : error ? (
        <div role="alert" className="bg-red-100 text-red-700 p-4 rounded-lg text-sm">{error}</div>
      ) : filteredData.length === 0 ? (
        <p className="text-gray-500 italic py-6 text-center">Tidak ada data kehadiran untuk periode waktu yang dipilih.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-900 text-white text-sm">
                <th className="p-3 font-semibold rounded-tl-lg">No</th>
                <th className="p-3 font-semibold">Nama Siswa</th>
                <th className="p-3 font-semibold">Status Kehadiran</th>
                <th className="p-3 font-semibold rounded-tr-lg">Waktu Check-In</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => {
                const status = item.status?.toLowerCase();
                let badgeColor = 'bg-gray-100 text-gray-700';
                if (status === 'hadir') badgeColor = 'bg-green-100 text-green-800';
                else if (status === 'izin') badgeColor = 'bg-blue-100 text-blue-800';
                else if (status === 'sakit') badgeColor = 'bg-yellow-100 text-yellow-800';
                else if (status === 'alpa' || status === 'alpha') badgeColor = 'bg-red-100 text-red-800';

                return (
                  <tr key={item.id || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-sm text-gray-600 font-medium">{index + 1}</td>
                    <td className="p-3 text-sm font-bold text-gray-800">{item.nama || item.User?.nama || 'Siswa'}</td>
                    <td className="p-3 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${badgeColor}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-gray-500">
                      {item.check_in_time ? new Date(item.check_in_time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AttendanceList;