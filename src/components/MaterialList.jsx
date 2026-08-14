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

  // 🛠️ State tambahan untuk Modal / Detail Materi aktif yang sedang dibuka
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const studentClassId = localStorage.getItem('classId');

  // 1. Logic Penentuan Kelas
  useEffect(() => {
    if (role === 'guru') {
      const fetchClasses = async () => {
        try {
          const response = await api.get('/classes');
          const data = response.data.data || response.data;
          setClassList(Array.isArray(data) ? data : []);
          if (data.length > 0) {
            setSelectedClass(data[0].id);
          }
        } catch (err) {
          console.error('Gagal mengambil daftar kelas', err);
        }
      };
      fetchClasses();
    } else if (role === 'siswa' && studentClassId) {
      setSelectedClass(studentClassId);
    }
  }, [role, studentClassId]);

  // 2. Logic Ambil Materi berdasarkan selectedClass
  useEffect(() => {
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
  }, [selectedClass]);

  // Fungsi saat siswa/guru klik baca selengkapnya (bisa buka modal atau navigasi)
  const handleOpenDetail = async (item) => {
    setSelectedMaterial(item);
    // Catat aktivitas baca khusus untuk siswa
    if (role === 'siswa') {
      try {
        await api.post(`/materials/${item.id}/read`);
      } catch (err) {
        console.error('Gagal mencatat status baca', err);
      }
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <header className="mb-6 border-b-2 border-gray-100 pb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h3 className="text-xl font-bold text-blue-900">Materi Pelajaran</h3>
        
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
                onClick={() => handleOpenDetail(item)}
                className="w-full py-2 bg-blue-100 text-blue-800 font-semibold rounded-lg hover:bg-blue-200 transition-colors text-sm mt-4"
              >
                Baca & Tonton Materi ➔
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 🛠️ MODAL DETAIL MATERI (Mendukung Embed Video YouTube & PDF Google Drive) */}
      {selectedMaterial && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-2xl p-6 md:p-8 shadow-2xl flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            
            <header className="flex justify-between items-start border-b pb-4">
              <div>
                <h3 className="text-2xl font-bold text-blue-900">{selectedMaterial.title}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Diposting pada: {new Date(selectedMaterial.created_at || selectedMaterial.createdAt).toLocaleDateString('id-ID')}
                </p>
              </div>
              <button 
                onClick={() => setSelectedMaterial(null)}
                className="text-gray-400 hover:text-red-600 font-bold text-xl px-2"
              >
                ✕
              </button>
            </header>

            {/* Deskripsi Materi */}
            <div className="text-sm text-gray-700 whitespace-pre-line bg-gray-50 p-4 rounded-xl border">
              {selectedMaterial.description}
            </div>

            {/* 🎥 Embed Video YouTube (Jika ada) */}
            {selectedMaterial.video_url && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Video Pembelajaran:</span>
                <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md bg-black">
                  <iframe
                    src={selectedMaterial.video_url}
                    title={selectedMaterial.title}
                    className="absolute top-0 left-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}

            {/* 📄 Embed PDF Google Drive (Jika ada) */}
            {selectedMaterial.file_url && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Dokumen / Modul Pembelajaran:</span>
                <div className="w-full h-[450px] border border-gray-200 rounded-xl overflow-hidden shadow-inner bg-gray-50">
                  <iframe
                    src={selectedMaterial.file_url}
                    title={`Dokumen ${selectedMaterial.title}`}
                    className="w-full h-full"
                  ></iframe>
                </div>
              </div>
            )}

            <button 
              onClick={() => setSelectedMaterial(null)}
              className="w-full py-3 bg-gray-200 text-gray-800 rounded-xl font-bold hover:bg-gray-300 transition-colors"
            >
              Tutup
            </button>

          </div>
        </div>
      )}
    </section>
  );
};

export default MaterialList;