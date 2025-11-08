import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService, { DailyBookResponse, PageData } from '../services/apiService';
import { getUserMedia } from '../utils/mediaDevices';
import './DailyBook.css';

const DailyBook: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const navigate = useNavigate();
  const [dailyBooks, setDailyBooks] = useState<DailyBookResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadDailyBooks();
  }, [albumId]);

  const loadDailyBooks = async () => {
    if (!albumId) return;
    
    setIsLoading(true);
    setError('');
    try {
      const data = await ApiService.getDailyBooks(parseInt(albumId));
      setDailyBooks(data);
    } catch (err: any) {
      setError(err.message || '데일리북 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[0]}년 ${parseInt(parts[1])}월 ${parseInt(parts[2])}일`;
    }
    return dateString;
  };

  const handleViewBook = (bookId: number) => {
    navigate(`/album/${albumId}/dailybook/${bookId}`, {
      state: { pageNumber: 1 }
    });
  };

  return (
    <div className="dailybook-container">
      <div className="dailybook-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
        <div className="header-title">
          <h1>DAILY BOOK</h1>
          <p>데일리북</p>
        </div>
        <button className="refresh-button" onClick={loadDailyBooks}>
          ⟳
        </button>
      </div>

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
          <button className="retry-button" onClick={loadDailyBooks}>
            다시 시도
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="dailybook-grid">
            {dailyBooks.length === 0 ? (
              <div className="empty-state">
                <p>등록된 데일리북이 없습니다.</p>
              </div>
            ) : (
              dailyBooks.map((book) => (
                <div
                  key={book.dailyBookId}
                  className="dailybook-card"
                  onClick={() => handleViewBook(book.dailyBookId)}
                >
                  <div className="card-content">
                    <h3 className="book-title">{book.title}</h3>
                    <p className="book-date">{formatDate(book.createdAt)}</p>
                    <div className="play-icon">▶</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="add-button-container">
            <button
              className="add-book-button"
              onClick={() => setShowCreateModal(true)}
            >
              +
            </button>
          </div>
        </>
      )}

      {showCreateModal && (
        <CreateDailyBookModal
          albumId={parseInt(albumId!)}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadDailyBooks();
          }}
        />
      )}
    </div>
  );
};

interface CreateDailyBookModalProps {
  albumId: number;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateDailyBookModal: React.FC<CreateDailyBookModalProps> = ({
  albumId,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [pages, setPages] = useState<PageContent[]>([{ image: null, voice: null }]);
  const [isSaving, setIsSaving] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('데일리북을 생성하는 중...');

  const addPage = () => {
    setPages([...pages, { image: null, voice: null }]);
  };

  const handleImageSelect = (index: number, file: File) => {
    const newPages = [...pages];
    newPages[index].image = file;
    setPages(newPages);
  };

  const handleVoiceRecord = (index: number, blob: Blob) => {
    const newPages = [...pages];
    newPages[index].voice = new File([blob], 'voice.webm', { type: 'audio/webm' });
    setPages(newPages);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('제목을 입력해주세요.');
      return;
    }

    // 음성 파일이 있는지 확인
    const hasVoice = pages.some(page => page.voice !== null);
    const voiceCount = pages.filter(page => page.voice !== null).length;

    setIsSaving(true);
    setLoadingMessage('데일리북을 생성하는 중...');
    
    try {
      const pageData: PageData[] = pages.map((page) => ({
        image: page.image || undefined,
        voice: page.voice || undefined,
      }));

      if (hasVoice) {
        setLoadingMessage(`음성을 텍스트로 변환하는 중... (${voiceCount}개 파일 처리 중)`);
      }

      await ApiService.createDailyBook(albumId, title.trim(), pageData);
      
      setLoadingMessage('완료!');
      setTimeout(() => {
        onSuccess();
      }, 500);
    } catch (err: any) {
      setIsSaving(false);
      alert(`데일리북 생성 실패: ${err.message}`);
    }
  };

  return (
    <div className="modal-overlay" onClick={isSaving ? undefined : onClose}>
      <div className="modal-content dailybook-modal" onClick={(e) => e.stopPropagation()}>
        {isSaving && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p className="loading-text">{loadingMessage}</p>
            <p className="loading-subtext">잠시만 기다려주세요...</p>
          </div>
        )}
        
        <h3>데일리북 생성</h3>
        
        <div className="form-group">
          <label>이야기 제목을 입력해주세요</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="등산"
            className="title-input"
            disabled={isSaving}
          />
        </div>

        <div className="pages-section">
          {pages.map((page, index) => (
            <PageEditor
              key={index}
              pageNumber={index + 1}
              page={page}
              onImageSelect={(file) => handleImageSelect(index, file)}
              onVoiceRecord={(blob) => handleVoiceRecord(index, blob)}
              disabled={isSaving}
            />
          ))}
        </div>

        <button 
          className="add-page-button" 
          onClick={addPage}
          disabled={isSaving}
        >
          + 페이지 추가
        </button>

        <div className="modal-buttons">
          <button onClick={onClose} disabled={isSaving}>취소</button>
          <button onClick={handleSave} disabled={isSaving || !title.trim()}>
            {isSaving ? '처리 중...' : '저장하기'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface PageContent {
  image: File | null;
  voice: File | null;
}

interface PageEditorProps {
  pageNumber: number;
  page: PageContent;
  onImageSelect: (file: File) => void;
  onVoiceRecord: (blob: Blob) => void;
  disabled?: boolean;
}

const PageEditor: React.FC<PageEditorProps> = ({
  pageNumber,
  page,
  onImageSelect,
  onVoiceRecord,
  disabled = false,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const startRecording = async () => {
    if (disabled) return;
    
    try {
      const stream = await getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onVoiceRecord(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error('녹음 시작 실패:', err);
      let errorMessage = '마이크 권한이 필요합니다.';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = '마이크 권한이 거부되었습니다.\n\n브라우저 주소창 왼쪽의 자물쇠 아이콘을 클릭하여 마이크 권한을 허용해주세요.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = '마이크를 찾을 수 없습니다.\n\n마이크가 연결되어 있는지 확인해주세요.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = '마이크에 접근할 수 없습니다.\n\n다른 애플리케이션에서 마이크를 사용 중일 수 있습니다.';
      } else if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
        errorMessage = '요청한 오디오 설정을 지원하지 않습니다.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      alert(errorMessage);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="page-editor">
      <p className="page-label">PAGE {pageNumber}</p>
      <div className="page-content">
        <div className="image-section" onClick={handleImageClick}>
          {page.image ? (
            <img
              src={URL.createObjectURL(page.image)}
              alt={`Page ${pageNumber}`}
              className="preview-image"
            />
          ) : (
            <div className="image-placeholder">+</div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        <div className="voice-section">
          <button
            className={`record-button ${isRecording ? 'recording' : ''} ${disabled ? 'disabled' : ''}`}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={disabled}
          >
            {isRecording ? '⏹' : page.voice ? '🎤✓' : '🎤'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyBook;
