// 3D 게임 설정
export const GameConfig3D = {
    // 화면 설정
    width: window.innerWidth,
    height: window.innerHeight,

    // 플레이어 설정
    player: {
        speed: 10,
        maxHealth: 100,
        healthRegen: 0,
        startX: 0,
        startY: 0.5,
        startZ: 0,
        radius: 0.5,
        height: 2,
        color: 0x0088ff
    },

    // 도끼 설정
    axe: {
        speed: 20,
        damage: 10,
        maxDistance: 30,
        returnSpeed: 15,
        size: 0.4,
        color: 0xff0000
    },

    // 좀비 기본 설정
    zombies: {
        basic: {
            speed: 3,
            health: 30,
            damage: 10,
            xp: 10,
            radius: 0.4,
            height: 1.8,
            color: 0x00ff00
        },
        fast: {
            speed: 6,
            health: 15,
            damage: 5,
            xp: 15,
            radius: 0.3,
            height: 1.6,
            color: 0xffff00
        },
        tank: {
            speed: 2,
            health: 80,
            damage: 20,
            xp: 25,
            radius: 0.6,
            height: 2.2,
            color: 0xff0000
        },
        explosive: {
            speed: 4,
            health: 20,
            damage: 15,
            xp: 20,
            radius: 0.4,
            height: 1.7,
            color: 0xff8800,
            explosionRadius: 8,
            explosionDamage: 30
        }
    },

    // 보스 설정
    boss: {
        speed: 2.5,
        health: 500,
        damage: 30,
        xp: 200,
        radius: 1.2,
        height: 3.5,
        color: 0x8800ff,
        chargeSpeed: 12,
        chargeCooldown: 5000,
        shockwaveRadius: 15,
        shockwaveDamage: 20,
        shockwaveCooldown: 8000
    },

    // 웨이브 설정
    wave: {
        baseZombieCount: 5,
        zombieIncreasePerWave: 3,
        bossWaveInterval: 5,
        spawnRadius: 25
    },

    // 레벨업 설정
    levelUp: {
        xpPerLevel: 100,
        upgrades: {
            axeSpeed: {
                name: '도끼 속도 증가',
                value: 1.2,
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
                value: 1,
                type: 'add'
            }
        }
    },

    // 아이템 설정
    items: {
        healthPack: {
            healAmount: 40,
            color: 0x00ff00,
            radius: 0.3
        },
        attackSpeedBuff: {
            duration: 12000,
            speedMultiplier: 2,
            color: 0xff0000,
            radius: 0.3
        },
        moveSpeedBuff: {
            duration: 12000,
            speedMultiplier: 1.5,
            color: 0x0000ff,
            radius: 0.3
        },
        invincibilityBuff: {
            duration: 5000,
            color: 0xffff00,
            radius: 0.3
        }
    },

    // 물리 설정
    physics: {
        zombieCollisionForce: 0.2
    },

    // 카메라 설정
    camera: {
        distance: 25,
        height: 20,
        fov: 60
    },

    // 월드 설정
    world: {
        groundSize: 100,
        groundColor: 0x333333,
        gridColor: 0x555555
    }
};
