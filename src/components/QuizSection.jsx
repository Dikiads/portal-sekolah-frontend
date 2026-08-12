import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const QuizSection = ({ materialId }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // Format: { quizId: 'A' }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // Menyimpan hasil skor setelah submit

  useEffect(() => {
    if (!materialId) return;
    const fetchQuizzes = async () => {
      try {
        const res = await api.get(`/quizzes/material/${materialId}`);
        const data = res.data.data || res.data;
        setQuizzes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Gagal memuat soal kuis', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [materialId]);

  const handleOptionChange = (quizId, optionKey) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [quizId]: optionKey
    }));
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Ubah format state jawaban ke array sesuai yang diminta backend
    const answersArray = Object.keys(selectedAnswers).map(quizId => ({
      quizId: Number(quizId),
      selectedAnswer: selectedAnswers[quizId]
    }));

    try {
      const res = await api.post('/quizzes/submit', {
        materialId,
        answers: answersArray
      });
      setResult(res.data.data); // Berisi { totalQuestions, correctAnswers, score }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim jawaban kuis.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-gray-500 animate-pulse mt-6">Memuat soal kuis...</p>;
  if (quizzes.length === 0) return null; // Jika guru belum bikin soal, jangan tampilkan apa-apa

  return (
    <div className="mt-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-4 border-yellow-400">
      <h3 className="text-xl font-bold text-blue-900 mb-2">🧠 Evaluasi Pemahaman (Kuis)</h3>
      <p className="text-xs text-gray-500 mb-6">Jawablah pertanyaan di bawah ini dengan memilih salah satu opsi yang paling tepat.</p>

      {result ? (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl text-center">
          <h4 className="text-2xl font-bold text-blue-900 mb-2">🎉 Kuis Selesai!</h4>
          <p className="text-sm text-gray-600 mb-4">Nilai Akhir Kamu:</p>
          <div className="text-5xl font-extrabold text-blue-900 mb-4">{result.score} <span className="text-lg font-normal text-gray-500">/ 100</span></div>
          <p className="text-xs text-gray-500">Jawaban Benar: <strong className="text-green-700">{result.correctAnswers}</strong> dari {result.totalQuestions} soal.</p>
          
          <button 
            onClick={() => setResult(null)} 
            className="mt-6 px-6 py-2 bg-blue-900 text-white rounded-lg text-sm font-bold hover:bg-blue-800 transition-colors"
          >
            Ulangi Kuis
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitQuiz}>
          <div className="flex flex-col gap-6">
            {quizzes.map((q, index) => (
              <div key={q.id} className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                <p className="font-semibold text-gray-800 mb-3 text-sm md:text-base">
                  {index + 1}. {q.question}
                </p>

                <div className="flex flex-col gap-2">
                  {['A', 'B', 'C', 'D'].map(optKey => {
                    const optionText = q[`option_${optKey.toLowerCase()}`];
                    return (
                      <label 
                        key={optKey} 
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all text-sm ${selectedAnswers[q.id] === optKey ? 'bg-blue-50 border-blue-500 font-semibold text-blue-900' : 'bg-white border-gray-200 hover:bg-gray-100 text-gray-700'}`}
                      >
                        <input 
                          type="radio" 
                          name={`quiz_${q.id}`} 
                          value={optKey}
                          checked={selectedAnswers[q.id] === optKey}
                          onChange={() => handleOptionChange(q.id, optKey)}
                          className="text-blue-900 focus:ring-blue-500"
                          required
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
            className="mt-6 w-full py-3 bg-blue-900 text-white rounded-lg font-bold hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Memeriksa Jawaban...' : 'Kumpulkan Jawaban Kuis'}
          </button>
        </form>
      )}
    </div>
  );
};

export default QuizSection;