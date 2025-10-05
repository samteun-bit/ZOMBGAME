// 게임 전체 설정
export const GameConfig = {
    // 화면 크기
    width: 1280,
    height: 720,

    // 플레이어 설정
    player: {
        speed: 200,
        maxHealth: 100,
        healthRegen: 0, // 초당 회복량
        startX: 640,
        startY: 360,
        scale: 1
    },

    // 도끼 설정
    axe: {
        speed: 600,
        damage: 10,
        maxDistance: 400,
        scale: 0.8,
        returnSpeed: 400
    },

    // 좀비 기본 설정
    zombies: {
        basic: {
            speed: 80,
            health: 30,
            damage: 10,
            xp: 10,
            scale: 1,
            color: 0x00ff00
        },
        fast: {
            speed: 150,
            health: 15,
            damage: 5,
            xp: 15,
            scale: 0.8,
            color: 0xffff00
        },
        tank: {
            speed: 50,
            health: 80,
            damage: 20,
            xp: 25,
            scale: 1.3,
            color: 0xff0000
        },
        explosive: {
            speed: 100,
            health: 20,
            damage: 15,
            xp: 20,
            scale: 1,
            color: 0xff8800,
            explosionRadius: 100,
            explosionDamage: 30
        }
    },

    // 보스 설정
    boss: {
        speed: 60,
        health: 500,
        damage: 30,
        xp: 200,
        scale: 2,
        color: 0x8800ff,
        chargeSpeed: 300,
        chargeCooldown: 5000, // ms
        shockwaveRadius: 200,
        shockwaveDamage: 20,
        shockwaveCooldown: 8000 // ms
    },

    // 웨이브 설정
    wave: {
        baseZombieCount: 5,
        zombieIncreasePerWave: 3,
        bossWaveInterval: 5, // 매 5웨이브마다 보스
        spawnRadius: 500 // 플레이어로부터 스폰 거리
    },

    // 레벨업 설정
    levelUp: {
        baseXP: 100, // 레벨 1->2에 필요한 기본 경험치
        xpScaling: 1.5, // 레벨당 경험치 증가 배율
        upgrades: {
            axeSpeed: {
                name: '도끼 속도 증가',
                value: 1.2, // 배율
                type: 'multiply'
            },
            axeDamage: {
                name: '도끼 데미지 증가',
                value: 5,
                type: 'add'
            },
            playerSpeed: {
                name: '이동 속도 증가',
                value: 1.15,
                type: 'multiply'
            },
            maxHealth: {
                name: '최대 체력 증가',
                value: 20,
                type: 'add'
            },
            healthRegen: {
                name: '체력 회복 속도 증가',
                value: 1, // 초당 회복량
                type: 'add'
            }
        }
    },

    // 아이템 설정
    items: {
        healthPack: {
            healAmount: 40, // 체력 40% 회복
            color: 0x00ff00,
            scale: 0.5
        },
        attackSpeedBuff: {
            duration: 12000, // ms
            speedMultiplier: 2,
            color: 0xff0000,
            scale: 0.5
        },
        moveSpeedBuff: {
            duration: 12000, // ms
            speedMultiplier: 1.5,
            color: 0x0000ff,
            scale: 0.5
        },
        invincibilityBuff: {
            duration: 5000, // ms
            color: 0xffff00,
            scale: 0.5
        }
    },

    // 물리 설정
    physics: {
        zombieCollisionForce: 5 // 좀비끼리 밀어내는 힘
    }
};
