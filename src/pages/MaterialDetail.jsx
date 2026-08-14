import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const MaterialDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  
  const [material, setMaterial] = useState(null);
  const [readers, setReaders] = useState([]);
  const [quizResults, setQuizResults] = useState([]); // 🛠️ State rekap nilai kuis (Penyebab blank putih sebelumnya)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const resMaterial = await api.get(`/materials/detail/${id}`);
        const dataMaterial = resMaterial.data.data || resMaterial.data;
        setMaterial(dataMaterial);

        if (role === 'siswa') {
          try {
            await api.post(`/materials/${id}/read`);
          } catch (err) {
            console.log('Status baca gagal dicatat', err);
          }
        }

        if (role === 'guru') {
          try {
            // Tarik laporan pembaca materi
            const resReaders = await api.get(`/materials/${id}/readers`);
            const dataReaders = resReaders.data.data || resReaders.data;
            setReaders(Array.isArray(dataReaders) ? dataReaders : []);
          } catch (err) {
            console.log('Gagal menarik data pembaca', err);
          }

          try {
            // 🛠️ Tarik rekap nilai kuis siswa berdasarkan material ID
            const resQuizResults = await api.get(`/quizzes/results/${id}`);
            const dataQuizResults = resQuizResults.data.data || resQuizResults.data;
            setQuizResults(Array.isArray(dataQuizResults) ? dataQuizResults : []);
          } catch (err) {
            console.log('Gagal menarik rekap nilai kuis', err);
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
      <div className="min-h-screen bg-gray-50 p-6 flex flex-col justify-center items-center">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4 max-w-2xl w-full text-center">
          <i className="fa-solid fa-triangle-exclamation text-2xl mb-2 block"></i>
          {error}
        </div>
        <button onClick={() => navigate(-1)} className="text-blue-900 font-bold hover:underline flex items-center gap-2">
          <i className="fa-solid fa-arrow-left"></i> Kembali
        </button>
      </div>
    );
  }

  const videoUrl = material.video_url || material.videoUrl;
  const fileUrl = material.file_url || material.fileUrl;

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-10 font-sans pb-24">
      <div className="max-w-4xl mx-auto">
        
        <button 
          onClick={() => navigate(-1)} 
          className="mb-6 flex items-center gap-2 text-blue-900 font-bold hover:bg-blue-50 bg-white px-4 py-2 rounded-lg shadow-sm w-fit transition-colors border border-gray-100"
        >
          <i className="fa-solid fa-arrow-left"></i> Kembali ke Dashboard
        </button>

        <section className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border-t-8 border-yellow-400">
          <header className="mb-8 border-b border-gray-100 pb-6">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-2">{material.title}</h1>
            <p className="text-sm text-gray-400">
              <i className="fa-regular fa-clock mr-1"></i> Diposting pada: {new Date(material.created_at || material.createdAt).toLocaleDateString('id-ID')}
            </p>
          </header>

          <article className="prose max-w-none text-gray-700 mb-8 whitespace-pre-wrap leading-relaxed text-base bg-gray-50 p-5 rounded-xl border border-gray-100">
            {material.description}
          </article>

          {videoUrl && (
            <div className="mb-8 flex flex-col gap-2">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                <i className="fa-brands fa-youtube text-red-600 mr-2 text-lg"></i>Video Pembelajaran:
              </span>
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md bg-black">
                <iframe
                  src={videoUrl}
                  title={`Video ${material.title}`}
                  className="absolute top-0 left-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {fileUrl && (
            <div className="mb-8 flex flex-col gap-2">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                <i className="fa-solid fa-file-pdf text-red-500 mr-2 text-lg"></i>Modul / Dokumen:
              </span>
              <div className="w-full h-[500px] md:h-[700px] border border-gray-200 rounded-xl overflow-hidden shadow-inner bg-gray-50">
                <iframe
                  src={fileUrl}
                  title={`Dokumen ${material.title}`}
                  className="w-full h-full"
                ></iframe>
              </div>
            </div>
          )}
        </section>

        {role === 'siswa' && (
          <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm border-t-4 border-yellow-400 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-blue-900">Uji Pemahaman Materi Ini</h3>
              <p className="text-xs text-gray-500 mt-1">Kerjakan soal evaluasi dengan batas waktu.</p>
            </div>
            <button 
              onClick={() => navigate(`/quiz/${id}`)}
              className="px-6 py-3 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-md w-full md:w-auto text-center flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-rocket"></i> Mulai Kerjakan Kuis
            </button>
          </div>
        )}

        {role === 'guru' && (
          <section className="mt-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-4 border-blue-900">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              <i className="fa-solid fa-users-viewfinder mr-2 text-blue-600"></i> Laporan Aktivitas Membaca
            </h3>
            
            {readers.length === 0 ? (
              <p className="text-gray-500 italic">Belum ada siswa yang membuka materi ini.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-blue-900 text-white">
                      <th className="p-4 font-semibold text-sm">Nama Siswa</th>
                      <th className="p-4 font-semibold text-sm">Waktu Membaca</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readers.map((r, idx) => (
                      <tr key={idx} className={`border-b border-gray-100 hover:bg-blue-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                        <td className="p-4 font-medium text-gray-700 text-sm flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-bold">
                            {(r.User?.nama || r.nama_siswa || r.nama || '?')[0].toUpperCase()}
                          </div>
                          {r.User?.nama || r.nama_siswa || r.nama || `Siswa ID: ${r.user_id}`}
                        </td>
                        <td className="p-4 text-gray-500 text-sm">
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

        {role === 'guru' && (
          <section className="mt-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-4 border-yellow-400">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              <i className="fa-solid fa-award mr-2 text-yellow-600"></i> Rekap Nilai Kuis Siswa
            </h3>
            
            {quizResults.length === 0 ? (
              <p className="text-gray-500 italic">Belum ada siswa yang mengumpulkan kuis ini.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-yellow-500 text-white">
                      <th className="p-4 font-semibold text-sm">Nama Siswa</th>
                      <th className="p-4 font-semibold text-sm">Nilai (Skor)</th>
                      <th className="p-4 font-semibold text-sm">Waktu Pengumpulan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizResults.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-yellow-50/50">
                        <td className="p-4 font-medium text-gray-700 text-sm">{item.nama_siswa}</td>
                        <td className="p-4 font-bold text-blue-900 text-sm">
                          <span className={`px-2.5 py-1 rounded-full text-xs ${item.score >= 75 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {item.score}
                          </span>
                        </td>
                        <td className="p-4 text-gray-500 text-sm">
                          {new Date(item.submitted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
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