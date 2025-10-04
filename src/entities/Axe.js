import { GameConfig } from '../config/GameConfig.js';

export class Axe {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;

        // 도끼 스프라이트 (임시로 삼각형)
        this.sprite = scene.add.triangle(
            player.sprite.x,
            player.sprite.y,
            0, 20,   // 꼭지점 1
            -10, -10, // 꼭지점 2
            10, -10,  // 꼭지점 3
            0xff0000
        );
        scene.physics.add.existing(this.sprite);

        this.state = 'ready'; // ready, thrown, returning
        this.startX = 0;
        this.startY = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.damage = GameConfig.axe.damage;

        // 마우스 클릭 이벤트
        scene.input.on('pointerdown', this.throw, this);
    }

    throw(pointer) {
        if (this.state !== 'ready') return;

        // 도끼 던지기
        this.state = 'thrown';
        this.startX = this.player.sprite.x;
        this.startY = this.player.sprite.y;

        // 마우스 방향 계산
        const angle = Phaser.Math.Angle.Between(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY
        );

        // 최대 거리 계산
        const speed = this.player.getAxeSpeed();
        const distance = GameConfig.axe.maxDistance;

        this.targetX = this.player.sprite.x + Math.cos(angle) * distance;
        this.targetY = this.player.sprite.y + Math.sin(angle) * distance;

        // 속도 설정
        this.sprite.body.setVelocity(
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
        );

        // 도끼 회전
        this.sprite.setRotation(angle);
    }

    update() {
        if (this.state === 'ready') {
            // 플레이어 위치에 도끼 고정
            this.sprite.setPosition(this.player.sprite.x, this.player.sprite.y);
        } else if (this.state === 'thrown') {
            // 회전 애니메이션
            this.sprite.rotation += 0.3;

            // 최대 거리 도달 확인
            const distanceTraveled = Phaser.Math.Distance.Between(
                this.startX,
                this.startY,
                this.sprite.x,
                this.sprite.y
            );

            if (distanceTraveled >= GameConfig.axe.maxDistance) {
                this.startReturning();
            }
        } else if (this.state === 'returning') {
            // 회전 애니메이션
            this.sprite.rotation += 0.3;

            // 플레이어를 향해 이동
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x,
                this.sprite.y,
                this.player.sprite.x,
                this.player.sprite.y
            );

            const returnSpeed = this.player.getReturnSpeed();
            this.sprite.body.setVelocity(
                Math.cos(angle) * returnSpeed,
                Math.sin(angle) * returnSpeed
            );

            // 플레이어와의 거리 확인
            const distance = Phaser.Math.Distance.Between(
                this.sprite.x,
                this.sprite.y,
                this.player.sprite.x,
                this.player.sprite.y
            );

            if (distance < 30) {
                this.returnToPlayer();
            }
        }
    }

    startReturning() {
        this.state = 'returning';
    }

    returnToPlayer() {
        this.state = 'ready';
        this.sprite.body.setVelocity(0, 0);
        this.sprite.setPosition(this.player.sprite.x, this.player.sprite.y);
    }

    hitZombie(zombie) {
        // 좀비에게 데미지
        const damage = this.player.getAxeDamage();
        zombie.takeDamage(damage);

        // 도끼는 관통하므로 계속 날아감
    }

    destroy() {
        this.scene.input.off('pointerdown', this.throw, this);
        this.sprite.destroy();
    }
}
