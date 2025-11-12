# 한국어 성적 기록 관리 시스템

## 개요
Firebase Firestore를 사용하는 학생 성적 기록 관리 및 분석 시스템입니다. 성적 데이터를 조회하고, 등급 분포를 분석하며, 개인 등수를 확인할 수 있습니다.

## 주요 기능
1. **성적입력 (Grade Input Page)**
   - 과목명 입력
   - 총 인원 수 입력 (선택사항)
   - 점수 입력: 줄바꿈 또는 Excel 붙여넣기 지원
   - 실시간 인원 수 표시 및 자동 계산
   - 입력 검증: 총 인원 수와 실제 점수 개수 불일치 시 경고
   - 자동 평균/표준편차 계산
   - 9등급제 자동 등급 분류
   - 처리 후 자동 성적 기록 저장

2. **성적 기록 테이블**
   - 년도, 학기, 고사, 과목, 평균, 표준편차, 등록일 표시
   - 다중 정렬 기능 (클릭하여 오름차순/내림차순 전환)
   - 행 클릭 시 상세 정보 확장
   - 년도/학기/과목별 필터링 기능

3. **등급 분포 상세 보기**
   - 5등급제 및 9등급제 지원
   - 등급별 점수 범위, 등급 컷, 절대값, 동점자 정보
   - 평균 및 표준편차 요약 테이블

4. **점수 분포 히스토그램**
   - Chart.js 기반 시각화
   - 10점 단위 구간별 인원 수 표시
   - 테이블과 차트 간 토글 가능

5. **개인 등수 조회**
   - 점수 입력으로 등수 확인
   - 동점자 처리 지원

6. **데이터 내보내기**
   - 필터링된 성적 기록을 Excel 파일로 내보내기
   - 등급별 분포 포함
   - 한글 파일명 자동 생성

7. **관리자 패널** 
   - 성적 기록 추가/수정/삭제 기능
   - 원점수 입력 시 자동 등급 계산
   - 클라이언트 기반 UI 인증 (기본 비밀번호: admin1234)
   - 🔒 **중요**: 현재 구현은 UI 레벨 인증만 제공하며, **프로덕션 배포 전 반드시 Firestore Security Rules 적용 필요**

## 기술 스택
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Firebase Firestore
- **차트**: Chart.js, react-chartjs-2
- **상태 관리**: TanStack Query (React Query)
- **라우팅**: Wouter
- **빌드 도구**: Vite

## 프로젝트 구조
```
client/src/
├── components/
│   ├── GradeHistoryTable.tsx    # 메인 성적 테이블
│   ├── GradeDetailView.tsx      # 상세 정보 패널
│   ├── ScoreHistogram.tsx       # 점수 분포 차트
│   ├── RankLookup.tsx           # 등수 조회 패널
│   ├── FilterPanel.tsx          # 필터 컨트롤
│   └── ExportButton.tsx         # Excel 내보내기
├── lib/
│   ├── firebase.ts              # Firebase 초기화
│   ├── gradeService.ts          # 데이터 fetching, CRUD, 계산 로직
│   └── queryClient.ts           # React Query 설정
├── pages/
│   ├── GradeInputPage.tsx       # 성적입력 페이지 (/input)
│   ├── GradeHistoryPage.tsx     # 메인 페이지 (/)
│   └── AdminPage.tsx            # 관리자 페이지 (/admin)
└── App.tsx                       # 앱 루트 및 라우팅
shared/
└── schema.ts                     # 타입 정의 및 유틸리티
```

