import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const MaterialList = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // State khusus Guru untuk filter kelas
  const [classList, setClassList] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const studentClassId = localStorage.getItem('classId');

  // 1. Logic Penentuan Kelas
  useEffect(() => {
    if (role === 'guru') {
      // Jika Guru: Ambil daftar kelas dari API untuk dimasukkan ke Dropdown
      const fetchClasses = async () => {
        try {
          const response = await api.get('/classes');
          const data = response.data.data || response.data;
          setClassList(Array.isArray(data) ? data : []);
          
          if (data.length > 0) {
            setSelectedClass(data[0].id); // Pilih kelas pertama sebagai default
          }
        } catch (err) {
          console.error('Gagal mengambil daftar kelas', err);
        }
      };
      fetchClasses();
    } else if (role === 'siswa' && studentClassId) {
      // Jika Siswa: Langsung set kelas dari memori (localStorage)
      setSelectedClass(studentClassId);
    }
  }, [role, studentClassId]);

  // 2. Logic Ambil Materi berdasarkan selectedClass
  useEffect(() => {
    // Jangan menembak API jika kelas belum terpilih
    if (!selectedClass) return; 

    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(`/materials/${selectedClass}`);
        const data = response.data.data || response.data;
        setMaterials(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('Gagal mengambil daftar materi');
      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, [selectedClass]); // Akan re-fetch otomatis jika selectedClass berubah (saat guru ganti dropdown)

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <header className="mb-6 border-b-2 border-gray-100 pb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h3 className="text-xl font-bold text-blue-900">Materi Pelajaran</h3>
        
        {/* Dropdown Filter Kelas (HANYA MUNCUL UNTUK GURU) */}
        {role === 'guru' && (
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-gray-600">Filter Kelas:</label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
            >
              {classList.length === 0 ? (
                <option value="">Memuat...</option>
              ) : (
                classList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}
                  </option>
                ))
              )}
            </select>
          </div>
        )}
      </header>

      {loading ? (
        <p className="text-gray-500 animate-pulse mt-4">Memuat materi...</p>
      ) : error ? (
        <div role="alert" className="bg-red-100 text-red-700 p-4 rounded-lg mt-4">{error}</div>
      ) : materials.length === 0 ? (
        <p className="text-gray-500">Belum ada materi yang diposting untuk kelas ini.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow bg-gray-50 flex flex-col justify-between">
              <div>
                <h4 className="text-lg font-bold text-gray-800">{item.title}</h4>
                <p className="text-xs text-gray-400 mt-1 mb-3">
                  Diposting: {new Date(item.created_at || item.createdAt).toLocaleDateString('id-ID')}
                </p>
                <p className="text-sm text-gray-600 mb-4 whitespace-pre-line">
                  {item.description?.length > 80 
                    ? item.description.substring(0, 80) + '...' 
                    : item.description}
                </p>
              </div>
              
              <button 
                onClick={() => navigate(`/materi/${item.id}`)}
                className="w-full py-2 bg-blue-100 text-blue-800 font-semibold rounded-lg hover:bg-blue-200 transition-colors text-sm mt-4"
              >
                Baca Selengkapnya ➔
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default MaterialList;