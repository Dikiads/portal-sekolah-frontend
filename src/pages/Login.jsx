import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      
      // 🛠️ TAMBAHAN BARU: Menangkap classId dari backend
      const { token, role, nama, classId } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('nama', nama);
      
      // 🛠️ TAMBAHAN BARU: Menyimpan classId ke memori (Jika guru, biasanya null/undefined)
      if (classId) {
        localStorage.setItem('classId', classId);
      } else {
        localStorage.removeItem('classId'); // Bersihkan jika yang login adalah guru
      }

      if (role === 'guru') {
        navigate('/dashboard-guru');
      } else {
        navigate('/dashboard-siswa');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server');
    }
  };

  return (
    <main className="flex justify-center items-center min-h-screen bg-gray-100 font-sans p-4">
      <section className="bg-white p-8 md:p-10 rounded-xl shadow-lg w-full max-w-md border-t-4 border-yellow-400">
        <header>
          <h2 className="text-blue-900 text-center mb-6 font-bold text-2xl md:text-3xl">
            Portal Sekolah
          </h2>
        </header>
        
        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded-lg text-sm text-center mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleLogin}>
          <fieldset className="border-none p-0 mb-4">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Masukkan email..." className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </label>
          </fieldset>
          
          <fieldset className="border-none p-0 mb-6">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </label>
          </fieldset>
          
          <button type="submit" className="w-full p-3 bg-blue-900 text-white rounded-lg font-bold text-lg hover:bg-blue-800 transition-colors shadow-md">
            Masuk
          </button>
        </form>

        <footer className="mt-6 text-center text-sm text-gray-600">
          Belum punya akun? <Link to="/register" className="text-blue-600 font-bold hover:underline">Daftar sekarang</Link>
        </footer>
      </section>
    </main>
  );
};

export default Login;