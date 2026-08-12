import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// 1. Terapkan Lazy Loading
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const DashboardGuru = lazy(() => import('./pages/DashboardGuru'));
const DashboardSiswa = lazy(() => import('./pages/DashboardSiswa'));
const MaterialDetail = lazy(() => import('./pages/MaterialDetail')); 
const QuizPage = lazy(() => import('./pages/QuizPage')); // 🛠️ TAMBAHAN BARU: Import Halaman Kuis Ujian

const LoadingSpinner = () => (
  <div className="flex min-h-screen items-center justify-center bg-gray-50">
    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-900 border-solid"></div>
  </div>
);

// 2. Proteksi Halaman (Diupdate agar mendukung multiple roles via Array)
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  
  // Jika tidak ada token (belum login), tendang ke login
  if (!token) return <Navigate to="/login" replace />;
  
  // Jika role user tidak ada di dalam array allowedRoles, tendang ke dashboard masing-masing
  if (allowedRoles && !allowedRoles.includes(role)) {
    return role === 'guru' ? <Navigate to="/dashboard-guru" replace /> : <Navigate to="/dashboard-siswa" replace />;
  }
  
  return children;
};

// 3. Proteksi Halaman Publik (Login/Register)
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  
  if (token) {
    return role === 'guru' ? <Navigate to="/dashboard-guru" replace /> : <Navigate to="/dashboard-siswa" replace />;
  }
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Rute Publik */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          
          {/* Rute Terproteksi Khusus Guru */}
          <Route path="/dashboard-guru" element={
            <ProtectedRoute allowedRoles={['guru']}>
              <DashboardGuru />
            </ProtectedRoute>
          } />
          
          {/* Rute Terproteksi Khusus Siswa */}
          <Route path="/dashboard-siswa" element={
            <ProtectedRoute allowedRoles={['siswa']}>
              <DashboardSiswa />
            </ProtectedRoute>
          } />

          {/* Rute Detail Materi (Bisa diakses Guru & Siswa) */}
          <Route path="/materi/:id" element={
            <ProtectedRoute allowedRoles={['guru', 'siswa']}>
              <MaterialDetail />
            </ProtectedRoute>
          } />

          {/* 🛠️ RUTE BARU: Halaman Ujian Kuis Siswa */}
          <Route path="/quiz/:materialId" element={
            <ProtectedRoute allowedRoles={['siswa']}>
              <QuizPage />
            </ProtectedRoute>
          } />

        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;