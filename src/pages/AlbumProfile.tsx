import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService, { AlbumProfileResponse, AlbumImageResponse } from '../services/apiService';
import './AlbumProfile.css';

const AlbumProfile: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<AlbumProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');

  useEffect(() => {
    loadProfile();
  }, [albumId]);

  const loadProfile = async () => {
    if (!albumId) return;
    
    setIsLoading(true);
    setError('');
    try {
      const data = await ApiService.getAlbumInfo(parseInt(albumId));
      setProfile(data);
      setEditedName(data.name);
    } catch (err: any) {
      setError(err.message || '프로필을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatBirthDate = (dateString: string): string => {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[0]}년 ${parseInt(parts[1])}월 ${parseInt(parts[2])}일`;
    }
    return dateString;
  };

  const base64ToImageSrc = (base64: string): string => {
    if (base64.startsWith('data:')) {
      return base64;
    }
    return `data:image/jpeg;base64,${base64}`;
  };

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !albumId) return;

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(',')[1];
        
        await ApiService.updateProfileImage(parseInt(albumId), base64Data);
        alert('프로필 사진이 업데이트되었습니다.');
        loadProfile();
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      alert(`프로필 사진 업로드 실패: ${err.message}`);
    }
  };

  const handleAddImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !albumId) return;

    try {
      await ApiService.addAlbumImage(parseInt(albumId), file);
      alert('이미지가 추가되었습니다.');
      loadProfile();
    } catch (err: any) {
      alert(`이미지 추가 실패: ${err.message}`);
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!albumId || !window.confirm('이미지를 삭제하시겠습니까?')) return;

    try {
      await ApiService.deleteAlbumImage(parseInt(albumId), imageId);
      alert('이미지가 삭제되었습니다.');
      loadProfile();
    } catch (err: any) {
      alert(`이미지 삭제 실패: ${err.message}`);
    }
  };

  const handleSaveName = async () => {
    if (!albumId || !editedName.trim()) return;

    try {
      await ApiService.updateName(parseInt(albumId), editedName.trim());
      setIsEditingName(false);
      loadProfile();
    } catch (err: any) {
      alert(`이름 수정 실패: ${err.message}`);
    }
  };

  if (isLoading) {
    return (
      <div className="album-profile-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="album-profile-container">
        <div className="error-container">
          <p className="error-icon">⚠️</p>
          <p className="error-text">오류 발생</p>
          <p className="error-detail">{error}</p>
          <button className="retry-button" onClick={loadProfile}>
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="album-profile-container">
      <div className="profile-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
      </div>

      <div className="profile-info-section">
        <div className="profile-image-container">
          {profile.profileImage ? (
            <img
              src={base64ToImageSrc(profile.profileImage)}
              alt="Profile"
              className="profile-image"
            />
          ) : (
            <div className="profile-image-placeholder">👤</div>
          )}
          <label className="camera-button">
            📷
            <input
              type="file"
              accept="image/*"
              onChange={handleProfileImageChange}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <div className="profile-details">
          <div className="detail-item">
            {isEditingName ? (
              <div className="edit-field">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="edit-input"
                />
                <button onClick={handleSaveName} className="save-btn">
                  ✓
                </button>
              </div>
            ) : (
              <div className="view-field">
                <span>{profile.name}</span>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="edit-btn"
                >
                  ✏️
                </button>
              </div>
            )}
          </div>
          <div className="detail-item">
            <span>{profile.gender}</span>
          </div>
          <div className="detail-item">
            <span>{formatBirthDate(profile.birthdate)}</span>
          </div>
        </div>
      </div>

      <div className="images-section">
        <div className="images-grid">
          {profile.albumImages.map((img) => (
            <div key={img.albumImageId} className="image-item">
              <img
                src={base64ToImageSrc(img.base64)}
                alt="Album"
                className="album-image"
              />
              <button
                className="delete-btn"
                onClick={() => handleDeleteImage(img.albumImageId)}
              >
                ✕
              </button>
            </div>
          ))}
          <label className="add-image-btn">
            +
            <input
              type="file"
              accept="image/*"
              onChange={handleAddImage}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>

      <div className="save-section">
        <button className="save-profile-btn">저장하기</button>
      </div>
    </div>
  );
};

export default AlbumProfile;
