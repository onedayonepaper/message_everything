import * as fs from 'fs';
import * as path from 'path';

// Reference data
const referenceData = {
  "timezone": "Asia/Seoul",
  "date_range": {
    "start": "2025-10-30",
    "end": "2025-11-30"
  },
  "rationale": {
    "sleep_wake": "보통 01:00 취침 / 06:30 기상 가정(조정 가능)",
    "knee_safe": "저강도/내리막 회피/프리햅·사후 케어 포함",
    "study_habit": "퇴근 후 1시간 고정, 주제 로테이션",
    "weekend": "푸짐한 아침+Z2 유산소+식후 워크, 일요일 리뷰",
    "no_rower_airbike": "로잉/에어바이크 제외, 걷기·상체 에르고 대체"
  },
  "events": [
    {
      "uid": "evt-5o6zag3y84",
      "title": "모빌리티 & 무릎 프리햅 20분",
      "description": "ITB/둔근 활성화, 햄스트링/비복근 스트레칭",
      "start_kst": "2025-10-30T06:30:00+09:00",
      "end_kst": "2025-10-30T06:50:00+09:00",
      "date": "2025-10-30",
      "duration_minutes": 20
    },
    {
      "uid": "evt-753lubfx2c",
      "title": "저강도 유산소 20분 (선택)",
      "description": "경사 걷기 또는 상체 에르고 대체, 내리막 금지",
      "start_kst": "2025-10-30T07:00:00+09:00",
      "end_kst": "2025-10-30T07:20:00+09:00",
      "date": "2025-10-30",
      "duration_minutes": 20
    },
    {
      "uid": "evt-62wxpxkc98",
      "title": "점심 근력 30분",
      "description": "하체 저충격 + 상체/코어 혼합 서킷 2~3세트",
      "start_kst": "2025-10-30T12:30:00+09:00",
      "end_kst": "2025-10-30T13:00:00+09:00",
      "date": "2025-10-30",
      "duration_minutes": 30
    },
    {
      "uid": "evt-ure9y11vwf",
      "title": "퇴근 후 공부 1h — 스마트카페/IoT 시스템",
      "description": "포커스 모드, 알림 끄기",
      "start_kst": "2025-10-30T20:00:00+09:00",
      "end_kst": "2025-10-30T21:00:00+09:00",
      "date": "2025-10-30",
      "duration_minutes": 60
    },
    {
      "uid": "evt-lg5jxuiriw",
      "title": "무릎 케어 15분",
      "description": "폼롤러 외측/장요근, TKE/클램셸 2세트",
      "start_kst": "2025-10-30T22:10:00+09:00",
      "end_kst": "2025-10-30T22:25:00+09:00",
      "date": "2025-10-30",
      "duration_minutes": 15
    },
    {
      "uid": "evt-5fzztks4az",
      "title": "모빌리티 & 무릎 프리햅 20분",
      "description": "ITB/둔근 활성화, 햄스트링/비복근 스트레칭",
      "start_kst": "2025-10-31T06:30:00+09:00",
      "end_kst": "2025-10-31T06:50:00+09:00",
      "date": "2025-10-31",
      "duration_minutes": 20
    },
    {
      "uid": "evt-qev8xf85sx",
      "title": "저강도 유산소 20분 (선택)",
      "description": "경사 걷기 또는 상체 에르고 대체, 내리막 금지",
      "start_kst": "2025-10-31T07:00:00+09:00",
      "end_kst": "2025-10-31T07:20:00+09:00",
      "date": "2025-10-31",
      "duration_minutes": 20
    },
    {
      "uid": "evt-uzjymw4g36",
      "title": "점심 근력 30분",
      "description": "하체 저충격 + 상체/코어 혼합 서킷 2~3세트",
      "start_kst": "2025-10-31T12:30:00+09:00",
      "end_kst": "2025-10-31T13:00:00+09:00",
      "date": "2025-10-31",
      "duration_minutes": 30
    },
    {
      "uid": "evt-oyj4b8l6d5",
      "title": "퇴근 후 공부 1h — 안드로이드 키오스크",
      "description": "포커스 모드, 알림 끄기",
      "start_kst": "2025-10-31T20:00:00+09:00",
      "end_kst": "2025-10-31T21:00:00+09:00",
      "date": "2025-10-31",
      "duration_minutes": 60
    },
    {
      "uid": "evt-92ptdz5c53",
      "title": "무릎 케어 15분",
      "description": "폼롤러 외측/장요근, TKE/클램셸 2세트",
      "start_kst": "2025-10-31T22:10:00+09:00",
      "end_kst": "2025-10-31T22:25:00+09:00",
      "date": "2025-10-31",
      "duration_minutes": 15
    },
    {
      "uid": "evt-3nyw62b41w",
      "title": "주말 푸짐한 아침",
      "description": "단백질 30g 목표, 수분 보충",
      "start_kst": "2025-11-01T08:30:00+09:00",
      "end_kst": "2025-11-01T09:00:00+09:00",
      "date": "2025-11-01",
      "duration_minutes": 30
    },
    {
      "uid": "evt-4zq0mrq4h2",
      "title": "Z2 걷기+조깅 60분",
      "description": "저강도, 내리막 주의, 필요시 전부 걷기",
      "start_kst": "2025-11-01T09:10:00+09:00",
      "end_kst": "2025-11-01T10:10:00+09:00",
      "date": "2025-11-01",
      "duration_minutes": 60
    },
    {
      "uid": "evt-z3w2wcc8jm",
      "title": "식후 10분 걷기(점심)",
      "description": "소화/혈당 안정",
      "start_kst": "2025-11-01T13:10:00+09:00",
      "end_kst": "2025-11-01T13:20:00+09:00",
      "date": "2025-11-01",
      "duration_minutes": 10
    },
    {
      "uid": "evt-6h2gwhnlge",
      "title": "식후 10분 걷기(저녁)",
      "description": "소화/혈당 안정",
      "start_kst": "2025-11-01T19:10:00+09:00",
      "end_kst": "2025-11-01T19:20:00+09:00",
      "date": "2025-11-01",
      "duration_minutes": 10
    },
    {
      "uid": "evt-ttm129ejwj",
      "title": "무릎 케어 15분",
      "description": "폼롤러 외측/장요근, TKE/클램셸 2세트",
      "start_kst": "2025-11-01T22:10:00+09:00",
      "end_kst": "2025-11-01T22:25:00+09:00",
      "date": "2025-11-01",
      "duration_minutes": 15
    },
    {
      "uid": "evt-4pkfw2xgfy",
      "title": "주말 푸짐한 아침",
      "description": "단백질 30g 목표, 수분 보충",
      "start_kst": "2025-11-02T08:30:00+09:00",
      "end_kst": "2025-11-02T09:00:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 30
    },
    {
      "uid": "evt-qdtpltlkj8",
      "title": "Z2 걷기+조깅 60분",
      "description": "저강도, 내리막 주의, 필요시 전부 걷기",
      "start_kst": "2025-11-02T09:10:00+09:00",
      "end_kst": "2025-11-02T10:10:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 60
    },
    {
      "uid": "evt-i3t8yo0ue2",
      "title": "식후 10분 걷기(점심)",
      "description": "소화/혈당 안정",
      "start_kst": "2025-11-02T13:10:00+09:00",
      "end_kst": "2025-11-02T13:20:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 10
    },
    {
      "uid": "evt-j7fauoi4uc",
      "title": "식후 10분 걷기(저녁)",
      "description": "소화/혈당 안정",
      "start_kst": "2025-11-02T19:10:00+09:00",
      "end_kst": "2025-11-02T19:20:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 10
    },
    {
      "uid": "evt-3kb9vts7u0",
      "title": "주간 리뷰 & 다음주 계획",
      "description": "학습/운동/프로젝트 회고 및 우선순위 재정렬",
      "start_kst": "2025-11-02T20:30:00+09:00",
      "end_kst": "2025-11-02T21:00:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 30
    },
    {
      "uid": "evt-8db3dipz7n",
      "title": "무릎 케어 15분",
      "description": "폼롤러 외측/장요근, TKE/클램셸 2세트",
      "start_kst": "2025-11-02T22:10:00+09:00",
      "end_kst": "2025-11-02T22:25:00+09:00",
      "date": "2025-11-02",
      "duration_minutes": 15
    },
    {
      "uid": "evt-o6z7qkjr2y",
      "title": "모빌리티 & 무릎 프리햅 20분",
      "description": "ITB/둔근 활성화, 햄스트링/비복근 스트레칭",
      "start_kst": "2025-11-03T06:30:00+09:00",
      "end_kst": "2025-11-03T06:50:00+09:00",
      "date": "2025-11-03",
      "duration_minutes": 20
    },
    {
      "uid": "evt-h5dt75gqf5",
      "title": "저강도 유산소 20분 (선택)",
      "description": "경사 걷기 또는 상체 에르고 대체, 내리막 금지",
      "start_kst": "2025-11-03T07:00:00+09:00",
      "end_kst": "2025-11-03T07:20:00+09:00",
      "date": "2025-11-03",
      "duration_minutes": 20
    },
    {
      "uid": "evt-c2a36jfqvt",
      "title": "점심 근력 30분",
      "description": "하체 저충격 + 상체/코어 혼합 서킷 2~3세트",
      "start_kst": "2025-11-03T12:30:00+09:00",
      "end_kst": "2025-11-03T13:00:00+09:00",
      "date": "2025-11-03",
      "duration_minutes": 30
    },
    {
      "uid": "evt-ug7ppv4hir",
      "title": "퇴근 후 공부 1h — Go 미디어 서버",
      "description": "포커스 모드, 알림 끄기",
      "start_kst": "2025-11-03T20:00:00+09:00",
      "end_kst": "2025-11-03T21:00:00+09:00",
      "date": "2025-11-03",
      "duration_minutes": 60
    },
    {
      "uid": "evt-4dq4ad4sao",
      "title": "무릎 케어 15분",
      "description": "폼롤러 외측/장요근, TKE/클램셸 2세트",
      "start_kst": "2025-11-03T22:10:00+09:00",
      "end_kst": "2025-11-03T22:25:00+09:00",
      "date": "2025-11-03",
      "duration_minutes": 15
    }
  ],
  "todos": [
    {
      "name": "무릎 보호대 선택/구매",
      "status": "To Do",
      "due": "2025-10-31",
      "project": "Health",
      "tags": "",
      "notes": "슬개대 vs 무릎 감싸는 보호대 비교, 계단 내리막 고려"
    },
    {
      "name": "러닝폼 셀프 촬영 & 체크리스트",
      "status": "To Do",
      "due": "2025-11-03",
      "project": "Health",
      "tags": "",
      "notes": "외측 통증 포인트 관찰, 케이던스 유지"
    }
  ]
};

