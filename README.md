# 아이아이리크루트 - 면접 문답 및 평가 앱

React Native + Expo + Firebase를 사용한 모바일 면접 관리 시스템입니다.

## 주요 기능

### 면접자 기능
- ✅ 고유 링크(딥링크)로 앱 접속
- ✅ 질문 목록 조회 및 답변 작성
- ✅ 자동 임시 저장 기능
- ✅ 답변 제출
- ✅ 결과 확인 (발표일 이후)

### 관리자 기능
- ✅ 관리자 로그인
- ✅ 질문 관리 (생성/수정/삭제/순서 변경)
- ✅ 시스템 설정 (결과 발표일 설정)
- ✅ 면접자 목록 조회
- ✅ 답변 검토 및 평가
- ✅ 합격/불합격 결정

## 기술 스택

- **Frontend**: React Native, Expo, TypeScript
- **UI**: React Native Paper
- **Navigation**: React Navigation
- **State**: React Query, Context API
- **Backend**: Firebase (Firestore + Auth)
- **Storage**: AsyncStorage

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Firebase 프로젝트 설정

1. [Firebase Console](https://console.firebase.google.com)에서 프로젝트 생성
2. Authentication 활성화 (Email/Password)
3. Firestore Database 생성
4. iOS/Android 앱 등록

### 3. Firebase 설정 파일 추가

#### iOS
`GoogleService-Info.plist` 파일을 `ios/` 폴더에 추가

#### Android  
`google-services.json` 파일을 `android/app/` 폴더에 추가

### 4. Firestore Security Rules 배포

Firebase Console > Firestore Database > Rules에서 `firestore.rules` 파일 내용을 붙여넣기

### 5. 관리자 계정 생성

1. Firebase Authentication에서 관리자 이메일로 사용자 생성
2. Firestore에서 `admins` 컬렉션에 문서 추가:

```
Collection: admins
Document ID: {user_uid}
Fields:
  role: "super_admin"
  createdAt: {timestamp}
```

### 6. 시스템 설정 초기화

Firestore에서 시스템 설정 추가:

```
Collection: systemSettings
Document ID: config
Fields:
  resultAnnouncementDate: {timestamp}
```

### 7. 앱 실행

```bash
# Expo 개발 서버 시작
npx expo start

# iOS 시뮬레이터
npx expo start --ios

# Android 에뮬레이터
npx expo start --android
```

## Firestore 데이터 구조

### Collections

1. **interviewees** - 면접자 정보
   ```
   {
     email: string,
     name: string,
     accessToken: string,
     status: 'pending' | 'submitted' | 'evaluated',
     result: 'pass' | 'fail' | null,
     createdAt: timestamp,
     updatedAt: timestamp
   }
   ```
   - **Subcollection: answers** - 면접자 답변
   - **Subcollection: evaluations** - 평가 기록

2. **questions** - 질문 목록
   ```
   {
     questionText: string,
     questionOrder: number,
     isActive: boolean,
     createdAt: timestamp
   }
   ```

3. **admins** - 관리자 권한
   ```
   Document ID: {user_uid}
   {
     role: 'super_admin' | 'admin',
     createdAt: timestamp
   }
   ```

4. **systemSettings** - 시스템 설정
   ```
   Document ID: config
   {
     resultAnnouncementDate: timestamp
   }
   ```

## 딥링크 사용법

면접자는 다음 형식의 딥링크로 앱에 접속합니다:

```
iic-recruit://interview/{access_token}
```

### 면접자 생성 예시

Firestore Console에서 `interviewees` 컬렉션에 문서 추가:

```
{
  email: "candidate@example.com",
  name: "홍길동",
  accessToken: "unique_token_123",
  status: "pending",
  result: null,
  createdAt: {서버 타임스탬프},
  updatedAt: {서버 타임스탬프}
}
```

면접자에게 전달할 링크:
```
iic-recruit://interview/unique_token_123
```

## 프로젝트 구조

```
iic-recruit-app/
├── src/
│   ├── components/        # 재사용 가능한 컴포넌트
│   ├── contexts/          # Context API (AuthContext)
│   ├── hooks/             # 커스텀 hooks
│   ├── lib/               # Firebase 초기화
│   ├── navigation/        # 네비게이션 설정
│   ├── screens/           # 화면 컴포넌트
│   │   ├── admin/         # 관리자 화면
│   │   └── interviewee/   # 면접자 화면
│   ├── services/          # Firestore 비즈니스 로직
│   └── types/             # TypeScript 타입 정의
├── firestore.rules        # Firestore Security Rules
├── App.tsx                # 앱 진입점
└── app.json               # Expo 설정
```

## 보안

- **Firestore Security Rules**로 데이터 접근 제어
- 관리자만 민감한 데이터 접근 가능
- 결과는 발표일 이후에만 조회 가능

## 라이선스

MIT