## 디자인 시스템
- **색상**: Material Design Blue (#1976d2) 및 Green (#43a047)
- **타이포그래피**: Noto Sans KR (구글 폰트)
- **간격**: Tailwind spacing units (2, 4, 8, 12, 16, 24, 32)
- **반응형**: 모바일(<768px)과 데스크톱(≥768px) 지원

## Firebase 설정
프로젝트는 다음 Firebase 프로젝트에 연결되어 있습니다:
- Project ID: `a-descending-order-of-gr-fdbef`
- Firestore Collection: `grades`

## 데이터 모델
Firestore 문서 구조:
```typescript
{
  subject: string;          // 과목명
  average: number;          // 평균 점수
  stddev: number;           // 표준편차
  rawScores: number[];      // 원점수 배열
  buckets: {                // 등급별 점수 배열
    [grade: number]: number[];
  };
  totalStudents?: number;   // 총 인원 수 (선택사항)
  timestamp: Timestamp;     // 등록 시각
}
```

### totalStudents 필드 처리
- 성적입력 페이지에서 사용자가 입력한 총 인원 수와 실제 점수 개수가 다를 경우, 경고 토스트 표시
- **항상 실제 점수 개수(rawScores.length)를 totalStudents로 저장**하여 데이터 일관성 보장
- 등급 계산 시 totalStudents 우선 사용, 없으면 rawScores.length 사용
- 기존 데이터 호환성 유지 (totalStudents가 없는 레코드도 정상 동작)

## 등급 계산 로직
- **5등급제**: 1등급(10%), 2등급(34%), 3등급(66%), 4등급(90%), 5등급(100%)
- **9등급제**: 1등급(4%), 2등급(11%), 3등급(23%), 4등급(40%), 5등급(60%), 6등급(77%), 7등급(89%), 8등급(96%), 9등급(100%)
- 동점자 처리: 동점자는 모두 상위 등급에 포함

## 학기/고사 자동 감지
- 1학기: 3월~8월
  - 중간고사: 4월~5월
  - 기말고사: 7월~8월
- 2학기: 9월 이후
  - 중간고사: 9월~10월
  - 기말고사: 11월~12월

## 개발 및 실행
```bash
npm install
npm run dev
```

## 보안 및 프로덕션 배포

### ⚠️ 중요: Firestore Security Rules 필수 설정

현재 관리자 패널은 클라이언트 측 UI 인증만 구현되어 있습니다. **프로덕션 환경에서 사용하기 전**, Firebase Console에서 다음 Security Rules를 반드시 적용해야 합니다:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 모든 사용자는 grades collection 읽기 가능
    match /grades/{document=**} {
      allow read: if true;
      
      // 쓰기 작업은 인증된 관리자만 가능
      // Option 1: Firebase Authentication 사용 시
      allow write: if request.auth != null && request.auth.token.admin == true;
      
      // Option 2: 특정 UID만 허용 시
      // allow write: if request.auth != null && request.auth.uid == "YOUR_ADMIN_UID";
    }
  }
}
```

### Firebase Authentication 설정 (권장)

1. Firebase Console → Authentication → Sign-in methods → Email/Password 활성화
2. 관리자 계정 생성 후 Custom Claims 설정:
   ```javascript
   // Firebase Admin SDK 사용
   admin.auth().setCustomUserClaims(uid, { admin: true });
   ```
3. 클라이언트 코드에서 Firebase Auth 통합

### 대안: 완전한 Read-Only 모드

만약 관리자 기능이 불필요하다면, Security Rules를 다음과 같이 설정:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /grades/{document=**} {
      allow read: if true;
      allow write: if false;  // 모든 쓰기 차단
    }
  }
}
```

## 최근 변경사항
- 2025-11-12: Phase 3 - 성적입력 페이지 추가
  - KoreanScreen 배포 앱 기능 분석 및 통합
  - GradeInputPage 구현: 과목명, 총 인원 수, 점수 입력 기능
  - Excel 붙여넣기 지원 (줄바꿈 또는 공백 구분)
  - 실시간 인원 수 표시 및 자동 계산
  - 총 인원 수 검증 로직: 불일치 시 경고 + 실제 점수 개수로 자동 처리
  - totalStudents 필드 스키마 추가 및 Firebase 통합
  - 네비게이션 업데이트: 성적입력 탭을 성적 기록 왼쪽에 배치
  - 통합 테스트 완료 (Playwright e2e)

- 2025-11-12: Phase 2 기능 추가
  - 년도/학기/과목 필터링
  - Excel 데이터 내보내기
  - 관리자 CRUD 패널 (보안 규칙 설정 필요)
  - 네비게이션 바 추가

- 2025-01-XX: 초기 프로젝트 설정
  - Firebase Firestore 통합
  - Material Design 기반 UI 구현
  - 한글 최적화 (Noto Sans KR, line-height 1.6, word-break: keep-all)
  - 차트 시각화 추가
  - 반응형 디자인 구현
