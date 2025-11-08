import axios, { AxiosInstance } from 'axios';

// 환경 변수에서 API URL 가져오기, 없으면 기본값 사용
// 개발 환경: 프록시 사용 (package.json의 proxy 설정)
// 프로덕션: 환경 변수로 설정
const getBaseUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  // 개발 환경에서는 프록시 사용 (같은 도메인으로 요청)
  // package.json의 proxy 설정이 백엔드로 프록시함
  // 프로덕션에서는 절대 URL 사용
  if (process.env.NODE_ENV === 'production') {
    return 'http://134.185.100.62:8080';
  }
  // 개발 환경: 프록시 사용 (상대 경로)
  return '';
};

const BASE_URL = getBaseUrl();
const API_PATH = '/api/album';

// Axios 인스턴스 생성
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: 토큰 자동 추가
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 모델 타입
export interface AlbumResponse {
  albumId: number;
  name: string;
}

export interface AlbumImageResponse {
  albumImageId: number;
  base64: string;
}

export interface AlbumProfileResponse {
  profileImage?: string;
  name: string;
  gender: string;
  birthdate: string;
  albumImages: AlbumImageResponse[];
}

export interface QuestionResponse {
  question: string;
  questionId: number;
  existVoice: boolean;
}

export interface DailyBookResponse {
  dailyBookId: number;
  title: string;
  createdAt: string;
}

export interface PaginationInfo {
  previous?: number;
  next?: number;
}

export interface DailyBookPageResponse {
  dailyBookDetailId: number;
  pageNumber: number;
  image?: string;
  text?: string;
  pagination: PaginationInfo;
}

export interface TimeCapsuleResponse {
  unsealDate: string;
  timecapsuleId: number;
}

export interface PageData {
  image?: File;
  voice?: File;
}

