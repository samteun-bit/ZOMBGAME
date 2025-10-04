import { GameConfig } from '../config/GameConfig.js';

// 좀비 베이스 클래스
export class Zombie {
    constructor(scene, x, y, config) {
        this.scene = scene;
        this.config = config;

        // 스프라이트 생성
        this.sprite = scene.add.circle(x, y, 15 * config.scale, config.color);
        scene.physics.add.existing(this.sprite);
        this.sprite.body.setCollideWorldBounds(true);

        // 능력치
        this.maxHealth = config.health;
        this.health = this.maxHealth;
        this.speed = config.speed;
        this.damage = config.damage;
        this.xp = config.xp;

        // 체력바 생성
        this.healthBarBg = scene.add.rectangle(x, y - 25, 30, 4, 0x333333);
        this.healthBar = scene.add.rectangle(x, y - 25, 30, 4, 0xff0000);

        // 공격 쿨다운
        this.attackCooldown = 0;
    }

    update(player) {
        if (!this.sprite.active) return;

        // 플레이어를 향해 이동
        const angle = Phaser.Math.Angle.Between(
            this.sprite.x,
            this.sprite.y,
            player.sprite.x,
            player.sprite.y
        );

        this.sprite.body.setVelocity(
            Math.cos(angle) * this.speed,
            Math.sin(angle) * this.speed
        );

        // 체력바 위치 업데이트
        this.healthBarBg.setPosition(this.sprite.x, this.sprite.y - 25);
        this.healthBar.setPosition(
            this.sprite.x - 15 + (this.health / this.maxHealth * 15),
            this.sprite.y - 25
        );

        // 공격 쿨다운 감소
        if (this.attackCooldown > 0) {
            this.attackCooldown -= this.scene.game.loop.delta;
        }
    }

    takeDamage(amount) {
        this.health -= amount;

        // 체력바 업데이트
        const healthPercent = Math.max(0, this.health / this.maxHealth);
        this.healthBar.setSize(30 * healthPercent, 4);

        if (this.health <= 0) {
            this.die();
        }
    }

    attack(player) {
        if (this.attackCooldown <= 0) {
            player.takeDamage(this.damage);
            this.attackCooldown = 1000; // 1초 쿨다운
        }
    }

    die() {
        this.scene.events.emit('zombieKilled', this);
        this.destroy();
    }

    destroy() {
        this.sprite.destroy();
        this.healthBarBg.destroy();
        this.healthBar.destroy();
    }

    resolveCollision(otherZombie) {
        // 좀비끼리 겹치지 않도록 밀어내기
        const angle = Phaser.Math.Angle.Between(
            otherZombie.sprite.x,
            otherZombie.sprite.y,
            this.sprite.x,
            this.sprite.y
        );

        const force = GameConfig.physics.zombieCollisionForce;
        this.sprite.x += Math.cos(angle) * force;
        this.sprite.y += Math.sin(angle) * force;
    }
}

// 기본 좀비
export class BasicZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.zombies.basic);
    }
}

// 빠른 좀비
export class FastZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.zombies.fast);
    }
}

// 탱커 좀비
export class TankZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.zombies.tank);
    }
}

// 폭발 좀비
export class ExplosiveZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.zombies.explosive);
        this.exploded = false;
    }

    die() {
        if (!this.exploded) {
            this.explode();
        }
        super.die();
    }

    explode() {
        this.exploded = true;

        // 폭발 이펙트
        const explosion = this.scene.add.circle(
            this.sprite.x,
            this.sprite.y,
            GameConfig.zombies.explosive.explosionRadius,
            0xff8800,
            0.5
        );

        this.scene.tweens.add({
            targets: explosion,
            alpha: 0,
            scale: 1.5,
            duration: 300,
            onComplete: () => {
                explosion.destroy();
            }
        });

        // 폭발 이벤트 발생
        this.scene.events.emit('zombieExploded', {
            x: this.sprite.x,
            y: this.sprite.y,
            radius: GameConfig.zombies.explosive.explosionRadius,
            damage: GameConfig.zombies.explosive.explosionDamage
        });
    }
}
