# 한국어 성적 기록 관리 시스템

## 개요
Firebase Firestore를 사용하는 학생 성적 기록 관리 및 분석 시스템입니다. 성적 데이터를 조회하고, 등급 분포를 분석하며, 개인 등수를 확인할 수 있습니다.

## 주요 기능
1. **성적 기록 테이블**
   - 년도, 학기, 고사, 과목, 평균, 표준편차, 등록일 표시
   - 다중 정렬 기능 (클릭하여 오름차순/내림차순 전환)
   - 행 클릭 시 상세 정보 확장

2. **등급 분포 상세 보기**
   - 5등급제 및 9등급제 지원
   - 등급별 점수 범위, 등급 컷, 절대값, 동점자 정보
   - 평균 및 표준편차 요약 테이블

3. **점수 분포 히스토그램**
   - Chart.js 기반 시각화
   - 10점 단위 구간별 인원 수 표시
   - 테이블과 차트 간 토글 가능

4. **개인 등수 조회**
   - 점수 입력으로 등수 확인
   - 동점자 처리 지원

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
│   └── RankLookup.tsx           # 등수 조회 패널
├── lib/
│   ├── firebase.ts              # Firebase 초기화
│   ├── gradeService.ts          # 데이터 fetching 및 계산 로직
│   └── queryClient.ts           # React Query 설정
├── pages/
│   └── GradeHistoryPage.tsx     # 메인 페이지
└── App.tsx                       # 앱 루트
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
  timestamp: Timestamp;     // 등록 시각
}
```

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

## 최근 변경사항
- 2025-01-XX: 초기 프로젝트 설정
- Firebase Firestore 통합
- Material Design 기반 UI 구현
- 한글 최적화 (Noto Sans KR, line-height 1.6, word-break: keep-all)
- 차트 시각화 추가
- 반응형 디자인 구현
