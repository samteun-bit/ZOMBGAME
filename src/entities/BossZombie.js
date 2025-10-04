import { Zombie } from './Zombie.js';
import { GameConfig } from '../config/GameConfig.js';

export class BossZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.boss);

        // 보스 고유 속성
        this.chargeTimer = 0;
        this.shockwaveTimer = 0;
        this.isCharging = false;
        this.chargeTarget = { x: 0, y: 0 };

        // 보스 표시 (왕관 추가)
        this.crown = scene.add.text(x, y - 50, '👑', {
            fontSize: '24px'
        }).setOrigin(0.5);

        // 이름 표시
        this.nameText = scene.add.text(x, y - 70, 'BOSS', {
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ff00ff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
    }

    update(player) {
        if (!this.sprite.active) return;

        // 타이머 업데이트
        const deltaTime = this.scene.game.loop.delta;
        this.chargeTimer += deltaTime;
        this.shockwaveTimer += deltaTime;

        if (this.isCharging) {
            // 돌진 중
            this.updateCharge();
        } else {
            // 일반 이동 (부모 클래스 메서드)
            super.update(player);

            // 돌진 패턴
            if (this.chargeTimer >= GameConfig.boss.chargeCooldown) {
                this.startCharge(player);
            }

            // 충격파 패턴
            if (this.shockwaveTimer >= GameConfig.boss.shockwaveCooldown) {
                this.createShockwave(player);
            }
        }

        // 왕관과 이름 위치 업데이트
        this.crown.setPosition(this.sprite.x, this.sprite.y - 50);
        this.nameText.setPosition(this.sprite.x, this.sprite.y - 70);
    }

    startCharge(player) {
        this.isCharging = true;
        this.chargeTimer = 0;
        this.chargeTarget = { x: player.sprite.x, y: player.sprite.y };

        // 돌진 방향 계산
        const angle = Phaser.Math.Angle.Between(
            this.sprite.x,
            this.sprite.y,
            this.chargeTarget.x,
            this.chargeTarget.y
        );

        // 돌진 속도 설정
        this.sprite.body.setVelocity(
            Math.cos(angle) * GameConfig.boss.chargeSpeed,
            Math.sin(angle) * GameConfig.boss.chargeSpeed
        );

        // 색상 변경 (돌진 중 표시)
        this.sprite.setFillStyle(0xff00ff);

        // 1.5초 후 돌진 종료
        this.scene.time.delayedCall(1500, () => {
            this.endCharge();
        });
    }

    updateCharge() {
        // 돌진 중에는 방향 변경 없음
    }

    endCharge() {
        this.isCharging = false;
        this.sprite.setFillStyle(GameConfig.boss.color);
    }

    createShockwave(player) {
        this.shockwaveTimer = 0;

        // 충격파 시각 효과
        const shockwave = this.scene.add.circle(
            this.sprite.x,
            this.sprite.y,
            10,
            0xff00ff,
            0.3
        );

        this.scene.tweens.add({
            targets: shockwave,
            radius: GameConfig.boss.shockwaveRadius,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                shockwave.destroy();
            }
        });

        // 플레이어가 범위 안에 있으면 데미지
        const distance = Phaser.Math.Distance.Between(
            this.sprite.x,
            this.sprite.y,
            player.sprite.x,
            player.sprite.y
        );

        if (distance <= GameConfig.boss.shockwaveRadius) {
            player.takeDamage(GameConfig.boss.shockwaveDamage);
        }

        // 다른 좀비들도 밀어내기 (옵션)
        this.scene.events.emit('bossShockwave', {
            x: this.sprite.x,
            y: this.sprite.y,
            radius: GameConfig.boss.shockwaveRadius
        });
    }

    destroy() {
        super.destroy();
        if (this.crown) this.crown.destroy();
        if (this.nameText) this.nameText.destroy();
    }
}
