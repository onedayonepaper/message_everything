// Script to add all reference data via API
// This ensures proper validation and processing

const SCHEDULES_API = 'http://localhost:3000/api/schedules';
const TODOS_API = 'http://localhost:3000/api/todos';

// Sample schedules (10-30부터 11-03까지만 샘플로 추가)
const sampleSchedules = [
  {
    title: "모빌리티 & 무릎 프리햅 20분",
    description: "ITB/둔근 활성화, 햄스트링/비복근 스트레칭",
    startTime: "2025-10-30T06:30:00+09:00",
    endTime: "2025-10-30T06:50:00+09:00",
    isAllDay: false
  },
  {
    title: "점심 근력 30분",
    description: "하체 저충격 + 상체/코어 혼합 서킷 2~3세트",
    startTime: "2025-10-30T12:30:00+09:00",
    endTime: "2025-10-30T13:00:00+09:00",
    isAllDay: false
  },
  {
    title: "퇴근 후 공부 1h — 스마트카페/IoT 시스템",
    description: "포커스 모드, 알림 끄기",
    startTime: "2025-10-30T20:00:00+09:00",
    endTime: "2025-10-30T21:00:00+09:00",
    isAllDay: false
  },
  {
    title: "무릎 케어 15분",
    description: "폼롤러 외측/장요근, TKE/클램셸 2세트",
    startTime: "2025-10-30T22:10:00+09:00",
    endTime: "2025-10-30T22:25:00+09:00",
    isAllDay: false
  }
];

