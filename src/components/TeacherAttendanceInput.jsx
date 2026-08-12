import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const TeacherAttendanceInput = () => {
  const [classList, setClassList] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // 1. Ambil daftar kelas saat pertama load
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get('/classes');
        console.log('[DEBUG-CCTV] Response Kelas:', res.data); // Cek bentuk data kelas di Console F12
        const data = res.data.data || res.data;
        setClassList(Array.isArray(data) ? data : []);
        if (data.length > 0) setSelectedClass(data[0].id);
      } catch (err) {
        console.error('Gagal memuat kelas', err);
      }
    };
    fetchClasses();
  }, []);

  // 2. Ambil daftar siswa berdasarkan kelas yang dipilih
  useEffect(() => {
    if (!selectedClass) return;
    const fetchStudentsByClass = async () => {
      setLoading(true);
      try {
        console.log(`[DEBUG-CCTV] Mengambil siswa untuk classId: ${selectedClass}`);
        const res = await api.get(`/classes/${selectedClass}/students`);
        console.log('[DEBUG-CCTV] Response Siswa Mentah:', res.data); // Cek bentuk data siswa di Console F12

        const studentData = res.data.data || res.data;
        const validStudents = Array.isArray(studentData) ? studentData : [];
        
        console.log('[DEBUG-CCTV] Total Siswa Valid:', validStudents.length);
        setStudents(validStudents);

        // Default-kan semua status siswa menjadi 'Hadir'
        const initialStatus = {};
        validStudents.forEach(s => {
          initialStatus[s.id] = 'Hadir';
        });
        setAttendanceStatus(initialStatus);
      } catch (err) {
        console.error('[DEBUG-CCTV] Gagal mengambil siswa:', err.response?.data || err.message);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentsByClass();
  }, [selectedClass]);

  const handleStatusChange = (userId, status) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [userId]: status
    }));
  };

  const handleSubmitAll = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const attendanceList = Object.keys(attendanceStatus).map(userId => ({
      userId: Number(userId),
      status: attendanceStatus[userId]
    }));

    try {
      await api.post('/attendances/teacher-input', {
        classId: selectedClass,
        attendanceList
      });
      setMessage({ type: 'success', text: 'Absensi berhasil disimpan oleh Guru!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan absensi.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
        <div>
          <h3 className="text-xl font-bold text-blue-900">Input Absensi Siswa</h3>
          <p className="text-xs text-gray-400 mt-1">Pilih kelas lalu tentukan status kehadiran masing-masing siswa.</p>
        </div>

        {/* Dropdown Pilih Kelas */}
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

      {message && (
        <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.type === 'error' ? '❌' : '✅'} {message.text}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 animate-pulse py-6 text-center">Memuat daftar siswa...</p>
      ) : students.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-gray-500 italic mb-2">Tidak ada data siswa di kelas ini.</p>
          <p className="text-xs text-orange-600 font-medium">💡 Tips: Cek Console Browser (F12) untuk melihat hasil tangkapan data dari server.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmitAll}>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-900 text-white text-sm">
                  <th className="p-3 font-semibold rounded-tl-lg">No</th>
                  <th className="p-3 font-semibold">Nama Siswa</th>
                  <th className="p-3 font-semibold text-center rounded-tr-lg">Pilih Status Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, index) => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-sm text-gray-600 font-medium">{index + 1}</td>
                    <td className="p-3 text-sm font-bold text-gray-800">{s.nama}</td>
                    <td className="p-3 text-sm text-center">
                      <div className="inline-flex rounded-lg bg-gray-100 p-1 gap-1">
  {['Hadir', 'Izin', 'Sakit', 'Alpa'].map((st) => {
    const isActive = attendanceStatus[s.id] === st;
    let activeColor = 'bg-gray-200 text-gray-700';
    if (isActive) {
      if (st === 'Hadir') activeColor = 'bg-green-600 text-white shadow-sm';
      else if (st === 'Izin') activeColor = 'bg-blue-600 text-white shadow-sm';
      else if (st === 'Sakit') activeColor = 'bg-yellow-500 text-white shadow-sm';
      else if (st === 'Alpa') activeColor = 'bg-red-600 text-white shadow-sm';
    }
    return (
      <button
        type="button"
        key={st}
        onClick={() => handleStatusChange(s.id, st)}
        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${activeColor}`}
      >
        {st}
      </button>
    );
  })}
</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full py-3.5 bg-blue-900 text-white rounded-xl font-bold text-base hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Menyimpan Absensi...' : 'Simpan Absensi Kelas Ini'}
          </button>
        </form>
      )}
    </section>
  );
};

export default TeacherAttendanceInput;