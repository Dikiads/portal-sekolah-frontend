import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const AddQuiz = () => {
  const [classList, setClassList] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [materialList, setMaterialList] = useState([]);
  
  // State Form Soal Kuis
  const [materialId, setMaterialId] = useState('');
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // 1. Ambil daftar kelas saat pertama kali load
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get('/classes');
        const data = res.data.data || res.data;
        setClassList(Array.isArray(data) ? data : []);
        if (data.length > 0) setSelectedClass(data[0].id);
      } catch (err) {
        console.error('Gagal memuat kelas', err);
      }
    };
    fetchClasses();
  }, []);

  // 2. Ambil daftar materi berdasarkan kelas yang dipilih
  useEffect(() => {
    if (!selectedClass) return;
    const fetchMaterials = async () => {
      try {
        const res = await api.get(`/materials/${selectedClass}`);
        const data = res.data.data || res.data;
        setMaterialList(Array.isArray(data) ? data : []);
        if (data.length > 0) {
          setMaterialId(data[0].id);
        } else {
          setMaterialId('');
        }
      } catch (err) {
        setMaterialList([]);
        setMaterialId('');
      }
    };
    fetchMaterials();
  }, [selectedClass]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!materialId) {
      setMessage({ type: 'error', text: 'Pilih materi tujuan kuis terlebih dahulu!' });
      setLoading(false);
      return;
    }

    try {
      await api.post('/quizzes', {
        materialId,
        question,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer
      });

      setMessage({ type: 'success', text: 'Soal kuis berhasil ditambahkan!' });
      // Reset form soal
      setQuestion('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectAnswer('A');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menambahkan soal.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm mb-8 border-t-4 border-blue-900">
      <h3 className="text-xl font-bold text-blue-900 mb-6">Buat Soal Kuis</h3>

      {message && (
        <div className={`p-4 rounded-lg mb-6 text-sm font-semibold ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.type === 'error' ? '❌' : '✅'} {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Filter Kelas */}
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-sm font-bold mb-2">Pilih Kelas</label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {classList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama_kelas || c.nama || c.name || `Kelas ${c.id}`}
                </option>
              ))}
            </select>
          </fieldset>

          {/* Pilih Materi Terkait */}
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-sm font-bold mb-2">Pilih Materi Target</label>
            <select 
              value={materialId}
              onChange={(e) => setMaterialId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              required
            >
              {materialList.length === 0 ? (
                <option value="">Tidak ada materi di kelas ini</option>
              ) : (
                materialList.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))
              )}
            </select>
          </fieldset>
        </div>

        {/* Pertanyaan Soal */}
        <fieldset className="border-none p-0 mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Pertanyaan Soal</label>
          <textarea 
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Tuliskan bunyi pertanyaan kuis di sini..."
            rows="3"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          ></textarea>
        </fieldset>

        {/* Pilihan Ganda (A, B, C, D) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-xs font-bold mb-1">Pilihan A</label>
            <input type="text" value={optionA} onChange={(e) => setOptionA(e.target.value)} placeholder="Jawaban A..." className="w-full p-2.5 border rounded-lg" required />
          </fieldset>
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-xs font-bold mb-1">Pilihan B</label>
            <input type="text" value={optionB} onChange={(e) => setOptionB(e.target.value)} placeholder="Jawaban B..." className="w-full p-2.5 border rounded-lg" required />
          </fieldset>
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-xs font-bold mb-1">Pilihan C</label>
            <input type="text" value={optionC} onChange={(e) => setOptionC(e.target.value)} placeholder="Jawaban C..." className="w-full p-2.5 border rounded-lg" required />
          </fieldset>
          <fieldset className="border-none p-0">
            <label className="block text-gray-700 text-xs font-bold mb-1">Pilihan D</label>
            <input type="text" value={optionD} onChange={(e) => setOptionD(e.target.value)} placeholder="Jawaban D..." className="w-full p-2.5 border rounded-lg" required />
          </fieldset>
        </div>

        {/* Kunci Jawaban Benar */}
        <fieldset className="border-none p-0 mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">Kunci Jawaban Benar</label>
          <select 
            value={correctAnswer} 
            onChange={(e) => setCorrectAnswer(e.target.value)}
            className="w-full md:w-1/3 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white font-bold text-blue-900"
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </fieldset>

        <button 
          type="submit" 
          disabled={loading || !materialId}
          className="w-full md:w-auto px-8 py-3 bg-blue-900 text-white rounded-lg font-bold hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan Soal Kuis'}
        </button>
      </form>
    </section>
  );
};

export default AddQuiz;