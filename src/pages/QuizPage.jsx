import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const QuizPage = () => {
  const { materialId } = useParams();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [existingScore, setExistingScore] = useState(null);

  // Timer: Misal durasi pengerjaan kuis adalah 300 detik (5 menit)
  const [timeLeft, setTimeLeft] = useState(300);

  // Bungkus handleSubmit dengan useCallback agar aman dimasukkan ke dependency useEffect timer
  const handleSubmitQuiz = useCallback(async (answersOverride = null) => {
    if (submitting || alreadySubmitted) return;
    setSubmitting(true);

    const answersToSubmit = answersOverride || Object.keys(selectedAnswers).map(quizId => ({
      quizId: Number(quizId),
      selectedAnswer: selectedAnswers[quizId]
    }));

    try {
      const res = await api.post('/quizzes/submit', {
        materialId,
        answers: answersToSubmit
      });
      setQuizResult(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim jawaban.');
      if (err.response?.data?.data?.score !== undefined) {
        setAlreadySubmitted(true);
        setExistingScore(err.response.data.data.score);
      }
    } finally {
      setSubmitting(false);
    }
  }, [submitting, alreadySubmitted, selectedAnswers, materialId]);

  // 1. Cek status kuis & ambil soal saat halaman dimuat
  useEffect(() => {
    const initQuiz = async () => {
      try {
        // Cek apakah sudah pernah dikerjakan sebelumnya
        const statusRes = await api.get(`/quizzes/status/${materialId}`);
        if (statusRes.data.hasSubmitted) {
          setAlreadySubmitted(true);
          setExistingScore(statusRes.data.score);
          setLoading(false);
          return;
        }

        // Ambil daftar soal
        const res = await api.get(`/quizzes/material/${materialId}`);
        const data = res.data.data || res.data;
        setQuizzes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Gagal memuat kuis', err);
      } finally {
        setLoading(false);
      }
    };
    initQuiz();
  }, [materialId]);

  // 2. Logika Timer Mundur
  useEffect(() => {
    if (alreadySubmitted || quizResult || loading || quizzes.length === 0) return;

    if (timeLeft <= 0) {
      alert('Waktu pengerjaan kuis telah habis! Jawaban akan dikumpulkan otomatis.');
      handleSubmitQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, alreadySubmitted, quizResult, loading, quizzes.length, handleSubmitQuiz]);

  // Format detik ke MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleOptionChange = (quizId, optionKey) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [quizId]: optionKey
    }));
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex justify-center items-center font-bold text-blue-900">Menyiapkan Lembar Ujian...</div>;
  }

  // Jika siswa sudah pernah mengerjakan sebelumnya
  if (alreadySubmitted) {
    return (
      <main className="min-h-screen bg-gray-50 p-6 flex justify-center items-center font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full text-center border-t-4 border-yellow-400">
          <h2 className="text-2xl font-bold text-blue-900 mb-2">⚠️ Kuis Sudah Dikerjakan</h2>
          <p className="text-sm text-gray-600 mb-4">Anda hanya memiliki kesempatan 1 kali untuk mengerjakan kuis ini.</p>
          <div className="text-4xl font-extrabold text-blue-900 my-4">Nilai Anda: {existingScore}</div>
          <button 
            onClick={() => navigate(-1)} 
            className="mt-4 px-6 py-2.5 bg-blue-900 text-white rounded-lg font-bold text-sm hover:bg-blue-800 transition-colors"
          >
            Kembali ke Materi
          </button>
        </div>
      </main>
    );
  }

  if (quizzes.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 p-6 flex flex-col justify-center items-center font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full text-center">
          <p className="text-gray-600 mb-4">Belum ada soal kuis yang tersedia untuk materi ini.</p>
          <button onClick={() => navigate(-1)} className="px-6 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">Kembali</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        
        {/* Header Ujian & Sticky Timer */}
        <header className="bg-white p-6 rounded-2xl shadow-sm mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-l-8 border-blue-900 sticky top-4 z-10">
          <div>
            <h2 className="text-xl font-bold text-blue-900">Ujian Kuis Online</h2>
            <p className="text-xs text-gray-500">Kerjakan dengan teliti. Kesempatan hanya 1 kali.</p>
          </div>
          
          {/* Kotak Timer */}
          {!quizResult && (
            <div className={`px-4 py-2 rounded-xl font-mono text-lg font-bold flex items-center gap-2 shadow-inner ${timeLeft < 60 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-blue-50 text-blue-900'}`}>
              <span>⏱️ {formatTime(timeLeft)}</span>
            </div>
          )}
        </header>

        {/* Konten Hasil atau Soal Ujian */}
        {quizResult ? (
          <section className="bg-white p-8 rounded-2xl shadow-sm text-center border-t-4 border-green-600">
            <h3 className="text-3xl font-bold text-blue-900 mb-2">🎉 Ujian Telah Selesai!</h3>
            <p className="text-sm text-gray-600 mb-6">Jawaban berhasil direkam secara permanen.</p>
            
            <div className="text-6xl font-extrabold text-blue-900 mb-4">{quizResult.score} <span className="text-xl font-normal text-gray-400">/ 100</span></div>
            <p className="text-sm text-gray-600 mb-8">Jawaban Benar: <strong className="text-green-700">{quizResult.correctAnswers}</strong> dari {quizResult.totalQuestions} soal.</p>
            
            <button 
              onClick={() => navigate(-1)} 
              className="px-8 py-3 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-md"
            >
              Kembali ke Halaman Materi
            </button>
          </section>
        ) : (
          <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm">
            <form onSubmit={(e) => { e.preventDefault(); handleSubmitQuiz(); }}>
              <div className="flex flex-col gap-6">
                {quizzes.map((q, index) => (
                  <div key={q.id} className="p-5 rounded-xl bg-gray-50 border border-gray-200">
                    <p className="font-semibold text-gray-800 mb-4 text-sm md:text-base">
                      {index + 1}. {q.question}
                    </p>

                    <div className="flex flex-col gap-2">
                      {['A', 'B', 'C', 'D'].map(optKey => {
                        const optionText = q[`option_${optKey.toLowerCase()}`];
                        return (
                          <label 
                            key={optKey} 
                            className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all text-sm ${selectedAnswers[q.id] === optKey ? 'bg-blue-50 border-blue-600 font-bold text-blue-900 shadow-sm' : 'bg-white border-gray-200 hover:bg-gray-100 text-gray-700'}`}
                          >
                            <input 
                              type="radio" 
                              name={`quiz_${q.id}`} 
                              value={optKey}
                              checked={selectedAnswers[q.id] === optKey}
                              onChange={() => handleOptionChange(q.id, optKey)}
                              className="text-blue-900 focus:ring-blue-500 w-4 h-4"
                            />
                            <span><strong>{optKey}.</strong> {optionText}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="mt-8 w-full py-4 bg-blue-900 text-white rounded-xl font-bold text-lg hover:bg-blue-800 transition-colors shadow-lg disabled:opacity-50"
              >
                {submitting ? 'Mengirim & Menilai Jawaban...' : 'Selesai & Kumpulkan Ujian'}
              </button>
            </form>
          </section>
        )}

      </div>
    </main>
  );
};

export default QuizPage;