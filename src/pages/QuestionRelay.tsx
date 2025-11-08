import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService, { QuestionResponse } from '../services/apiService';
import { getUserMedia } from '../utils/mediaDevices';
import './QuestionRelay.css';

const QuestionRelay: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuestionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [albumId]);

  const loadQuestions = async () => {
    if (!albumId) return;
    
    setIsLoading(true);
    setError('');
    try {
      const data = await ApiService.getQuestionRelay(parseInt(albumId));
      setQuestions(data);
    } catch (err: any) {
      setError(err.message || '질문 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.trim() || !albumId) return;

    try {
      const questionResponse = await ApiService.createQuestion(
        parseInt(albumId),
        newQuestion.trim()
      );
      setQuestions([...questions, questionResponse]);
      setNewQuestion('');
      setShowAddDialog(false);
      alert('질문이 추가되었습니다.');
    } catch (err: any) {
      alert(`질문 추가 실패: ${err.message}`);
    }
  };

  const handlePlayAudio = async (questionId: number, existVoice: boolean) => {
    if (!existVoice) {
      alert('등록된 답변이 없습니다. 먼저 음성을 등록해주세요.');
      return;
    }

    if (!albumId) return;

    try {
      const base64Data = await ApiService.getQuestionAudio(
        parseInt(albumId),
        questionId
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
    <div className="question-relay-container">
      <div className="question-relay-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ←
        </button>
        <div className="header-title">
          <h1>QUESTION RELAY</h1>
          <p>질문 릴레이</p>
        </div>
        <button className="refresh-button" onClick={loadQuestions}>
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
          <button className="retry-button" onClick={loadQuestions}>
            다시 시도
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="questions-content">
          {questions.length === 0 ? (
            <div className="empty-state">
              <p>등록된 질문이 없습니다.</p>
            </div>
          ) : (
            <div className="questions-list">
              {questions.map((q) => (
                <QuestionItem
                  key={q.questionId}
                  question={q}
                  albumId={parseInt(albumId!)}
                  onPlayAudio={() => handlePlayAudio(q.questionId, q.existVoice)}
                  onRecordComplete={loadQuestions}
                />
              ))}
            </div>
          )}

          <div className="add-button-container">
            <button
              className="add-question-button"
              onClick={() => setShowAddDialog(true)}
            >
              +
            </button>
          </div>
        </div>
      )}

      {showAddDialog && (
        <div className="modal-overlay" onClick={() => setShowAddDialog(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>새 질문 추가</h3>
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="질문을 입력하세요"
              className="question-input"
              autoFocus
            />
            <div className="modal-buttons">
              <button onClick={() => setShowAddDialog(false)}>취소</button>
              <button onClick={handleAddQuestion} disabled={!newQuestion.trim()}>
                추가
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface QuestionItemProps {
  question: QuestionResponse;
  albumId: number;
  onPlayAudio: () => void;
  onRecordComplete: () => void;
}

const QuestionItem: React.FC<QuestionItemProps> = ({
  question,
  albumId,
  onPlayAudio,
  onRecordComplete,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], 'recording.webm', { type: 'audio/webm' });

        try {
          await ApiService.createAnswer(albumId, question.questionId, file);
          alert('음성이 업로드되었습니다.');
          onRecordComplete();
        } catch (err: any) {
          alert(`음성 업로드 실패: ${err.message}`);
        }

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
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
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="question-item">
      <p className="question-text">Q. {question.question}</p>
      <div className="answer-controls">
        <span>A.</span>
        <button
          className="play-button"
          onClick={onPlayAudio}
          disabled={!question.existVoice}
        >
          ▶
        </button>
        <button
          className={`record-button ${isRecording ? 'recording' : ''}`}
          onClick={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? '⏹' : '🎤'}
        </button>
        {isRecording && <span className="recording-time">{formatTime(recordingTime)}</span>}
        {question.existVoice && !isRecording && <span className="check-icon">✓</span>}
      </div>
      {isRecording && <p className="recording-hint">녹음 중... 버튼을 눌러 중지하세요.</p>}
    </div>
  );
};

export default QuestionRelay;
