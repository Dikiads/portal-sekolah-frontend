import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

const Register = () => {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('siswa');
  
  // State baru untuk menangani kelas dinamis
  const [classId, setClassId] = useState('');
  const [classList, setClassList] = useState([]);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Menarik daftar kelas dari backend saat halaman dimuat
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await api.get('/classes');
        const data = response.data.data || response.data;
        setClassList(Array.isArray(data) ? data : []);
        
        // Set otomatis kelas pertama sebagai default jika datanya ada
        if (data.length > 0) {
          setClassId(data[0].id);
        }
      } catch (err) {
        console.error('Gagal mengambil daftar kelas', err);
      }
    };
    fetchClasses();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Siapkan data, pastikan classId dikirim jika siswa
      const payload = { 
        nama, 
        email, 
        password, 
        role, 
        classId: role === 'siswa' ? classId : null 
      };

      await api.post('/auth/register', payload);
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mendaftar, coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex justify-center items-center min-h-screen bg-gray-100 font-sans p-4">
      <section className="bg-white p-8 md:p-10 rounded-xl shadow-lg w-full max-w-md border-t-4 border-yellow-400">
        <header>
          <h2 className="text-blue-900 text-center mb-6 font-bold text-2xl md:text-3xl">Daftar Akun Baru</h2>
        </header>
        
        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded-lg text-sm text-center mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleRegister}>
          <fieldset className="border-none p-0 mb-4">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Nama Lengkap
              <input type="text" value={nama} onChange={(e) => setNama(e.target.value)} required placeholder="Masukkan nama..." className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </label>
          </fieldset>

          <fieldset className="border-none p-0 mb-4">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Masukkan email..." className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </label>
          </fieldset>
          
          <fieldset className="border-none p-0 mb-4">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </label>
          </fieldset>

          <fieldset className="border-none p-0 mb-4">
            <label className="block text-gray-600 text-sm font-semibold mb-2">
              Peran (Role)
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white">
                <option value="siswa">Siswa</option>
                <option value="guru">Guru</option>
              </select>
            </label>
          </fieldset>

          {/* Menampilkan pilihan kelas HANYA jika yang daftar adalah Siswa */}
          {role === 'siswa' && (
            <fieldset className="border-none p-0 mb-6 transition-all duration-300">
              <label className="block text-gray-600 text-sm font-semibold mb-2">
                Pilih Kelas
                <select 
                  value={classId} 
                  onChange={(e) => setClassId(e.target.value)} 
                  className="w-full p-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                  required
                >
                  {classList.length === 0 ? (
                    <option value="">Memuat data kelas...</option>
                  ) : (
                    classList.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nama_kelas || item.nama || item.name || `Kelas ${item.id}`}
                      </option>
                    ))
                  )}
                </select>
              </label>
            </fieldset>
          )}
          
          <button type="submit" disabled={loading} className="w-full p-3 bg-blue-900 text-white rounded-lg font-bold text-lg hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50 mt-2">
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
        </form>

        <footer className="mt-6 text-center text-sm text-gray-600">
          Sudah punya akun? <Link to="/login" className="text-blue-600 font-bold hover:underline">Login di sini</Link>
        </footer>
      </section>
    </main>
  );
};

export default Register;