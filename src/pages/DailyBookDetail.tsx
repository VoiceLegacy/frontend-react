import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import ApiService, { DailyBookPageResponse } from '../services/apiService';
import './DailyBookDetail.css';

const DailyBookDetail: React.FC = () => {
  const navigate = useNavigate();
  const { albumId, dailyBookId } = useParams<{ albumId: string; dailyBookId: string }>();
  const location = useLocation();
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentPage, setCurrentPage] = useState<DailyBookPageResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const initialPageNumber = location.state?.pageNumber || 1;

  useEffect(() => {
    loadPage(initialPageNumber);
  }, []);

  const loadPage = async (pageNumber: number) => {
    if (!albumId || !dailyBookId) return;

    setIsLoading(true);
    setError('');

    try {
      const page = await ApiService.getDailyBookPage(
        Number(albumId),
        Number(dailyBookId),
        pageNumber
      );
      setCurrentPage(page);
    } catch (err: any) {
      setError(err.message || '페이지를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage?.pagination.previous) {
      loadPage(currentPage.pagination.previous);
    }
  };

  const handleNextPage = () => {
    if (currentPage?.pagination.next) {
      loadPage(currentPage.pagination.next);
    }
  };

  const playVoice = async () => {
    if (!currentPage || !albumId || !dailyBookId) return;

    setIsPlayingVoice(true);
    try {
      const base64Data = await ApiService.getDailyBookVoice(
        Number(albumId),
        Number(dailyBookId),
        currentPage.dailyBookDetailId
      );

      // base64를 Blob으로 변환
      const audioBlob = ApiService.base64ToBlob(base64Data, 'audio/mp4');
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        await audioRef.current.play();
      }
    } catch (err: any) {
      alert('음성 재생 실패: ' + (err.message || '알 수 없는 오류'));
    } finally {
      setIsPlayingVoice(false);
    }
  };

  const renderImage = () => {
    if (!currentPage?.image) {
      return (
        <div className="image-placeholder">
          <span className="placeholder-icon">🖼️</span>
        </div>
      );
    }

    return <img src={currentPage.image} alt="Daily book page" className="page-image" />;
  };

  return (
    <div className="dailybook-detail-container">
      <audio ref={audioRef} onEnded={() => setIsPlayingVoice(false)} />

      {/* 헤더 */}
      <div className="detail-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
      </div>

      {/* 타이틀 */}
      <div className="detail-title">
        <h1 className="title-en">DAILY BOOK</h1>
        <p className="title-kr">데일리북</p>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="detail-content">
        {isLoading && (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        )}

        {error && (
          <div className="error-container">
            <p className="error-icon">⚠️</p>
            <p className="error-text">오류 발생</p>
            <p className="error-detail">{error}</p>
            <button className="retry-button" onClick={() => loadPage(initialPageNumber)}>
              다시 시도
            </button>
          </div>
        )}

        {!isLoading && !error && currentPage && (
          <div className="page-card">
            {/* 이미지 */}
            <div className="page-image-container">{renderImage()}</div>

            {/* 텍스트 영역 */}
            <div className="page-text-container">
              <div className="page-text-content">
                <p className="page-text">{currentPage.text || ''}</p>
              </div>

              {/* 페이지 네비게이션 */}
              {(currentPage.pagination.previous || currentPage.pagination.next) && (
                <div className="page-navigation">
                  <button
                    className="nav-button"
                    onClick={handlePreviousPage}
                    disabled={!currentPage.pagination.previous}
                    style={{
                      visibility: currentPage.pagination.previous ? 'visible' : 'hidden',
                    }}
                  >
                    ←
                  </button>
                  <button
                    className="nav-button"
                    onClick={handleNextPage}
                    disabled={!currentPage.pagination.next}
                    style={{
                      visibility: currentPage.pagination.next ? 'visible' : 'hidden',
                    }}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 재생 버튼 */}
      <div className="play-button-container">
        <button
          className="play-button"
          onClick={playVoice}
          disabled={isPlayingVoice || !currentPage}
        >
          {isPlayingVoice ? '⏸' : '▶'}
        </button>
      </div>
    </div>
  );
};

export default DailyBookDetail;
