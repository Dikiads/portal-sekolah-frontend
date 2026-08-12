import React, { useState } from 'react';
import api from '../utils/api';

const StudentAttendance = () => {
  const [status, setStatus] = useState('Hadir');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Ambil classId siswa yang sedang login dari memori browser
  const studentClassId = localStorage.getItem('classId');

  const handleAbsen = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!studentClassId) {
      setMessage({ type: 'error', text: 'Gagal: Data kelas siswa tidak ditemukan. Silakan Login ulang.' });
      setLoading(false);
      return;
    }

    try {
      // Mengirim classId dinamis sesuai kelas siswanya
      await api.post('/attendances', { 
        classId: Number(studentClassId), 
        status 
      });
      setMessage({ type: 'success', text: 'Absen berhasil dicatat!' });
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Gagal absen, coba lagi.';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <h3 className="text-xl font-bold text-blue-900 mb-4">Isi Absensi Hari Ini</h3>
      
      {message && (
        <div className={`p-4 rounded-lg mb-4 text-sm font-semibold ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.type === 'error' ? '❌' : '✅'} {message.text}
        </div>
      )}

      <form onSubmit={handleAbsen} className="flex flex-col sm:flex-row gap-4">
        <select 
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
          className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 flex-grow bg-white"
        >
          <option value="Hadir">Hadir</option>
          <option value="Sakit">Sakit</option>
          <option value="Izin">Izin</option>
          <option value="Alpa">Alpa</option>
        </select>
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-800 transition-colors disabled:opacity-50 shadow-md"
        >
          {loading ? 'Mengirim...' : 'Kirim Absen'}
        </button>
      </form>
    </section>
  );
};

export default StudentAttendance;