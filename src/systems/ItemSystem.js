import { GameConfig } from '../config/GameConfig.js';

// 아이템 베이스 클래스
class Item {
    constructor(scene, x, y, config) {
        this.scene = scene;
        this.config = config;

        // 아이템 스프라이트
        this.sprite = scene.add.circle(x, y, 15, config.color);
        scene.physics.add.existing(this.sprite);

        // 반짝이는 효과
        scene.tweens.add({
            targets: this.sprite,
            scale: { from: 1, to: 1.3 },
            alpha: { from: 0.8, to: 1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        // 5초 후 자동 소멸
        scene.time.delayedCall(5000, () => {
            this.destroy();
        });
    }

    onPickup(player) {
        // 하위 클래스에서 구현
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
        }
    }
}

// 체력 회복 아이템
export class HealthPackItem extends Item {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.items.healthPack);
    }

    onPickup(player) {
        const healAmount = (GameConfig.items.healthPack.healAmount / 100) * player.maxHealth;
        player.heal(healAmount);
        this.destroy();
    }
}

// 공격 속도 버프 아이템
export class AttackSpeedBuffItem extends Item {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.items.attackSpeedBuff);
    }

    onPickup(player) {
        player.applyBuff('attackSpeed', GameConfig.items.attackSpeedBuff.duration);
        this.scene.events.emit('buffApplied', 'attackSpeed', GameConfig.items.attackSpeedBuff.duration);
        this.destroy();
    }
}

// 이동 속도 버프 아이템
export class MoveSpeedBuffItem extends Item {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.items.moveSpeedBuff);
    }

    onPickup(player) {
        player.applyBuff('moveSpeed', GameConfig.items.moveSpeedBuff.duration);
        this.scene.events.emit('buffApplied', 'moveSpeed', GameConfig.items.moveSpeedBuff.duration);
        this.destroy();
    }
}

// 무적 버프 아이템
export class InvincibilityBuffItem extends Item {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.items.invincibilityBuff);
    }

    onPickup(player) {
        player.applyBuff('invincible', GameConfig.items.invincibilityBuff.duration);
        this.scene.events.emit('buffApplied', 'invincibility', GameConfig.items.invincibilityBuff.duration);
        this.destroy();
    }
}

// 아이템 매니저
export class ItemManager {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
    }

    spawnRandomItem(x, y) {
        const roll = Math.random();
        let item;

        if (roll < 0.4) {
            // 40% 확률로 체력 회복
            item = new HealthPackItem(this.scene, x, y);
        } else if (roll < 0.65) {
            // 25% 확률로 공격 속도 버프
            item = new AttackSpeedBuffItem(this.scene, x, y);
        } else if (roll < 0.85) {
            // 20% 확률로 이동 속도 버프
            item = new MoveSpeedBuffItem(this.scene, x, y);
        } else {
            // 15% 확률로 무적 버프
            item = new InvincibilityBuffItem(this.scene, x, y);
        }

        this.items.push(item);
        return item;
    }

    checkPlayerCollision(player) {
        this.items = this.items.filter(item => {
            if (!item.sprite || !item.sprite.active) return false;

            const distance = Phaser.Math.Distance.Between(
                player.sprite.x,
                player.sprite.y,
                item.sprite.x,
                item.sprite.y
            );

            if (distance < 30) {
                item.onPickup(player);
                return false;
            }

            return true;
        });
    }

    clear() {
        this.items.forEach(item => item.destroy());
        this.items = [];
    }
}
