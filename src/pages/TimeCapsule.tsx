import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService, { TimeCapsuleResponse } from '../services/apiService';
import { getUserMedia } from '../utils/mediaDevices';
import './TimeCapsule.css';

const TimeCapsule: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const navigate = useNavigate();
  const [timeCapsules, setTimeCapsules] = useState<TimeCapsuleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadTimeCapsules = useCallback(async () => {
    if (!albumId) return;
    
    setIsLoading(true);
    setError('');
    try {
      const data = await ApiService.getTimeCapsules(parseInt(albumId));
      setTimeCapsules(data);
    } catch (err: any) {
      setError(err.message || '타임캡슐 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [albumId]);

  useEffect(() => {
    loadTimeCapsules();
  }, [loadTimeCapsules]);

  

  const formatDate = (dateString: string): string => {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[0]}년 ${parseInt(parts[1])}월 ${parseInt(parts[2])}일`;
    }
    return dateString;
  };

  const canPlay = (capsule: TimeCapsuleResponse): boolean => {
    try {
      const unsealDate = new Date(capsule.unsealDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      unsealDate.setHours(0, 0, 0, 0);
      return unsealDate <= today;
    } catch {
      return false;
    }
  };

  const handlePlay = async (capsule: TimeCapsuleResponse) => {
    if (!albumId) return;

    try {
      const base64Data = await ApiService.getTimeCapsuleAudio(
        parseInt(albumId),
        capsule.timecapsuleId
      );

      const blob = ApiService.base64ToBlob(base64Data, 'audio/mp4');
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      await audio.play();
    } catch (err: any) {
      alert(`오디오 재생 실패: ${err.message}`);
    }
  };

  return (
    <div className="timecapsule-container">
      <div className="timecapsule-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
      </div>

      <div className="timecapsule-title">
        <h1>VOICE TIMECAPSULE</h1>
        <p>목소리 타임캡슐</p>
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
          <button className="retry-button" onClick={loadTimeCapsules}>
            다시 시도
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="timecapsule-list">
            {timeCapsules.length === 0 ? (
              <div className="empty-state">
                <p>등록된 타임캡슐이 없습니다.</p>
              </div>
            ) : (
              timeCapsules.map((capsule, index) => (
                <div key={capsule.timecapsuleId} className="timecapsule-item">
                  <span className="capsule-number">{index + 1}.</span>
                  <span className="capsule-date">{formatDate(capsule.unsealDate)}</span>
                  {canPlay(capsule) && (
                    <button
                      className="play-button"
                      onClick={() => handlePlay(capsule)}
                    >
                      ▶
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="add-button-container">
            <button
              className="add-capsule-button"
              onClick={() => setShowCreateModal(true)}
            >
              +
            </button>
          </div>
        </>
      )}

      {showCreateModal && (
        <CreateTimeCapsuleModal
          albumId={parseInt(albumId!)}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadTimeCapsules();
          }}
        />
      )}
    </div>
  );
};

interface CreateTimeCapsuleModalProps {
  albumId: number;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateTimeCapsuleModal: React.FC<CreateTimeCapsuleModalProps> = ({
  albumId,
  onClose,
  onSuccess,
}) => {
  const currentDate = new Date();
  const [year, setYear] = useState(currentDate.getFullYear());
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [day, setDay] = useState(currentDate.getDate());
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const startRecording = async () => {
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
        setRecordedBlob(blob);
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

  const handleSave = async () => {
    if (!recordedBlob) {
      alert('녹음을 완료해주세요.');
      return;
    }

    setIsSaving(true);
    try {
      const unsealDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const file = new File([recordedBlob], 'timecapsule.webm', { type: 'audio/webm' });
      
      await ApiService.createTimeCapsule(albumId, unsealDate, file);
      alert('타임캡슐이 생성되었습니다.');
      onSuccess();
    } catch (err: any) {
      alert(`타임캡슐 생성 실패: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content timecapsule-modal" onClick={(e) => e.stopPropagation()}>
        <div className="date-selectors">
          <DateSelector
            label="연도"
            value={year}
            onChange={setYear}
            min={currentDate.getFullYear()}
            max={currentDate.getFullYear() + 50}
          />
          <DateSelector
            label="월"
            value={month}
            onChange={(value) => {
              setMonth(value);
              const daysInMonth = getDaysInMonth(year, value);
              if (day > daysInMonth) setDay(daysInMonth);
            }}
            min={1}
            max={12}
          />
          <DateSelector
            label="일"
            value={day}
            onChange={setDay}
            min={1}
            max={getDaysInMonth(year, month)}
          />
        </div>

        <div className="record-section">
          <button
            className={`mic-button ${isRecording ? 'recording' : ''}`}
            onClick={isRecording ? stopRecording : startRecording}
          >
            {isRecording ? '⏹' : '🎤'}
          </button>
          {recordedBlob && !isRecording && (
            <p className="record-status">녹음 완료</p>
          )}
        </div>

        <button
          className="save-button"
          onClick={handleSave}
          disabled={isSaving || !recordedBlob}
        >
          {isSaving ? '저장 중...' : '저장하기'}
        </button>
      </div>
    </div>
  );
};

interface DateSelectorProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}

const DateSelector: React.FC<DateSelectorProps> = ({
  label,
  value,
  onChange,
  min,
  max,
}) => {
  return (
    <div className="date-selector">
      <button
        onClick={() => value < max && onChange(value + 1)}
        disabled={value >= max}
      >
        ▲
      </button>
      <div className="date-value">
        <span className="date-label">{label}</span>
        <span className="date-number">{value}</span>
      </div>
      <button
        onClick={() => value > min && onChange(value - 1)}
        disabled={value <= min}
      >
        ▼
      </button>
    </div>
  );
};

export default TimeCapsule;
