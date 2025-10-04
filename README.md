# ZombWave - 좀비 웨이브 생존 게임

**2D (Phaser 3)** 와 **3D (Three.js)** 버전으로 제공되는 웹 기반 좀비 생존 게임입니다.

## 게임 설명

플레이어는 끝없이 밀려오는 좀비 웨이브로부터 생존해야 합니다. 도끼를 던져 좀비를 처치하고, 경험치를 얻어 레벨업하며, 점점 더 강해지는 적들을 상대하세요.

### 주요 기능

- **WASD 이동**: 자유로운 플레이어 이동
- **마우스 클릭 공격**: 마우스 방향으로 도끼 투척
- **레벨업 시스템**: 경험치를 모아 5가지 강화 옵션 중 선택
- **다양한 좀비**: 기본, 빠른, 탱커, 폭발 좀비
- **보스 웨이브**: 매 5웨이브마다 강력한 보스 등장
- **아이템 드랍**: 체력 회복, 공격 속도 버프, 이동 속도 버프, 무적 버프

## 설치 및 실행

### 사전 요구사항

- Node.js (v16 이상)
- npm 또는 yarn

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

그 다음:
- **2D 버전**: `http://localhost:5173` 접속
- **3D 버전**: `http://localhost:5173/index3d.html` 접속

### 빌드

```bash
npm run build
```

## 게임 규칙

### 플레이어 조작

- `W` `A` `S` `D`: 이동
- `좌클릭`: 도끼 투척

### 레벨업 강화

1. 도끼 속도 증가
2. 도끼 데미지 증가
3. 플레이어 이동 속도 증가
4. 플레이어 최대 체력 증가
5. 플레이어 체력 회복 속도 증가

### 좀비 종류

- **기본 좀비** (녹색): 느리고 약함
- **빠른 좀비** (노란색): 빠르지만 체력 낮음
- **탱커 좀비** (빨간색): 느리지만 체력 높음
- **폭발 좀비** (주황색): 죽을 때 폭발
- **보스 좀비** (보라색): 매 5웨이브마다 등장, 돌진과 충격파 공격

## 프로젝트 구조

```
ZombWave/
├── src/
│   ├── config/
│   │   ├── GameConfig.js        # 2D 게임 설정
│   │   └── GameConfig3D.js      # 3D 게임 설정
│   ├── entities/                # 2D 엔티티
│   │   ├── Player.js
│   │   ├── Axe.js
│   │   ├── Zombie.js
│   │   └── BossZombie.js
│   ├── entities3d/              # 3D 엔티티
│   │   ├── Player3D.js
│   │   ├── Axe3D.js
│   │   ├── Zombie3D.js
│   │   └── BossZombie3D.js
│   ├── systems/                 # 2D 시스템
│   │   ├── WaveManager.js
│   │   └── ItemSystem.js
│   ├── systems3d/               # 3D 시스템
│   │   ├── WaveManager3D.js
│   │   └── ItemSystem3D.js
│   ├── core/
│   │   └── SceneManager.js      # Three.js 씬 관리
│   ├── ui/
│   │   └── UIManager.js         # 2D UI 관리
│   ├── scenes/
│   │   └── GameScene.js         # 2D 메인 씬
│   ├── Game3D.js                # 3D 메인 게임
│   ├── main.js                  # 2D 진입점
│   └── main3d.js                # 3D 진입점
├── index.html                   # 2D 버전
├── index3d.html                 # 3D 버전
├── package.json
└── README.md
```

## 기술 스택

### 2D 버전
- **Phaser 3**: 2D 게임 엔진
- **Vite**: 빌드 도구
- **JavaScript (ES6+)**: 프로그래밍 언어

### 3D 버전
- **Three.js**: 3D 그래픽 라이브러리
- **Vite**: 빌드 도구
- **JavaScript (ES6+)**: 프로그래밍 언어

## 버전별 특징

### 2D 버전 (Phaser 3)
- 탑다운 2D 뷰
- 클래식한 아케이드 스타일
- 가벼운 리소스 사용

### 3D 버전 (Three.js)
- 3D 입체 그래픽
- 동적 카메라 (탑다운 뷰)
- 실시간 그림자 및 조명
- 3D 모델 애니메이션

## 향후 개선 사항

- Tiled를 사용한 맵 시스템 (2D)
- 더 다양한 적 타입
- 무기 시스템 확장
- 사운드 및 음악
- 3D 모델 및 텍스처 추가 (3D)
- 리더보드 시스템
- VR 지원 (3D)

## 라이센스

MIT
