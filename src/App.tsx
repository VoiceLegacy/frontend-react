import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AlbumList from './pages/AlbumList';
import AddAlbum from './pages/AddAlbum';
import AlbumMenu from './pages/AlbumMenu';
import QuestionRelay from './pages/QuestionRelay';
import TimeCapsule from './pages/TimeCapsule';
import DailyBook from './pages/DailyBook';
import DailyBookDetail from './pages/DailyBookDetail';
import AlbumProfile from './pages/AlbumProfile';
import './App.css';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/albums"
          element={
            <ProtectedRoute>
              <AlbumList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/albums/add"
          element={
            <ProtectedRoute>
              <AddAlbum />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/menu"
          element={
            <ProtectedRoute>
              <AlbumMenu />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/questions"
          element={
            <ProtectedRoute>
              <QuestionRelay />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/timecapsule"
          element={
            <ProtectedRoute>
              <TimeCapsule />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/dailybook"
          element={
            <ProtectedRoute>
              <DailyBook />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/dailybook/:dailyBookId"
          element={
            <ProtectedRoute>
              <DailyBookDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/album/:albumId/profile"
          element={
            <ProtectedRoute>
              <AlbumProfile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
