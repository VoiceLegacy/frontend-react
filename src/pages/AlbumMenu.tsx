import React from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import './AlbumMenu.css';

const AlbumMenu: React.FC = () => {
  const navigate = useNavigate();
  const { albumId } = useParams<{ albumId: string }>();
  const location = useLocation();
  const albumName = location.state?.albumName || '앨범';

  const menuItems = [
    {
      title: 'QUESTION RELAY',
      subtitle: '질문 릴레이',
      path: `/album/${albumId}/questions`,
    },
    {
      title: 'VOICE TIMECAPSULE',
      subtitle: '목소리 타임캡슐',
      path: `/album/${albumId}/timecapsule`,
    },
    {
      title: 'DAILY BOOK',
      subtitle: '데일리북',
      path: `/album/${albumId}/dailybook`,
    },
  ];

  return (
    <div className="album-menu-container">
      <div className="album-menu-header">
        <button className="back-button" onClick={() => navigate('/albums')}>
          ←
        </button>
        <h2 className="album-menu-title">{albumName}</h2>
      </div>

      <div className="menu-items">
        {menuItems.map((item, index) => (
          <div
            key={index}
            className="menu-item"
            onClick={() => navigate(item.path, { state: { albumName } })}
          >
            <p className="menu-item-title">{item.title}</p>
            <p className="menu-item-subtitle">{item.subtitle}</p>
          </div>
        ))}
      </div>

      <div className="profile-icon-container">
        <button
          className="profile-icon-button"
          onClick={() => navigate(`/album/${albumId}/profile`, { state: { albumName } })}
        >
          👤
        </button>
      </div>
    </div>
  );
};

export default AlbumMenu;