const ApiService = {
  // 토큰 저장
  saveToken: (token: string) => {
    localStorage.setItem('auth_token', token);
  },

  // 토큰 가져오기
  getToken: (): string | null => {
    return localStorage.getItem('auth_token');
  },

  // 로그인
  login: async (loginId: string, password: string): Promise<string> => {
    const url = BASE_URL ? `${BASE_URL}/api/auth/login` : '/api/auth/login';
    const response = await axios.post(
      url,
      { loginId, password },
      { headers: { 'Content-Type': 'application/json' } }
    );
    const token = response.data;
    ApiService.saveToken(token);
    return token;
  },

  // 회원가입
  register: async (data: {
    name: string;
    gender: string;
    birthDate: string;
    loginId: string;
    password: string;
  }): Promise<string> => {
    const url = BASE_URL ? `${BASE_URL}/api/auth/register` : '/api/auth/register';
    const response = await axios.post(url, data);
    return response.data;
  },

  // 앨범 생성
  createAlbum: async (data: {
    name: string;
    gender: string;
    birthdate: string;
    profileImage?: File;
    albumImages?: File[];
  }): Promise<string> => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('gender', data.gender);
    formData.append('birthdate', data.birthdate);

    if (data.profileImage) {
      formData.append('profileImage', data.profileImage);
    }

    if (data.albumImages) {
      data.albumImages.forEach((image) => {
        formData.append('albumImage', image);
      });
    }

    const response = await apiClient.post(API_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // 앨범 목록 조회
  getAlbums: async (): Promise<AlbumResponse[]> => {
    const response = await apiClient.get(API_PATH);
    const albums = response.data || [];
    return albums.map((album: any) => ({
      albumId: album.id,
      name: album.name
    }));
  },

  // 앨범 프로필 조회
  getAlbumProfile: async (albumId: number): Promise<AlbumProfileResponse> => {
    const response = await apiClient.get(`${API_PATH}/${albumId}`);
    return response.data;
  },

  // 앨범 이미지 추가
  addAlbumImage: async (albumId: number, imageFile: File): Promise<string> => {
    const formData = new FormData();
    formData.append('albumImage', imageFile);

    const response = await apiClient.post(
      `${API_PATH}/${albumId}/image`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  // 질문 릴레이 조회
  getQuestionRelay: async (albumId: number): Promise<QuestionResponse[]> => {
    const response = await apiClient.get(`${API_PATH}/${albumId}/question-relay`);
    return response.data;
  },

  // 질문 생성
  createQuestion: async (
    albumId: number,
    question: string
  ): Promise<QuestionResponse> => {
    const response = await apiClient.post(
      `${API_PATH}/${albumId}/question-relay/question`,
      { question }
    );
    return response.data;
  },

  // 질문 답변 음성 조회
  getQuestionAudio: async (
    albumId: number,
    questionId: number
  ): Promise<string> => {
    const response = await apiClient.get(
      `${API_PATH}/${albumId}/question-relay/question/${questionId}`
    );
    const base64String = response.data.base64;
    return base64String.includes(',')
      ? base64String.split(',')[1]
      : base64String;
  },

  // 질문 답변 생성
  createAnswer: async (
    albumId: number,
    questionId: number,
    audioFile: File
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('answerVoice', audioFile);

    await apiClient.post(
      `${API_PATH}/${albumId}/question-relay/question/${questionId}/answer`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  },

  // 데일리북 조회
  getDailyBooks: async (albumId: number): Promise<DailyBookResponse[]> => {
    const response = await apiClient.get(`${API_PATH}/${albumId}/daily-book`);
    return response.data;
  },

  // 데일리북 페이지 조회
  getDailyBookPage: async (
    albumId: number,
    dailyBookId: number,
    pageNumber: number
  ): Promise<DailyBookPageResponse> => {
    const response = await apiClient.get(
      `${API_PATH}/${albumId}/daily-book/${dailyBookId}/${pageNumber}`
    );
    return response.data;
  },

  // 데일리북 조회 (새로운 API)
  getDailyBook: async (
    albumId: number,
    dailyBookId: number
  ): Promise<DailyBookPageResponse> => {
    const response = await apiClient.get(
      `${API_PATH}/${albumId}/daily-book/${dailyBookId}`
    );
    return response.data;
  },

  // 데일리북 음성 재생
  getDailyBookVoice: async (
    albumId: number,
    dailyBookId: number,
    dailyBookDetailId: number
  ): Promise<string> => {
    const response = await apiClient.get(
      `${API_PATH}/${albumId}/daily-book/${dailyBookId}/${dailyBookDetailId}/voice`
    );
    const base64String = response.data.base64;
    return base64String.includes(',')
      ? base64String.split(',')[1]
      : base64String;
  },

  // 데일리북 생성
  createDailyBook: async (
    albumId: number,
    title: string,
    pages: PageData[]
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('title', title);

    pages.forEach((page, index) => {
      if (page.image) {
        formData.append(`pages[${index}].image`, page.image);
      }
      if (page.voice) {
        formData.append(`pages[${index}].voice`, page.voice);
      }
    });

    await apiClient.post(`${API_PATH}/${albumId}/daily-book`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // 타임캡슐 조회
  getTimeCapsules: async (albumId: number): Promise<TimeCapsuleResponse[]> => {
    const response = await apiClient.get(`${API_PATH}/${albumId}/time-capsule`);
    return response.data;
  },

  // 타임캡슐 생성
  createTimeCapsule: async (
    albumId: number,
    unsealDate: string,
    voiceFile: File
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('unsealDate', unsealDate);
    formData.append('voice', voiceFile);

    await apiClient.post(`${API_PATH}/${albumId}/time-capsule`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // 타임캡슐 음성 조회
  getTimeCapsuleAudio: async (
    albumId: number,
    timeCapsuleId: number
  ): Promise<string> => {
    const response = await apiClient.get(
      `${API_PATH}/${albumId}/time-capsule/${timeCapsuleId}`
    );
    const base64String = response.data.base64;
    return base64String.includes(',')
      ? base64String.split(',')[1]
      : base64String;
  },

  // 앨범 정보 조회
  getAlbumInfo: async (albumId: number): Promise<AlbumProfileResponse> => {
    const response = await apiClient.get(`${API_PATH}/${albumId}`);
    return response.data;
  },

  // 프로필 사진 수정
  updateProfileImage: async (
    albumId: number,
    profileImageBase64: string
  ): Promise<void> => {
    await apiClient.put(`${API_PATH}/${albumId}/profile-image`, {
      profileImage: profileImageBase64,
    });
  },

  // 이름 수정
  updateName: async (albumId: number, name: string): Promise<void> => {
    await apiClient.put(`${API_PATH}/${albumId}/name`, { name });
  },

  // 성별 수정
  updateGender: async (albumId: number, gender: string): Promise<void> => {
    await apiClient.put(`${API_PATH}/${albumId}/gender`, { gender });
  },

  // 생년월일 수정
  updateBirthdate: async (albumId: number, birthdate: string): Promise<void> => {
    await apiClient.put(`${API_PATH}/${albumId}/birthdate`, { birthdate });
  },

  // 앨범 이미지 삭제
  deleteAlbumImage: async (
    albumId: number,
    albumImageId: number
  ): Promise<void> => {
    await apiClient.put(`${API_PATH}/${albumId}/image/${albumImageId}`, '');
  },

  // base64를 Blob으로 변환
  base64ToBlob: (base64: string, mimeType: string = 'audio/mp4'): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  },
};

export default ApiService;