const DATA_DIR = path.join(process.cwd(), 'data');
const SCHEDULES_DIR = path.join(DATA_DIR, 'schedules');
const TODOS_DIR = path.join(DATA_DIR, 'todos');

// Ensure directories exist
[DATA_DIR, SCHEDULES_DIR, TODOS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Import schedules
let scheduleCount = 0;
referenceData.events.forEach((event: any) => {
  const schedule = {
    id: `schedule_${event.uid}`,
    title: event.title,
    description: event.description,
    startTime: event.start_kst,
    endTime: event.end_kst,
    location: undefined,
    attendees: undefined,
    isAllDay: false,
    reminder: undefined,
    createdAt: new Date().toISOString(),
  };

  const filePath = path.join(SCHEDULES_DIR, `${schedule.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(schedule, null, 2));
  scheduleCount++;
});

// Import todos
let todoCount = 0;
referenceData.todos.forEach((todo: any) => {
  const todoItem = {
    id: `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: todo.name,
    description: todo.notes || '',
    priority: 'medium' as const,
    status: 'pending' as const,
    dueDate: todo.due,
    tags: todo.tags ? todo.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t) : [todo.project],
    createdAt: new Date().toISOString(),
  };

  const filePath = path.join(TODOS_DIR, `${todoItem.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(todoItem, null, 2));
  todoCount++;
});

console.log(`✅ 참고 데이터 임포트 완료!`);
console.log(`   - 일정: ${scheduleCount}개`);
console.log(`   - 할 일: ${todoCount}개`);
