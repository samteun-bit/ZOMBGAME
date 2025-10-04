import { GameConfig } from '../config/GameConfig.js';
import { BasicZombie, FastZombie, TankZombie, ExplosiveZombie } from '../entities/Zombie.js';
import { BossZombie } from '../entities/BossZombie.js';

export class WaveManager {
    constructor(scene) {
        this.scene = scene;
        this.currentWave = 0;
        this.zombies = [];
        this.isActive = false;
    }

    startNextWave() {
        this.currentWave++;
        this.isActive = true;

        const isBossWave = this.currentWave % GameConfig.wave.bossWaveInterval === 0;

        if (isBossWave) {
            this.spawnBossWave();
        } else {
            this.spawnNormalWave();
        }

        this.scene.events.emit('waveStarted', this.currentWave);
    }

    spawnNormalWave() {
        const zombieCount = GameConfig.wave.baseZombieCount +
                           (this.currentWave - 1) * GameConfig.wave.zombieIncreasePerWave;

        for (let i = 0; i < zombieCount; i++) {
            // 랜덤 위치 계산 (플레이어 주변)
            const angle = Math.random() * Math.PI * 2;
            const distance = GameConfig.wave.spawnRadius + Math.random() * 200;
            const x = this.scene.player.sprite.x + Math.cos(angle) * distance;
            const y = this.scene.player.sprite.y + Math.sin(angle) * distance;

            // 웨이브가 진행될수록 다양한 좀비 등장
            let zombie;
            const roll = Math.random();

            if (this.currentWave < 3) {
                // 초반에는 기본 좀비만
                zombie = new BasicZombie(this.scene, x, y);
            } else if (this.currentWave < 6) {
                // 3-5 웨이브: 기본 + 빠른
                if (roll < 0.7) {
                    zombie = new BasicZombie(this.scene, x, y);
                } else {
                    zombie = new FastZombie(this.scene, x, y);
                }
            } else if (this.currentWave < 10) {
                // 6-9 웨이브: 기본 + 빠른 + 탱커
                if (roll < 0.5) {
                    zombie = new BasicZombie(this.scene, x, y);
                } else if (roll < 0.8) {
                    zombie = new FastZombie(this.scene, x, y);
                } else {
                    zombie = new TankZombie(this.scene, x, y);
                }
            } else {
                // 10+ 웨이브: 모든 종류
                if (roll < 0.4) {
                    zombie = new BasicZombie(this.scene, x, y);
                } else if (roll < 0.65) {
                    zombie = new FastZombie(this.scene, x, y);
                } else if (roll < 0.85) {
                    zombie = new TankZombie(this.scene, x, y);
                } else {
                    zombie = new ExplosiveZombie(this.scene, x, y);
                }
            }

            this.zombies.push(zombie);
        }
    }

    spawnBossWave() {
        // 보스 + 일반 좀비들
        const angle = Math.random() * Math.PI * 2;
        const distance = GameConfig.wave.spawnRadius;
        const x = this.scene.player.sprite.x + Math.cos(angle) * distance;
        const y = this.scene.player.sprite.y + Math.sin(angle) * distance;

        const boss = new BossZombie(this.scene, x, y);
        this.zombies.push(boss);

        // 보스와 함께 일반 좀비도 소수 스폰
        const minionCount = 3 + Math.floor(this.currentWave / 5);
        for (let i = 0; i < minionCount; i++) {
            const minionAngle = Math.random() * Math.PI * 2;
            const minionDistance = GameConfig.wave.spawnRadius + Math.random() * 200;
            const minionX = this.scene.player.sprite.x + Math.cos(minionAngle) * minionDistance;
            const minionY = this.scene.player.sprite.y + Math.sin(minionAngle) * minionDistance;

            const minion = new BasicZombie(this.scene, minionX, minionY);
            this.zombies.push(minion);
        }
    }

    update(player) {
        // 좀비 업데이트
        this.zombies.forEach(zombie => {
            zombie.update(player);
        });

        // 좀비끼리 충돌 처리
        for (let i = 0; i < this.zombies.length; i++) {
            for (let j = i + 1; j < this.zombies.length; j++) {
                const distance = Phaser.Math.Distance.Between(
                    this.zombies[i].sprite.x,
                    this.zombies[i].sprite.y,
                    this.zombies[j].sprite.x,
                    this.zombies[j].sprite.y
                );

                if (distance < 30) {
                    this.zombies[i].resolveCollision(this.zombies[j]);
                }
            }
        }

        // 웨이브 완료 확인
        if (this.isActive && this.zombies.length === 0) {
            this.isActive = false;
            this.scene.events.emit('waveCompleted', this.currentWave);

            // 3초 후 다음 웨이브 시작
            this.scene.time.delayedCall(3000, () => {
                this.startNextWave();
            });
        }
    }

    removeZombie(zombie) {
        const index = this.zombies.indexOf(zombie);
        if (index > -1) {
            this.zombies.splice(index, 1);
        }
    }

    checkAxeCollision(axe, player) {
        if (axe.state !== 'thrown' && axe.state !== 'returning') return;

        this.zombies.forEach(zombie => {
            const distance = Phaser.Math.Distance.Between(
                axe.sprite.x,
                axe.sprite.y,
                zombie.sprite.x,
                zombie.sprite.y
            );

            if (distance < 25) {
                axe.hitZombie(zombie);
            }
        });
    }

    checkPlayerCollision(player) {
        this.zombies.forEach(zombie => {
            const distance = Phaser.Math.Distance.Between(
                player.sprite.x,
                player.sprite.y,
                zombie.sprite.x,
                zombie.sprite.y
            );

            if (distance < 30) {
                zombie.attack(player);
            }
        });
    }

    clear() {
        this.zombies.forEach(zombie => zombie.destroy());
        this.zombies = [];
        this.isActive = false;
    }
}
