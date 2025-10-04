import { GameConfig3D } from '../config/GameConfig3D.js';
import { BasicZombie3D, FastZombie3D, TankZombie3D, ExplosiveZombie3D } from '../entities3d/Zombie3D.js';
import { BossZombie3D } from '../entities3d/BossZombie3D.js';

export class WaveManager3D {
    constructor(scene) {
        this.scene = scene;
        this.currentWave = 0;
        this.zombies = [];
        this.isActive = false;
    }

    startNextWave(player) {
        this.currentWave++;
        this.isActive = true;

        const isBossWave = this.currentWave % GameConfig3D.wave.bossWaveInterval === 0;

        if (isBossWave) {
            this.spawnBossWave(player);
        } else {
            this.spawnNormalWave(player);
        }

        window.dispatchEvent(new CustomEvent('waveStarted', { detail: this.currentWave }));
    }

    spawnNormalWave(player) {
        const zombieCount = GameConfig3D.wave.baseZombieCount +
                           (this.currentWave - 1) * GameConfig3D.wave.zombieIncreasePerWave;

        for (let i = 0; i < zombieCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = GameConfig3D.wave.spawnRadius + Math.random() * 10;
            const x = player.position.x + Math.cos(angle) * distance;
            const z = player.position.z + Math.sin(angle) * distance;

            let zombie;
            const roll = Math.random();

            if (this.currentWave < 3) {
                zombie = new BasicZombie3D(this.scene, x, z);
            } else if (this.currentWave < 6) {
                if (roll < 0.7) {
                    zombie = new BasicZombie3D(this.scene, x, z);
                } else {
                    zombie = new FastZombie3D(this.scene, x, z);
                }
            } else if (this.currentWave < 10) {
                if (roll < 0.5) {
                    zombie = new BasicZombie3D(this.scene, x, z);
                } else if (roll < 0.8) {
                    zombie = new FastZombie3D(this.scene, x, z);
                } else {
                    zombie = new TankZombie3D(this.scene, x, z);
                }
            } else {
                if (roll < 0.4) {
                    zombie = new BasicZombie3D(this.scene, x, z);
                } else if (roll < 0.65) {
                    zombie = new FastZombie3D(this.scene, x, z);
                } else if (roll < 0.85) {
                    zombie = new TankZombie3D(this.scene, x, z);
                } else {
                    zombie = new ExplosiveZombie3D(this.scene, x, z);
                }
            }

            this.zombies.push(zombie);
        }
    }

    spawnBossWave(player) {
        const angle = Math.random() * Math.PI * 2;
        const distance = GameConfig3D.wave.spawnRadius;
        const x = player.position.x + Math.cos(angle) * distance;
        const z = player.position.z + Math.sin(angle) * distance;

        const boss = new BossZombie3D(this.scene, x, z);
        this.zombies.push(boss);

        const minionCount = 3 + Math.floor(this.currentWave / 5);
        for (let i = 0; i < minionCount; i++) {
            const minionAngle = Math.random() * Math.PI * 2;
            const minionDistance = GameConfig3D.wave.spawnRadius + Math.random() * 10;
            const minionX = player.position.x + Math.cos(minionAngle) * minionDistance;
            const minionZ = player.position.z + Math.sin(minionAngle) * minionDistance;

            const minion = new BasicZombie3D(this.scene, minionX, minionZ);
            this.zombies.push(minion);
        }
    }

    update(player, deltaTime) {
        this.zombies.forEach(zombie => {
            zombie.update(player, deltaTime);
        });

        // 좀비끼리 충돌 처리
        for (let i = 0; i < this.zombies.length; i++) {
            for (let j = i + 1; j < this.zombies.length; j++) {
                const distance = this.zombies[i].position.distanceTo(this.zombies[j].position);
                if (distance < (this.zombies[i].config.radius + this.zombies[j].config.radius) * 2) {
                    this.zombies[i].resolveCollision(this.zombies[j]);
                }
            }
        }

        // 웨이브 완료 확인
        if (this.isActive && this.zombies.length === 0) {
            this.isActive = false;
            window.dispatchEvent(new CustomEvent('waveCompleted', { detail: this.currentWave }));

            setTimeout(() => {
                this.startNextWave(player);
            }, 3000);
        }
    }

    removeZombie(zombie) {
        const index = this.zombies.indexOf(zombie);
        if (index > -1) {
            this.zombies.splice(index, 1);
        }
    }

    checkAxeCollision(axe, player) {
        this.zombies.forEach(zombie => {
            if (axe.checkZombieCollision(zombie)) {
                const damage = player.getAxeDamage();
                zombie.takeDamage(damage);
            }
        });
    }

    checkPlayerCollision(player) {
        this.zombies.forEach(zombie => {
            const distance = zombie.position.distanceTo(player.position);
            if (distance < (zombie.config.radius + GameConfig3D.player.radius + 0.5)) {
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
