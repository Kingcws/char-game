# Game Character 프로젝트 사양서 (Spec)

## 1. 디렉토리 구조
```text
game-character/
├── index.html          # 메인 메뉴 허브
├── style.css           # 메인 메뉴 스타일
├── script.js           # 메인 메뉴 인터랙션 및 단축키(1~5)
├── tools/
│   └── make-assets.html # 교육용 PNG 제작 도구
├── assets/
│   ├── characters/     # 단일 캐릭터 PNG
│   ├── sprites/        # 스프라이트 시트 PNG
│   ├── backgrounds/    # 배경 이미지 PNG
│   └── effects/        # 이펙트 이미지 PNG
├── examples/
│   ├── png/            # PNG 이미지 이동 예제 (index.html, style.css, script.js)
│   ├── sprite/         # 스프라이트 애니메이션 예제 (index.html, style.css, script.js)
│   ├── rpg/            # 2D RPG 이동 예제 (index.html, style.css, script.js)
│   └── skeletal/       # 관절 애니메이션 예제 (index.html, style.css, script.js)
└── docs/
    ├── plan.md         # 프로젝트 계획
    └── spec.md         # 프로젝트 사양서
```

## 2. 메인 메뉴 연결 사양 (`index.html`)
루트 메인 메뉴는 아래 5개 버튼(링크)을 제공하며, 클릭 또는 숫자 키 `1`~`5`로 이동할 수 있습니다.

| 번호 | 메뉴명 | 연결 경로 | 비고 |
| :---: | :--- | :--- | :--- |
| 1 | PNG 이미지 이동 | `examples/png/index.html` | 단일 PNG 이동 실습 |
| 2 | 스프라이트 애니메이션 | `examples/sprite/index.html` | 프레임 시트 애니메이션 |
| 3 | 2D RPG 이동 | `examples/rpg/index.html` | 방향별 이동 및 RPG 제어 |
| 4 | 관절 애니메이션 | `examples/skeletal/index.html` | 계층형 관절 애니메이션 |
| 5 | 교육용 PNG 제작 도구 | `tools/make-assets.html` | 실습용 PNG 에셋 생성 |

> 참고: 3D 실습 메뉴 및 폴더는 83-1장에서 추가합니다.

## 3. 에셋 및 예제 규칙
- 모든 예제는 독립된 `index.html`, `style.css`, `script.js` 3개 파일로 구성합니다.
- `assets/` 하위 폴더에는 실제 생성된 PNG 리소스만 저장하며, 더미/빈 PNG 파일은 생성하지 않습니다.
- `web-arcade` 등 기존 워크스페이스 외부 및 타 예제는 본 프로젝트 범위에서 수정하지 않습니다.
