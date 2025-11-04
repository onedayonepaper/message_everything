# Message Everything

AI 관련 뉴스, 일정, To-Do를 한 곳에서 관리하는 웹 애플리케이션입니다.

## 기능

- **실시간 AI 뉴스**: Google News RSS에서 AI/ML/LLM 관련 최신 뉴스를 자동으로 수집
  - 카테고리별 필터링 (AI, ML, LLM, Research, Industry, Other)
  - 자동 태그 추출
  - 파일 시스템에 자동 저장
  - 원본 뉴스 링크 제공
  - **오늘의 뉴스를 Discord로 전송** (NEW!)
- **달력 & 일정 관리**: 회의, 이벤트 등 일정을 월간 달력 뷰로 확인 및 관리
- **To-Do 관리**: 우선순위와 상태를 포함한 할 일 목록 관리

## 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Storage**: File-based JSON storage
- **RSS Parser**: rss-parser (Google News RSS 파싱)
- **Calendar**: react-calendar
- **Integration**: Discord Webhook API
- **API**: Next.js API Routes (서버사이드 RSS 처리 및 Discord 전송)

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Discord Webhook 설정 (선택사항)

오늘의 AI 뉴스를 Discord로 전송하려면 Discord Webhook URL이 필요합니다.

#### Discord Webhook 생성 방법

1. Discord 서버에서 설정(⚙️) → **통합** 메뉴로 이동
2. **웹후크** 탭 선택
3. **새 웹후크** 버튼 클릭
4. 웹후크 이름 설정 (예: AI 뉴스봇)
5. 뉴스를 받을 채널 선택
6. **웹후크 URL 복사** 클릭

#### 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가합니다:

```env
DISCORD_WEBHOOK_URL=your_discord_webhook_url_here
```

복사한 Webhook URL을 `your_discord_webhook_url_here` 자리에 붙여넣습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 애플리케이션을 확인하세요.

### 4. Discord로 뉴스 전송 (선택사항)

1. AI 뉴스 탭으로 이동
2. **오늘의 뉴스 전송** 버튼 클릭 (Discord 아이콘)
3. Discord 채널에서 오늘 날짜의 뉴스 확인

## 프로젝트 구조

```
message_everything/
├── app/                         # Next.js App Router
│   ├── api/
│   │   ├── discord/
│   │   │   └── send-news/      # Discord 뉴스 전송 API
│   │   │       └── route.ts
│   │   ├── news/               # 뉴스 관련 API
│   │   │   ├── route.ts        # Google News RSS API
│   │   │   ├── save/           # 뉴스 저장 API
│   │   │   └── cleanup/        # 중복 제거 API
│   │   ├── schedules/          # 일정 관련 API
│   │   │   └── route.ts
│   │   └── todos/              # To-Do 관련 API
│   │       └── route.ts
│   ├── layout.tsx              # Root 레이아웃
│   ├── page.tsx                # 메인 페이지
│   └── globals.css             # 전역 스타일
├── components/                 # React 컴포넌트
│   ├── CalendarView.tsx        # 달력 뷰 (월간 캘린더)
│   ├── NewsList.tsx            # AI 뉴스 리스트 (Discord 전송 포함)
│   ├── ScheduleList.tsx        # 일정 목록
│   └── TodoList.tsx            # To-Do 목록
├── data/                       # 파일 기반 데이터 저장
│   ├── news/                   # 뉴스 JSON 파일들
│   ├── schedules/              # 일정 JSON 파일들
│   └── todos/                  # To-Do JSON 파일들
├── lib/                        # 유틸리티 함수
│   └── fileStorage.ts          # 파일 시스템 관리
├── scripts/                    # 유틸리티 스크립트
│   └── add-all-data.ts         # 샘플 데이터 추가
├── types/                      # TypeScript 타입 정의
│   └── index.ts
├── .env.local                  # 환경 변수 (Discord Webhook URL)
└── package.json
```

## 주요 기능 설명

### AI 뉴스 자동 수집
- Google News RSS API를 통해 실시간 AI 관련 뉴스 수집
- 3개의 RSS 피드에서 뉴스 수집:
  - AI 인공지능
  - ChatGPT GPT
  - 머신러닝 딥러닝
- 자동 태그 추출 및 카테고리 분류
- 중복 뉴스 자동 감지 및 제거 (URL 및 제목 기반)
- 클릭 한 번으로 최신 뉴스 업데이트

### Discord 통합
- **오늘의 뉴스 전송**: 오늘 날짜의 모든 AI 뉴스를 Discord 채널로 자동 전송
- 카테고리별로 구분된 Embed 메시지
- 각 카테고리별 색상 코딩 (AI: 파랑, ML: 초록, LLM: 보라 등)
- 뉴스 제목, 요약, 원본 링크 포함
- Discord Webhook을 통한 안전한 전송

### 달력 & 일정 관리
- 월간 캘린더 뷰로 일정 및 할 일 시각화
- 이벤트가 있는 날짜에 시각적 인디케이터 표시
- 날짜 선택 시 해당 일의 상세 일정 및 할 일 표시
- 전체 일정 및 할 일 통계 카드

## 데이터 모델

### News (AI 뉴스)
- 제목, 내용, 출처, URL (Google News RSS에서 자동 수집)
- 카테고리: AI, ML, LLM, Research, Industry, Other
- 발행일, 자동 추출 태그

### Schedule (일정)
- 제목, 설명, 시작/종료 시간
- 장소, 참석자, 종일 여부
- 알림 설정

### Todo (할 일)
- 제목, 설명
- 우선순위: low, medium, high, urgent
- 상태: pending, in_progress, completed, cancelled
- 마감일, 태그

## 빌드 및 배포

### 프로덕션 빌드

```bash
npm run build
```

### 프로덕션 서버 실행

```bash
npm start
```

## License

MIT
