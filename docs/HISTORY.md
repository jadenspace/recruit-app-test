# 프로젝트 개발 히스토리: 아이아이리크루트 (IIC-Recruit)

이 문서는 "아이아이리크루트" 앱 개발 과정에서의 주요 프롬프트 요청, 답변, 수정 사항 및 기술적 결정 사항에 대한 전체 히스토리를 기록합니다.

---

## 📅 프로젝트 개요
- **앱 명칭**: 아이아이리크루트
- **회사명**: 아이아이컴바인드 (IIC)
- **주요 목표**: 면접자들을 위한 고유 딥링크 기반 인터뷰 답변 제출 및 관리자용 평가 시스템 구축

---

## 🚀 주요 개발 마일스톤

### 1단계: 프로젝트 초기 설정 & Supabase 개발
- **내용**: React Native(Expo) 환경 구축 및 Supabase를 백엔드로 사용한 초기 버전 개발.
- **주요 구현**: 
  - 기본 내비게이션 구조 설계 (`Root`, `Admin`, `Interviewee`)
  - 딥링크(`iic-recruit://`) 설정
  - 질문지 조회 및 답변 제출 UI 구현

### 2단계: Firebase 전면 마이그레이션 (중요 전환점)
- **프롬프트**: "백엔드를 Supabase에서 Firebase로 교체해줘."
- **수정 사항**:
  - `AuthContext`를 Firebase Auth용으로 재작성.
  - 모든 서비스 레이어(`question`, `answer`, `interviewee`, `system`)를 Firestore API로 전환.
  - NoSQL 특성에 맞춰 `answers`와 `evaluations`를 `interviewees`의 서브컬렉션으로 구조화.

### 3단계: 딥링크 내비게이션 및 데이터 연동 최적화
- **이슈**: 딥링크로 접속 시 특정 화면으로 이동하지 않거나 토큰 전달이 안 되는 문제 발생.
- **해결**: 
  - `RootNavigator`에서 `initialRouteName`을 딥링크 토큰 유무에 따라 동적으로 결정하도록 수정.
  - 모든 스택 스크린을 항상 등록하여 React Navigation의 `linking` 기능이 정상 작동하도록 보장.
  - `IntervieweeNavigator`에서 상위로부터 받은 토큰을 하위 스크린으로 `initialParams`를 통해 전달하도록 수정.

### 4단계: 관리자 대시보드 확장 (지원자 관리)
- **프롬프트**: "제출한 인원의 글을 관리자에서 볼 수 있는 페이지를 구현해줘."
- **수정 사항**:
  - `IntervieweeListScreen`: 지원자 목록, 검색, 상태(대기/제출/평가) 필터링 기능 추가.
  - `IntervieweeDetailScreen`: 특정 지원자의 답변 전문 확인 및 합격/불합격 결과 처리 인터페이스 구현.
  - `AdminIntervieweeNavigator`: 관리자 내에서 목록 ↔ 상세 전환을 위한 스택 내비게이터 통합.

### 5단계: 이메일 초대 고도화 및 편의 기능 추가
- **프롬프트**: "이메일 초대 기능을 n8n 웹훅으로 연동해줘." → (이후 변경) "그냥 딥링크를 복사해서 보낼 수 있게 모달로 띄워줘."
- **수정 사항**: 
  - `expo-clipboard` 설치 및 연동.
  - 지원자 목록에 '링크' 버튼 추가 및 클릭 시 딥링크 복사 모달 UI 구현.
  - `RootNavigator`의 내비게이션 구조를 개선하여 딥링크 진입 시 발생하는 'IntervieweeFlow' 인식 오류(Not Found) 해결.
  - `package.json`의 개발/배포 명령어를 `rebuild`, `update`, `deploy` 체계로 직관적으로 재정리.

---

## 🛠 주요 문제 해결 (Bug Fixes)

| 이슈 | 원인 | 해결 방법 |
| :--- | :--- | :--- |
| **Firestore Index 오류** | 복합 쿼리(`isActive` + `questionOrder`)에 필요한 인덱스 부재 | Firebase Console에서 해당 인덱스 생성 가이드 제공 및 생성 |
| **Android 한글 입력 불가** | React Native Paper의 `TextInput`과 Android 기기 간의 호환성 문제 | `TextInput`을 React Native 기본 컴포넌트로 교체 및 커스텀 스타일 적용 |
| **데이터 미반영 현상 (1)** | Firestore 콘솔에서 수동 수정 시 데이터 타입(String/Boolean) 불일치 | `isActive` 필드를 반드시 Boolean 타입으로 설정하도록 가이드 |
| **데이터 미반영 현상 (2)** | 상세 화면에서 수정한 결과가 목록 화면에 즉시 나타나지 않음 | `IntervieweeListScreen`에 `useFocusEffect`를 적용하여 화면 진입 시 자동 새로고침 구현 |
| **Firestore 보안 규칙 오류** | 서브컬렉션(`answers`)에 대한 쓰기 권한 누락 | `firestore.rules`를 업데이트하여 서브컬렉션 및 문서 업데이트 권한 부여 |

---

## 🏗 기술적 디자인 결정 (Design Decisions)
1. **서브컬렉션 구조**: 면접자 정보 하위에 답변과 평가 정보를 배치하여 개인별 데이터 관리를 명확히 함.
2. **동적 내비게이션**: 인증 상태와 딥링크 존재 여부라는 두 가지 조건을 결합하여 최적의 초기 화면을 렌더링하도록 `RootNavigator` 설계.
3. **EAS Build & iOS**: iOS 빌드를 위한 `GoogleService-Info.plist` 설정 및 `app.json` 구성을 통해 배포 준비성 확보.

---

## 📝 커밋 기록 요약
- `feat: migrate to Firebase and implement admin interviewee management`: 
  - 백엔드 완전 마그레이션
  - 지원자 리스트 및 상세 평가 기능 추가
  - 딥링크 관련 내비게이션 로직 최종 수정
- `feat: add deep link copy modal and fix navigation issues`:
  - 딥링크 복사 모달 및 클립보드 연동
  - 딥링크 내비게이션 오류 해결
  - 개발/배포 명령어 체계 정리

---
*최종 업데이트: 2026-01-20*
