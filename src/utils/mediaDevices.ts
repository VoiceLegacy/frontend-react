/**
 * 브라우저 호환성을 위한 getUserMedia 유틸리티
 * iOS Safari 및 구형 브라우저 지원
 */

export interface MediaStreamConstraints {
  audio?: boolean | MediaTrackConstraints;
  video?: boolean | MediaTrackConstraints;
}

// Navigator 타입 확장 (mediaDevices를 optional로 오버라이드)
interface NavigatorWithMediaDevices {
  mediaDevices?: {
    getUserMedia(constraints: MediaStreamConstraints): Promise<MediaStream>;
    enumerateDevices(): Promise<MediaDeviceInfo[]>;
    getSupportedConstraints(): MediaTrackSupportedConstraints;
  };
  getUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: Error) => void
  ) => void;
  webkitGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: Error) => void
  ) => void;
  mozGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: Error) => void
  ) => void;
  msGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: Error) => void
  ) => void;
}

/**
 * 브라우저 호환성을 고려한 getUserMedia
 */
export async function getUserMedia(constraints: MediaStreamConstraints): Promise<MediaStream> {
  const nav = navigator as unknown as NavigatorWithMediaDevices;
  
  // navigator.mediaDevices가 있는 경우 (최신 브라우저)
  if (nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === 'function') {
    return nav.mediaDevices.getUserMedia(constraints);
  }

  // navigator.mediaDevices가 없는 경우, 폴백 처리
  // iOS Safari나 구형 브라우저의 경우
  const getUserMediaFallback =
    nav.getUserMedia ||
    nav.webkitGetUserMedia ||
    nav.mozGetUserMedia ||
    nav.msGetUserMedia;

  if (getUserMediaFallback) {
    return new Promise((resolve, reject) => {
      getUserMediaFallback!.call(navigator, constraints, resolve, reject);
    });
  }

  // navigator.mediaDevices가 아직 준비되지 않은 경우, 약간 기다린 후 재시도
  if (!nav.mediaDevices) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    // 재시도 시 원본 navigator.mediaDevices 확인
    const originalMediaDevices = (navigator as any).mediaDevices;
    if (originalMediaDevices && typeof originalMediaDevices.getUserMedia === 'function') {
      return originalMediaDevices.getUserMedia(constraints);
    }
  }

  // 현재 프로토콜과 호스트 정보 확인
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
  const isHTTPS = protocol === 'https:';
  
  let errorMessage = 'getUserMedia를 사용할 수 없습니다.\n\n';
  
  if (!isHTTPS && !isLocalhost) {
    errorMessage += 
      '⚠️ HTTPS 연결이 필요합니다.\n' +
      `현재 프로토콜: ${protocol}\n` +
      `현재 호스트: ${hostname}\n\n` +
      'Chrome과 Safari는 보안상의 이유로 HTTP(IP 주소)에서 마이크 접근을 제한합니다.\n\n' +
      '해결 방법:\n' +
      '1. HTTPS로 서버를 설정하세요 (권장)\n' +
      '2. 또는 localhost로 접속하세요 (http://localhost:3000)';
  } else {
    errorMessage += 
      '브라우저가 getUserMedia를 지원하지 않거나, ' +
      '마이크 권한이 거부되었을 수 있습니다.\n\n' +
      '브라우저 설정에서 마이크 권한을 확인해주세요.';
  }
  
  throw new Error(errorMessage);
}

/**
 * MediaRecorder 지원 여부 확인
 */
export function isMediaRecorderSupported(): boolean {
  return typeof MediaRecorder !== 'undefined';
}

/**
 * getUserMedia 지원 여부 확인
 */
export function isGetUserMediaSupported(): boolean {
  const nav = navigator as unknown as NavigatorWithMediaDevices;
  const originalMediaDevices = (navigator as any).mediaDevices;
  
  return !!(
    (originalMediaDevices && typeof originalMediaDevices.getUserMedia === 'function') ||
    nav.getUserMedia ||
    nav.webkitGetUserMedia ||
    nav.mozGetUserMedia ||
    nav.msGetUserMedia
  );
}

