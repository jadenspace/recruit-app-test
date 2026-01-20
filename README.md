# 아이아이리크루트 - 면접 문답 및 평가 앱

React Native + Expo를 사용한 모바일 면접 관리 시스템입니다.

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
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Storage**: AsyncStorage

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example` 파일을 복사하여 `.env` 파일을 생성하고, Supabase 정보를 입력합니다:

```bash
cp .env.example .env
```

`.env` 파일 내용:
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. Supabase 설정

1. [Supabase](https://supabase.com)에서 새 프로젝트 생성
2. `supabase/schema.sql` 파일의 내용을 Supabase SQL Editor에서 실행
3. Settings > API에서 URL과 anon key를 복사하여 `.env` 파일에 입력

### 4. 관리자 계정 생성

1. Supabase Authentication에서 관리자 이메일로 사용자 생성
2. SQL Editor에서 다음 쿼리 실행:

```sql
INSERT INTO public.admins (user_id, role)
VALUES ('your_user_id_here', 'super_admin');
```

### 5. 앱 실행

```bash
# Expo 개발 서버 시작
npx expo start

# iOS 시뮬레이터
npx expo start --ios

# Android 에뮬레이터
npx expo start --android

# Expo Go 앱으로 테스트 (실제 기기)
# QR 코드를 스캔하여 실행
```

## 딥링크 사용법

면접자는 다음 형식의 딥링크로 앱에 접속합니다:

```
iic-recruit://interview/{access_token}
```

### 면접자 생성 예시

```sql
INSERT INTO public.interviewees (email, name, access_token)
VALUES ('candidate@example.com', '홍길동', 'unique_token_123');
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
│   ├── lib/               # 라이브러리 설정 (Supabase)
│   ├── navigation/        # 네비게이션 설정
│   ├── screens/           # 화면 컴포넌트
│   │   ├── admin/         # 관리자 화면
│   │   └── interviewee/   # 면접자 화면
│   ├── services/          # 비즈니스 로직
│   └── types/             # TypeScript 타입 정의
├── supabase/              # 데이터베이스 스키마
├── App.tsx                # 앱 진입점
└── app.json               # Expo 설정
```

## 주요 화면

### 면접자
- `InterviewScreen`: 질문 답변 화면
- `ResultScreen`: 결과 확인 화면

### 관리자
- `LoginScreen`: 로그인 화면
- `QuestionManagementScreen`: 질문 관리 화면
- `SystemSettingsScreen`: 시스템 설정 화면

## 데이터베이스 스키마

- `interviewees`: 면접자 정보
- `questions`: 질문 목록
- `answers`: 면접자 답변
- `evaluations`: 평가 기록
- `admins`: 관리자 권한
- `system_settings`: 시스템 설정

## 라이선스

MIT