const allTodos = [
  {
    title: "무릎 보호대 선택/구매",
    description: "슬개대 vs 무릎 감싸는 보호대 비교, 계단 내리막 고려",
    priority: "high",
    status: "pending",
    dueDate: "2025-10-31",
    tags: ["Health"]
  },
  {
    title: "러닝폼 셀프 촬영 & 체크리스트",
    description: "외측 통증 포인트 관찰, 케이던스 유지",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-03",
    tags: ["Health"]
  },
  {
    title: "무릎 통증 스케일 기록 (11/02)",
    description: "계단/내리막 통증 0~10, 위치 메모",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-02",
    tags: ["Health", "리커버리"]
  },
  {
    title: "무릎 통증 스케일 기록 (11/09)",
    description: "계단/내리막 통증 0~10, 위치 메모",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-09",
    tags: ["Health", "리커버리"]
  },
  {
    title: "무릎 통증 스케일 기록 (11/16)",
    description: "계단/내리막 통증 0~10, 위치 메모",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-16",
    tags: ["Health", "리커버리"]
  },
  {
    title: "무릎 통증 스케일 기록 (11/23)",
    description: "계단/내리막 통증 0~10, 위치 메모",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-23",
    tags: ["Health", "리커버리"]
  },
  {
    title: "무릎 통증 스케일 기록 (11/30)",
    description: "계단/내리막 통증 0~10, 위치 메모",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-30",
    tags: ["Health", "리커버리"]
  },
  {
    title: "공부 루틴 템플릿 고정(주제 로테이션)",
    description: "월:Go / 화:6AM / 수:정책 / 목:IoT / 금:키오스크",
    priority: "high",
    status: "pending",
    dueDate: "2025-10-31",
    tags: ["Study"]
  },
  {
    title: "LLM 요약 PoC",
    description: "길이/톤/출처 유지",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-10",
    tags: ["Daily 6AM", "LLM"]
  },
  {
    title: "키워드 트렌드 추출 PoC",
    description: "N-gram/TF-IDF/랭킹",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-12",
    tags: ["Daily 6AM", "NLP"]
  },
  {
    title: "중복 기사 클러스터링 PoC",
    description: "임베딩 기반 클러스터",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-15",
    tags: ["Daily 6AM", "IR"]
  },
  {
    title: "Slack/카카오 채널 옵션 결정",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-08",
    tags: ["Daily 6AM"]
  },
  {
    title: "대시보드 스케치",
    description: "최근 7/30일 히스토리 + 클릭로그",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-22",
    tags: ["Daily 6AM"]
  },
  {
    title: "v1.0 릴리스 점검",
    description: "",
    priority: "urgent",
    status: "pending",
    dueDate: "2025-11-30",
    tags: ["Daily 6AM"]
  },
  {
    title: "라우팅/인덱싱 마무리",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-07",
    tags: ["Go Media Server"]
  },
  {
    title: "HLS 스트리밍 테스트",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-14",
    tags: ["Go Media Server"]
  },
  {
    title: "Docker 배포 스크립트",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-21",
    tags: ["Go Media Server"]
  },
  {
    title: "키오스크 모드 설정",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-09",
    tags: ["Android Kiosk"]
  },
  {
    title: "프린터 드라이버 연동",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-16",
    tags: ["Android Kiosk"]
  },
  {
    title: "결제 UX 초안",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-23",
    tags: ["Android Kiosk"]
  },
  {
    title: "devices.yaml 초안",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-05",
    tags: ["IoT"]
  },
  {
    title: "Zigbee 게이트웨이 테스트",
    description: "",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-13",
    tags: ["IoT"]
  },
  {
    title: "원격 릴레이 박스 v0.1",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-20",
    tags: ["IoT"]
  },
  {
    title: "미국 정책/포트폴리오 주간 리뷰 (11/01)",
    description: "에너지/반도체/리쇼어링 이슈 체크",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-01",
    tags: ["Finance", "투자"]
  },
  {
    title: "미국 정책/포트폴리오 주간 리뷰 (11/08)",
    description: "에너지/반도체/리쇼어링 이슈 체크",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-08",
    tags: ["Finance", "투자"]
  },
  {
    title: "미국 정책/포트폴리오 주간 리뷰 (11/15)",
    description: "에너지/반도체/리쇼어링 이슈 체크",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-15",
    tags: ["Finance", "투자"]
  },
  {
    title: "미국 정책/포트폴리오 주간 리뷰 (11/22)",
    description: "에너지/반도체/리쇼어링 이슈 체크",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-22",
    tags: ["Finance", "투자"]
  },
  {
    title: "미국 정책/포트폴리오 주간 리뷰 (11/29)",
    description: "에너지/반도체/리쇼어링 이슈 체크",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-29",
    tags: ["Finance", "투자"]
  },
  {
    title: "오버나이트 오트 SOP 작성",
    description: "아침 고정 루틴화",
    priority: "medium",
    status: "pending",
    dueDate: "2025-11-01",
    tags: ["LifeOps"]
  },
  {
    title: "주간 밀프렙(일요일)",
    description: "단백질/식이섬유 중심, 저녁은 라이트",
    priority: "high",
    status: "pending",
    dueDate: "2025-11-02",
    tags: ["LifeOps", "식단"]
  },
  {
    title: "식재료 기록지 리팩토링(간단)",
    description: "",
    priority: "low",
    status: "pending",
    dueDate: "2025-11-11",
    tags: ["LifeOps"]
  }
];

async function addSchedules() {
  console.log('\n📅 일정 추가 중...');
  let count = 0;

  for (const schedule of sampleSchedules) {
    try {
      const response = await fetch(SCHEDULES_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedule),
      });

      if (response.ok) {
        count++;
        console.log(`  ✓ ${schedule.title}`);
      } else {
        console.error(`  ✗ ${schedule.title}: ${response.statusText}`);
      }
    } catch (error) {
      console.error(`  ✗ ${schedule.title}: ${error}`);
    }
  }

  console.log(`✅ 일정 ${count}개 추가 완료\n`);
}

async function addTodos() {
  console.log('📋 할 일 추가 중...');
  let count = 0;

  for (const todo of allTodos) {
    try {
      const response = await fetch(TODOS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todo),
      });

      if (response.ok) {
        count++;
        console.log(`  ✓ ${todo.title}`);
      } else {
        console.error(`  ✗ ${todo.title}: ${response.statusText}`);
      }
    } catch (error) {
      console.error(`  ✗ ${todo.title}: ${error}`);
    }
  }

  console.log(`✅ 할 일 ${count}개 추가 완료\n`);
}

async function main() {
  console.log('\n🚀 참고 데이터 추가 시작...\n');
  console.log('⚠️  Next.js 개발 서버가 실행 중이어야 합니다 (localhost:3000)\n');

  await addSchedules();
  await addTodos();

  console.log('🎉 모든 데이터 추가 완료!\n');
}

main().catch(console.error);
