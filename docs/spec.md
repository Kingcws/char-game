# 프로젝트 명세서 (Spec)

## 1. 디렉터리 및 파일 구조

```text
game-character/
├── index.html               # 메인 메뉴 (4개 실습/도구 연결)
├── style.css                # 메인 메뉴 스타일
├── script.js                # 메인 메뉴 상태 안내 스크립트
├── tools/
│   └── make-assets.html     # 교육용 PNG 제작 도구
├── assets/
│   ├── characters/          # 단일 캐릭터 PNG 저장 폴더
│   ├── sprites/             # 스프라이트 시트 PNG 저장 폴더
│   ├── backgrounds/         # 배경 PNG 저장 폴더
│   └── effects/             # 이펙트 PNG 저장 폴더
├── examples/
│   ├── png/                 # PNG 이미지 이동 예제
│   │   ├── index.html
│   │   ├── style.css
│   │   └── script.js
│   ├── sprite/              # 스프라이트 애니메이션 예제
│   │   ├── index.html
│   │   ├── style.css
│   │   └── script.js
│   └── rpg/                 # 2D RPG 이동 예제
│       ├── index.html
│       ├── style.css
│       └── script.js
└── docs/
    ├── plan.md              # 프로젝트 계획서
    └── spec.md              # 프로젝트 명세서
```

## 2. 메인 메뉴 명세 (`index.html`)
메인 메뉴는 다음 4개의 버튼(링크)으로 구성하며, 관절·3D 애니메이션 메뉴는 포함하지 않습니다.

| 버튼명 | 연결 경로 | 설명 |
| --- | --- | --- |
| PNG 이미지 이동 | `examples/png/index.html` | 단일 PNG 캐릭터 이동 실습 |
| 스프라이트 애니메이션 | `examples/sprite/index.html` | 스프라이트 시트 프레임 애니메이션 실습 |
| 2D RPG 이동 | `examples/rpg/index.html` | 4방향 이동 및 방향 전환 실습 |
| 교육용 PNG 제작 도구 | `tools/make-assets.html` | 실습용 PNG 에셋 생성 및 다운로드 도구 |

- 접근성: `<nav aria-label="실습 목록">`, 키보드 포커스 스타일(`:focus-visible`), 상태 안내 영역(`#status`, `role="status"`)을 제공합니다.
- 인터랙션: 버튼에 마우스를 올리거나 키보드로 포커스하면 `#status` 영역에 해당 실습의 간단한 설명이 표시됩니다.

## 3. 에셋 규격 (`assets/`)
실습용 PNG 파일은 `tools/make-assets.html`에서 생성해 각 폴더에 저장합니다. (빈 PNG 파일은 사전 생성하지 않음)

- `assets/characters/`: 단일 캐릭터 PNG (권장 크기: `64x64` 또는 `128x128`, 투명 배경)
- `assets/sprites/`: 등간격 격자 스프라이트 시트 PNG
  - 예: 가로 4프레임 × 세로 4방향(아래, 왼쪽, 오른쪽, 위)
- `assets/backgrounds/`: 캔버스 배경용 타일 또는 장면 PNG
- `assets/effects/`: 이동 먼지, 반짝임 등 이펙트 PNG

## 4. 예제별 기능 요구사항 (예정)

### 4.1 PNG 이미지 이동 (`examples/png/`)
- 단일 PNG 이미지를 로드하여 Canvas에 렌더링
- 방향키 / WASD 입력으로 상하좌우 이동 및 이동 방향에 따른 좌우 반전
- 캔버스 경계 밖으로 나가지 않도록 좌표 클램핑

### 4.2 스프라이트 애니메이션 (`examples/sprite/`)
- 스프라이트 시트에서 프레임 크기(`frameWidth`, `frameHeight`) 기준으로 순차 추출
- 경과 시간(`deltaTime`) 기반 프레임 전환 및 재생/일시정지·속도 조절

### 4.3 2D RPG 이동 (`examples/rpg/`)
- 4방향(상·하·좌·우) 입력에 맞춰 스프라이트 시트의 방향별 행(row) 전환
- 이동 중일 때 걷기 애니메이션 재생, 정지 시 기본 자세 프레임 유지
- 배경 이미지 및 기본 이동 영역 처리

### 4.4 교육용 PNG 제작 도구 (`tools/make-assets.html`)
- Canvas로 캐릭터, 스프라이트 시트, 배경, 이펙트 이미지를 그려 미리보기 제공
- `toDataURL("image/png")`를 이용해 로컬 PNG 파일로 다운로드 지원

## 5. 기술 스택 및 실행 환경
- **기술**: HTML5, CSS3, Vanilla JavaScript (ES6+), Canvas 2D API
- **실행 환경**: 최신 웹 브라우저 (로컬 정적 서버 또는 파일 열기)
