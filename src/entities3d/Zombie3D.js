import * as THREE from 'three';
import { GameConfig3D } from '../config/GameConfig3D.js';

// 좀비 베이스 클래스
export class Zombie3D {
    constructor(scene, x, z, config) {
        this.scene = scene;
        this.config = config;

        // 위치
        this.position = new THREE.Vector3(x, config.height / 2, z);
        this.velocity = new THREE.Vector3();

        // 능력치
        this.maxHealth = config.health;
        this.health = this.maxHealth;
        this.speed = config.speed;
        this.damage = config.damage;
        this.xp = config.xp;

        // 공격 쿨다운
        this.attackCooldown = 0;

        // 3D 메시 생성
        this.createMesh();
        this.createHealthBar();
    }

    createMesh() {
        // 좀비 몸체 (캡슐)
        const geometry = new THREE.CapsuleGeometry(
            this.config.radius,
            this.config.height - this.config.radius * 2,
            8,
            16
        );
        const material = new THREE.MeshStandardMaterial({
            color: this.config.color,
            metalness: 0.2,
            roughness: 0.8
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;

        this.scene.add(this.mesh);

        // 눈 (공포 효과)
        const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        const eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.5
        });

        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.15, this.config.height * 0.3, -this.config.radius * 0.9);
        this.mesh.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.15, this.config.height * 0.3, -this.config.radius * 0.9);
        this.mesh.add(rightEye);
    }

    createHealthBar() {
        // 체력바 (2D 스프라이트)
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 8;

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        this.healthBarSprite = new THREE.Sprite(material);
        this.healthBarSprite.scale.set(1, 0.15, 1);
        this.healthBarSprite.position.y = this.config.height + 0.5;

        this.mesh.add(this.healthBarSprite);
        this.healthBarCanvas = canvas;
        this.updateHealthBar();
    }

    updateHealthBar() {
        const ctx = this.healthBarCanvas.getContext('2d');
        ctx.clearRect(0, 0, 64, 8);

        // 배경
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 0, 64, 8);

        // 체력
        const healthWidth = (this.health / this.maxHealth) * 64;
        ctx.fillStyle = '#f00';
        ctx.fillRect(0, 0, healthWidth, 8);

        this.healthBarSprite.material.map.needsUpdate = true;
    }

    update(player, deltaTime) {
        // 플레이어를 향해 이동
        const direction = new THREE.Vector3()
            .subVectors(player.position, this.position)
            .normalize();
        direction.y = 0;

        this.velocity.copy(direction).multiplyScalar(this.speed * deltaTime);
        this.position.add(this.velocity);
        this.mesh.position.copy(this.position);

        // 좀비가 플레이어를 바라보도록 회전
        const angle = Math.atan2(direction.x, direction.z);
        this.mesh.rotation.y = angle;

        // 공격 쿨다운 감소
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime * 1000;
        }

        // 체력바가 카메라를 향하도록
        if (this.healthBarSprite && this.scene.camera) {
            this.healthBarSprite.quaternion.copy(this.scene.camera.quaternion);
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        this.updateHealthBar();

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
        window.dispatchEvent(new CustomEvent('zombieKilled', { detail: this }));
        this.destroy();
    }

    destroy() {
        this.scene.remove(this.mesh);
    }

    resolveCollision(otherZombie) {
        const direction = new THREE.Vector3()
            .subVectors(this.position, otherZombie.position)
            .normalize();

        const force = GameConfig3D.physics.zombieCollisionForce;
        this.position.add(direction.multiplyScalar(force));
        this.mesh.position.copy(this.position);
    }
}

// 기본 좀비
export class BasicZombie3D extends Zombie3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.zombies.basic);
    }
}

// 빠른 좀비
export class FastZombie3D extends Zombie3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.zombies.fast);
    }
}

// 탱커 좀비
export class TankZombie3D extends Zombie3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.zombies.tank);
    }
}

// 폭발 좀비
export class ExplosiveZombie3D extends Zombie3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.zombies.explosive);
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

        // 폭발 이펙트 (확대되는 구)
        const explosionGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const explosionMaterial = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.6
        });
        const explosion = new THREE.Mesh(explosionGeometry, explosionMaterial);
        explosion.position.copy(this.position);
        this.scene.add(explosion);

        // 애니메이션
        const startTime = Date.now();
        const duration = 300;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;

            if (progress < 1) {
                const scale = 1 + progress * (GameConfig3D.zombies.explosive.explosionRadius / 2);
                explosion.scale.set(scale, scale, scale);
                explosion.material.opacity = 0.6 * (1 - progress);
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(explosion);
            }
        };
        animate();

        // 폭발 이벤트 발생
        window.dispatchEvent(new CustomEvent('zombieExploded', {
            detail: {
                position: this.position.clone(),
                radius: GameConfig3D.zombies.explosive.explosionRadius,
                damage: GameConfig3D.zombies.explosive.explosionDamage
            }
        }));
    }
}
