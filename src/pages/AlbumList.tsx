import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService, { AlbumResponse } from '../services/apiService';
import './AlbumList.css';

const AlbumList: React.FC = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState<AlbumResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await ApiService.getAlbums();
      setAlbums(data);
    } catch (err: any) {
      setError(err.message || '앨범 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };
  const handleAlbumClick = (album: AlbumResponse) => {
    navigate(`/album/${album.albumId}/menu`, {
      state: { albumId: album.albumId, albumName: album.name }
    });
  };

  const handleAddAlbum = () => {
    navigate('/albums/add');
  };

  return (
    <div className="album-list-container">
      <div className="album-list-header">
        <h1 className="app-title">VOICELEGACY</h1>
        <p className="app-subtitle">목소리 기록 앨범</p>
      </div>

      {isLoading && (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      )}

      {error && (
        <div className="error-container">
          <p className="error-icon">⚠️</p>
          <p className="error-text">앨범을 불러오지 못했습니다</p>
          <p className="error-detail">{error}</p>
          <button className="retry-button" onClick={loadAlbums}>
            다시 시도
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="albums-grid">
          {albums.map((album) => (
            <div
              key={album.albumId}
              className="album-card"
              onClick={() => handleAlbumClick(album)}
            >
              <span className="album-name">{album.name}</span>
            </div>
          ))}
          <div className="album-card add-card" onClick={handleAddAlbum}>
            <span className="add-icon">+</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlbumList;
