import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import QuizSection from '../components/QuizSection'; // 🛠️ Tambahan komponen kuis siswa

const MaterialDetail = () => {
  const { id } = useParams(); // Mengambil ID materi dari URL
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  
  const [material, setMaterial] = useState(null);
  const [readers, setReaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        
        // 1. Ambil detail materi dari backend
        const resMaterial = await api.get(`/materials/detail/${id}`);
        const dataMaterial = resMaterial.data.data || resMaterial.data;
        setMaterial(dataMaterial);

        // 2. Jika Siswa, otomatis tembak API untuk mencatat status "Sudah Baca"
        if (role === 'siswa') {
          try {
            await api.post(`/materials/${id}/read`);
          } catch (err) {
            console.log('Siswa sudah membaca materi ini sebelumnya atau gagal mencatat', err);
          }
        }

        // 3. Jika Guru, tarik daftar siapa saja yang sudah membaca
        if (role === 'guru') {
          try {
            const resReaders = await api.get(`/materials/${id}/readers`);
            const dataReaders = resReaders.data.data || resReaders.data;
            setReaders(Array.isArray(dataReaders) ? dataReaders : []);
          } catch (err) {
            console.log('Gagal menarik data pembaca', err);
          }
        }

        setLoading(false);
      } catch (err) {
        setError('Gagal memuat materi. Mungkin materi tidak ditemukan atau koneksi bermasalah.');
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id, role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-900 border-solid"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 md:p-10 flex flex-col items-center">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4 max-w-2xl w-full text-center">{error}</div>
        <button onClick={() => navigate(-1)} className="text-blue-900 font-bold hover:underline">⬅ Kembali</button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Tombol Kembali */}
        <button 
          onClick={() => navigate(-1)} 
          className="mb-6 flex items-center text-blue-900 font-bold hover:underline bg-white px-4 py-2 rounded-lg shadow-sm w-fit"
        >
          ⬅ Kembali ke Dashboard
        </button>

        {/* Konten Materi Utama */}
        <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border-t-8 border-yellow-400">
          <header className="mb-8 border-b border-gray-100 pb-6">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-2">{material.title}</h1>
            <p className="text-sm text-gray-400">
              Diposting pada: {new Date(material.created_at || material.createdAt).toLocaleDateString('id-ID')}
            </p>
          </header>

          <article className="prose max-w-none text-gray-700 mb-8 whitespace-pre-wrap leading-relaxed">
            {material.description}
          </article>

          {material.fileUrl && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 inline-block">
              <span className="text-sm font-semibold text-blue-900 block mb-1">Lampiran File:</span>
              <a 
                href={material.fileUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-blue-600 hover:text-blue-800 font-bold underline flex items-center gap-2"
              >
                📂 Buka Dokumen
              </a>
            </div>
          )}
        </section>

        {/* Tombol Pengarah ke Halaman Ujian Kuis Khusus */}
{role === 'siswa' && (
  <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex flex-col md:flex-row items-center justify-between gap-4">
    <div>
      <h3 className="text-lg font-bold text-blue-900">Uji Pemahaman Materi Ini</h3>
      <p className="text-xs text-gray-500 mt-1">Kerjakan soal evaluasi pilihan ganda dengan batas waktu yang ditentukan.</p>
    </div>
    <button 
      onClick={() => navigate(`/quiz/${id}`)}
      className="px-6 py-3 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-md w-full md:w-auto text-center"
    >
      🚀 Mulai Kerjakan Kuis
    </button>
  </div>
)}

        {/* Laporan Pembaca (Hanya Muncul di Akun Guru) */}
        {role === 'guru' && (
          <section className="mt-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-4 border-blue-900">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Laporan Aktivitas Membaca
            </h3>
            
            {readers.length === 0 ? (
              <p className="text-gray-500 italic">Belum ada siswa yang membuka materi ini.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-blue-900 text-white">
                      <th className="p-3 font-semibold rounded-tl-lg text-sm">Nama Siswa</th>
                      <th className="p-3 font-semibold rounded-tr-lg text-sm">Waktu Membaca</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readers.map((r, idx) => (
                      <tr key={idx} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                        <td className="p-3 font-medium text-gray-700 text-sm">
                          {r.User?.nama || r.nama_siswa || r.nama || `Siswa ID: ${r.user_id}`}
                        </td>
                        <td className="p-3 text-gray-500 text-sm">
                          {r.read_at ? new Date(r.read_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </div>
    </main>
  );
};

export default MaterialDetail;