import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/apiService';
import './Signup.css';

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isValidDate = (date: string): boolean => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(date)) return false;

    try {
      const d = new Date(date);
      return d instanceof Date && !isNaN(d.getTime());
    } catch {
      return false;
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !gender.trim() || !birthDate.trim() || 
        !loginId.trim() || !password.trim()) {
      setError('모든 필드를 입력해주세요.');
      return;
    }

    if (!isValidDate(birthDate)) {
      setError('생년월일은 YYYY-MM-DD 형식으로 입력해주세요. (예: 2000-01-01)');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await ApiService.register({
        name,
        gender,
        birthDate,
        loginId,
        password,
      });
      alert('회원가입이 완료되었습니다.');
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '회원가입에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-content">
        <h1 className="app-title">VOICELEGACY</h1>
        <p className="app-subtitle">목소리 기록 앨범</p>

        <form onSubmit={handleSignup} className="signup-form">
          <div className="input-row">
            <label className="input-label">이름</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              disabled={isLoading}
            />
          </div>

          <div className="input-row">
            <label className="input-label">성별</label>
            <input
              type="text"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="input-field"
              placeholder="남성 또는 여성"
              disabled={isLoading}
            />
          </div>

          <div className="input-row">
            <label className="input-label">생년월일</label>
            <input
              type="text"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="input-field"
              placeholder="YYYY-MM-DD"
              disabled={isLoading}
            />
          </div>

          <div className="input-row">
            <label className="input-label">ID</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="input-field"
              disabled={isLoading}
            />
          </div>

          <div className="input-row">
            <label className="input-label">PW</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              disabled={isLoading}
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="signup-button" disabled={isLoading}>
            {isLoading ? '처리 중...' : '회원가입'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
