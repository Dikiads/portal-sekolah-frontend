import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import api from '../utils/api';

const AddMaterial = ({ onMaterialAdded }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  
  const [classId, setClassId] = useState('');
  const [classList, setClassList] = useState([]);
  
  const [subjectId, setSubjectId] = useState('');
  const [subjectList, setSubjectList] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const resClasses = await api.get('/classes');
        const classesData = resClasses.data.data || resClasses.data;
        setClassList(Array.isArray(classesData) ? classesData : []);
        if (classesData.length > 0) setClassId(classesData[0].id);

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

  const formatDriveLink = (url) => {
    if (!url) return '';
    if (url.includes('/view')) {
      return url.replace(/\/view.*$/, '/preview');
    }
    return url;
  };

  const formatYouTubeLink = (url) => {
    if (!url) return '';
    if (url.includes('watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    } else if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'www.youtube.com/embed/');
    }
    return url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!classId || !subjectId) {
      Swal.fire('Peringatan', 'Kelas dan Mata Pelajaran wajib dipilih!', 'warning');
      setLoading(false);
      return;
    }

    try {
      const formattedFile = formatDriveLink(fileUrl);
      const formattedVideo = formatYouTubeLink(videoUrl);

      await api.post('/materials', { 
        classId, 
        subjectId, 
        title, 
        description, 
        fileUrl: formattedFile,
        videoUrl: formattedVideo
      });
      
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Materi berhasil ditambahkan!',
        timer: 2000,
        showConfirmButton: false
      });

      setTitle('');
      setDescription('');
      setFileUrl('');
      setVideoUrl('');
      
      if (onMaterialAdded) onMaterialAdded();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Gagal menambahkan materi.';
      Swal.fire('Gagal', errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <h3 className="text-xl font-bold text-blue-900 mb-6">
        <i className="fa-solid fa-pen-to-square mr-2"></i> Posting Materi Baru
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
          <label className="block text-gray-700 text-sm font-bold mb-2">URL Lampiran Dokumen PDF / Google Drive (Opsional)</label>
          <input 
            type="url" 
            value={fileUrl} 
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/.../view"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </fieldset>

        <fieldset className="border-none p-0 mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">URL Video YouTube (Opsional)</label>
          <input 
            type="url" 
            value={videoUrl} 
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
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
          <i className="fa-solid fa-cloud-arrow-up mr-2"></i> {loading ? 'Mengirim...' : 'Posting Materi'}
        </button>
      </form>
    </section>
  );
};

export default AddMaterial;