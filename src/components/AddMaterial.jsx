import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const AddMaterial = ({ onMaterialAdded }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  
  // State Kelas & Mapel
  const [classId, setClassId] = useState('');
  const [classList, setClassList] = useState([]);
  
  const [subjectId, setSubjectId] = useState('');
  const [subjectList, setSubjectList] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Ambil daftar Kelas dan Mata Pelajaran saat form dimuat
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        // 1. Ambil Kelas
        const resClasses = await api.get('/classes');
        const classesData = resClasses.data.data || resClasses.data;
        setClassList(Array.isArray(classesData) ? classesData : []);
        if (classesData.length > 0) setClassId(classesData[0].id);

        // 2. Ambil Mata Pelajaran (Endpoint baru yang kita buat di backend)
        const resSubjects = await api.get('/subjects');
        const subjectsData = resSubjects.data.data || resSubjects.data;
        setSubjectList(Array.isArray(subjectsData) ? subjectsData : []);
        if (subjectsData.length > 0) setSubjectId(subjectsData[0].id);

      } catch (err) {
        console.error('Gagal memuat data opsi form materi', err);
      }
    };
    fetchOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!classId || !subjectId) {
      setMessage({ type: 'error', text: 'Kelas dan Mata Pelajaran wajib dipilih!' });
      setLoading(false);
      return;
    }

    try {
      // Kirim data lengkap beserta subjectId ke backend
      await api.post('/materials', { 
        classId, 
        subjectId, // 🛠️ Tambahan mata pelajaran
        title, 
        description, 
        fileUrl 
      });
      
      setMessage({ type: 'success', text: 'Materi berhasil ditambahkan!' });
      
      setTitle('');
      setDescription('');
      setFileUrl('');
      
      if (onMaterialAdded) onMaterialAdded();
      
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Gagal menambahkan materi.';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <h3 className="text-xl font-bold text-blue-900 mb-6">Posting Materi Baru</h3>
      
      {message && (
        <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.type === 'error' ? '❌' : '✅'} {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Pilihan Kelas */}
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-sm font-bold mb-2">Target Kelas</label>
            <select 
              value={classId} 
              onChange={(e) => setClassId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              required
            >
              {classList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}
                </option>
              ))}
            </select>
          </fieldset>

          {/* Pilihan Mata Pelajaran */}
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-sm font-bold mb-2">Mata Pelajaran</label>
            <select 
              value={subjectId} 
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              required
            >
              {subjectList.length === 0 ? (
                <option value="">Belum ada data mapel...</option>
              ) : (
                subjectList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama_mapel} {s.kode_mapel ? `(${s.kode_mapel})` : ''}
                  </option>
                ))
              )}
            </select>
          </fieldset>
        </div>

        <fieldset className="border-none p-0 mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Judul Materi</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Bab 1 - Bilangan Bulat"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </fieldset>

        <fieldset className="border-none p-0 mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">URL Lampiran File (Opsional)</label>
          <input 
            type="url" 
            value={fileUrl} 
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="Link Google Drive / Dokumen..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </fieldset>

        <fieldset className="border-none p-0 mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">Deskripsi / Isi Materi</label>
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan isi materi atau instruksi untuk siswa di sini..."
            rows="5"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-y"
            required
          ></textarea>
        </fieldset>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-blue-900 text-white rounded-lg font-bold hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50"
        >
          {loading ? 'Mengirim...' : 'Posting Materi'}
        </button>
      </form>
    </section>
  );
};

export default AddMaterial;