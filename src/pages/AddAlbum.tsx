import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/apiService';
import './AddAlbum.css';

const AddAlbum: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [albumImages, setAlbumImages] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const profileInputRef = useRef<HTMLInputElement>(null);
  const albumImagesInputRef = useRef<HTMLInputElement>(null);

  const handleProfileImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAlbumImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAlbumImages((prev) => [...prev, ...files]);
  };

  const removeAlbumImage = (index: number) => {
    setAlbumImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      alert('이름을 입력해주세요.');
      return;
    }

    if (!gender) {
      alert('성별을 선택해주세요.');
      return;
    }

    if (!birthdate) {
      alert('생년월일을 선택해주세요.');
      return;
    }

    setIsLoading(true);
    try {
      await ApiService.createAlbum({
        name: name.trim(),
        gender,
        birthdate,
        profileImage: profileImage || undefined,
        albumImages: albumImages.length > 0 ? albumImages : undefined,
      });

      alert('앨범이 성공적으로 생성되었습니다.');
      navigate('/albums');
    } catch (err: any) {
      alert(`앨범 생성 실패: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="add-album-container">
      <div className="add-album-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
        <h1 className="page-title">{name.trim() || '새 앨범'}</h1>
        <button
          className="complete-button"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? '...' : '완료'}
        </button>
      </div>

      <div className="add-album-content">
        <div className="profile-section">
          {/* 프로필 이미지 */}
          <div
            className="profile-image-upload"
            onClick={() => profileInputRef.current?.click()}
          >
            {profileImagePreview ? (
              <img src={profileImagePreview} alt="Profile" className="profile-preview" />
            ) : (
              <span className="upload-icon">📷</span>
            )}
            <input
              ref={profileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfileImageSelect}
              style={{ display: 'none' }}
            />
          </div>

          {/* 입력 필드 */}
          <div className="input-fields">
            <div className="input-group">
              <label>이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름을 입력하세요"
              />
            </div>

            <div className="input-group">
              <label>성별</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">선택하세요</option>
                <option value="남성">남성</option>
                <option value="여성">여성</option>
              </select>
            </div>

            <div className="input-group">
              <label>생년월일</label>
              <input
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
        </div>

        {/* 앨범 이미지들 */}
        <div className="album-images-section">
          <div className="images-grid">
            {albumImages.map((img, index) => (
              <div key={index} className="image-item">
                <img
                  src={URL.createObjectURL(img)}
                  alt={`Album ${index + 1}`}
                  className="album-image"
                />
                <button
                  className="remove-button"
                  onClick={() => removeAlbumImage(index)}
                >
                  ✕
                </button>
              </div>
            ))}
            <div
              className="add-image-button"
              onClick={() => albumImagesInputRef.current?.click()}
            >
              +
            </div>
            <input
              ref={albumImagesInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAlbumImageSelect}
              style={{ display: 'none' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddAlbum;
