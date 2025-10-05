import { GameConfig } from '../config/GameConfig.js';

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;

        // 스프라이트 생성 (임시로 원형)
        this.sprite = scene.add.circle(x, y, 20, 0x0088ff);
        scene.physics.add.existing(this.sprite);

        // 능력치 초기화
        this.maxHealth = GameConfig.player.maxHealth;
        this.health = this.maxHealth;
        this.speed = GameConfig.player.speed;
        this.healthRegen = GameConfig.player.healthRegen;

        // 레벨 & 경험치
        this.level = 1;
        this.xp = 0;
        this.xpToLevelUp = this.calculateXPForNextLevel();

        // 강화 레벨
        this.upgrades = {
            axeSpeed: 0,
            axeDamage: 0,
            playerSpeed: 0,
            maxHealth: 0,
            healthRegen: 0
        };

        // 버프 상태
        this.buffs = {
            attackSpeed: false,
            moveSpeed: false,
            invincible: false
        };

        // 키보드 입력
        this.cursors = scene.input.keyboard.addKeys({
            w: Phaser.Input.Keyboard.KeyCodes.W,
            a: Phaser.Input.Keyboard.KeyCodes.A,
            s: Phaser.Input.Keyboard.KeyCodes.S,
            d: Phaser.Input.Keyboard.KeyCodes.D
        });

        // 체력 회복 타이머
        scene.time.addEvent({
            delay: 1000,
            callback: this.regenerateHealth,
            callbackScope: this,
            loop: true
        });
    }

    update() {
        // 이동 처리
        let velocityX = 0;
        let velocityY = 0;

        if (this.cursors.w.isDown) velocityY -= 1;
        if (this.cursors.s.isDown) velocityY += 1;
        if (this.cursors.a.isDown) velocityX -= 1;
        if (this.cursors.d.isDown) velocityX += 1;

        // 대각선 이동 보정
        if (velocityX !== 0 && velocityY !== 0) {
            velocityX *= 0.707;
            velocityY *= 0.707;
        }

        // 이동 속도 버프 적용
        let currentSpeed = this.speed;
        if (this.buffs.moveSpeed) {
            currentSpeed *= GameConfig.items.moveSpeedBuff.speedMultiplier;
        }

        this.sprite.body.setVelocity(velocityX * currentSpeed, velocityY * currentSpeed);
    }

    takeDamage(amount) {
        if (this.buffs.invincible) return;

        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
    }

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    regenerateHealth() {
        if (this.healthRegen > 0 && this.health < this.maxHealth) {
            this.health = Math.min(this.health + this.healthRegen, this.maxHealth);
        }
    }

    gainXP(amount) {
        this.xp += amount;
        if (this.xp >= this.xpToLevelUp) {
            this.levelUp();
        }
    }

    calculateXPForNextLevel() {
        // 레벨이 오를수록 필요 경험치가 기하급수적으로 증가
        // 공식: baseXP * (scaling ^ (level - 1))
        return Math.floor(GameConfig.levelUp.baseXP * Math.pow(GameConfig.levelUp.xpScaling, this.level - 1));
    }

    levelUp() {
        this.xp -= this.xpToLevelUp;
        this.level++;

        // 다음 레벨에 필요한 경험치 재계산
        this.xpToLevelUp = this.calculateXPForNextLevel();

        // 게임 일시정지하고 레벨업 메뉴 표시
        this.scene.physics.pause();
        this.scene.events.emit('showLevelUpMenu');
    }

    applyUpgrade(upgradeKey) {
        this.upgrades[upgradeKey]++;

        const upgrade = GameConfig.levelUp.upgrades[upgradeKey];

        switch(upgradeKey) {
            case 'axeSpeed':
                // 도끼 속도는 게임 씬에서 처리
                break;
            case 'axeDamage':
                // 도끼 데미지는 게임 씬에서 처리
                break;
            case 'playerSpeed':
                if (upgrade.type === 'multiply') {
                    this.speed *= upgrade.value;
                } else {
                    this.speed += upgrade.value;
                }
                break;
            case 'maxHealth':
                if (upgrade.type === 'multiply') {
                    this.maxHealth *= upgrade.value;
                } else {
                    this.maxHealth += upgrade.value;
                }
                // 최대 체력 증가시 현재 체력도 증가
                this.health += upgrade.value;
                break;
            case 'healthRegen':
                if (upgrade.type === 'multiply') {
                    this.healthRegen *= upgrade.value;
                } else {
                    this.healthRegen += upgrade.value;
                }
                break;
        }

        // 게임 재개
        this.scene.physics.resume();
    }

    applyBuff(buffType, duration) {
        this.buffs[buffType] = true;

        this.scene.time.delayedCall(duration, () => {
            this.buffs[buffType] = false;
        });
    }

    die() {
        this.scene.events.emit('playerDied');
    }

    getAxeSpeed() {
        let speed = GameConfig.axe.speed;
        for (let i = 0; i < this.upgrades.axeSpeed; i++) {
            speed *= GameConfig.levelUp.upgrades.axeSpeed.value;
        }
        if (this.buffs.attackSpeed) {
            speed *= GameConfig.items.attackSpeedBuff.speedMultiplier;
        }
        return speed;
    }

    getAxeDamage() {
        let damage = GameConfig.axe.damage;
        for (let i = 0; i < this.upgrades.axeDamage; i++) {
            damage += GameConfig.levelUp.upgrades.axeDamage.value;
        }
        return damage;
    }

    getReturnSpeed() {
        let speed = GameConfig.axe.returnSpeed;
        for (let i = 0; i < this.upgrades.axeSpeed; i++) {
            speed *= GameConfig.levelUp.upgrades.axeSpeed.value;
        }
        if (this.buffs.attackSpeed) {
            speed *= GameConfig.items.attackSpeedBuff.speedMultiplier;
        }
        return speed;
    }
}
