# VoiceLegacy React PWA

Flutter/Dart로 작성된 VoiceLegacy 앱을 React Progressive Web App으로 변환한 프로젝트입니다.

## 프로젝트 구조

```
src/
├── services/
│   └── apiService.ts          # API 통신 서비스
├── pages/
│   ├── Login.tsx              # 로그인 페이지
│   ├── Signup.tsx             # 회원가입 페이지
│   ├── AlbumList.tsx          # 앨범 목록 페이지
│   └── AlbumMenu.tsx          # 앨범 메뉴 페이지
├── App.tsx                    # 메인 앱 컴포넌트 (라우팅)
└── index.tsx                  # 앱 진입점 (PWA 등록)
```

## 주요 기능

- ✅ 로그인/회원가입
- ✅ 앨범 목록 조회
- ✅ 앨범 메뉴
- 🚧 질문 릴레이 (구현 예정)
- 🚧 타임캡슐 (구현 예정)
- 🚧 데일리북 (구현 예정)
- 🚧 앨범 프로필 (구현 예정)

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm start
```

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
