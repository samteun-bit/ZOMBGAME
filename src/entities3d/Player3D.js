import * as THREE from 'three';
import { GameConfig3D } from '../config/GameConfig3D.js';

export class Player3D {
    constructor(scene) {
        this.scene = scene;

        // 능력치
        this.maxHealth = GameConfig3D.player.maxHealth;
        this.health = this.maxHealth;
        this.speed = GameConfig3D.player.speed;
        this.healthRegen = GameConfig3D.player.healthRegen;

        // 레벨 & 경험치
        this.level = 1;
        this.xp = 0;
        this.xpToLevelUp = GameConfig3D.levelUp.xpPerLevel;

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

        // 위치와 방향
        this.position = new THREE.Vector3(
            GameConfig3D.player.startX,
            GameConfig3D.player.startY,
            GameConfig3D.player.startZ
        );
        this.velocity = new THREE.Vector3();
        this.lookDirection = new THREE.Vector3(0, 0, -1);

        // 3D 메시 생성
        this.createMesh();

        // 키보드 입력
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false
        };

        this.setupInput();

        // 체력 회복 타이머
        setInterval(() => this.regenerateHealth(), 1000);
    }

    createMesh() {
        // 플레이어 몸체 (캡슐 모양)
        const bodyGeometry = new THREE.CapsuleGeometry(
            GameConfig3D.player.radius,
            GameConfig3D.player.height - GameConfig3D.player.radius * 2,
            8,
            16
        );
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: GameConfig3D.player.color,
            metalness: 0.3,
            roughness: 0.7
        });
        this.mesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.position.copy(this.position);

        this.scene.add(this.mesh);

        // 방향 표시 (앞쪽에 작은 구)
        const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        this.eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        this.eye.position.set(0, 0.3, -0.5);
        this.mesh.add(this.eye);
    }

    setupInput() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) this.keys[key] = true;
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) this.keys[key] = false;
        });
    }

    update(deltaTime) {
        // 이동 방향 계산
        const moveX = (this.keys.d ? 1 : 0) - (this.keys.a ? 1 : 0);
        const moveZ = (this.keys.s ? 1 : 0) - (this.keys.w ? 1 : 0);

        // 정규화
        const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
        if (length > 0) {
            const normalizedX = moveX / length;
            const normalizedZ = moveZ / length;

            // 이동 속도 버프 적용
            let currentSpeed = this.speed;
            if (this.buffs.moveSpeed) {
                currentSpeed *= GameConfig3D.items.moveSpeedBuff.speedMultiplier;
            }

            this.velocity.x = normalizedX * currentSpeed * deltaTime;
            this.velocity.z = normalizedZ * currentSpeed * deltaTime;

            this.position.add(this.velocity);
            this.mesh.position.copy(this.position);

            // 이동 방향으로 회전
            this.lookDirection.set(normalizedX, 0, normalizedZ).normalize();
            const angle = Math.atan2(this.lookDirection.x, this.lookDirection.z);
            this.mesh.rotation.y = angle;
        }

        // 무적 상태 시각 효과
        if (this.buffs.invincible) {
            this.mesh.material.emissive.setHex(0xffff00);
            this.mesh.material.emissiveIntensity = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
        } else {
            this.mesh.material.emissive.setHex(0x000000);
            this.mesh.material.emissiveIntensity = 0;
        }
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

    levelUp() {
        this.xp -= this.xpToLevelUp;
        this.level++;

        // 이벤트 발생
        window.dispatchEvent(new CustomEvent('showLevelUpMenu'));
    }

    applyUpgrade(upgradeKey) {
        this.upgrades[upgradeKey]++;

        const upgrade = GameConfig3D.levelUp.upgrades[upgradeKey];

        switch(upgradeKey) {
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

        window.dispatchEvent(new CustomEvent('upgradeApplied', { detail: this.upgrades }));
    }

    applyBuff(buffType, duration) {
        this.buffs[buffType] = true;

        setTimeout(() => {
            this.buffs[buffType] = false;
        }, duration);
    }

    die() {
        window.dispatchEvent(new CustomEvent('playerDied'));
    }

    getAxeSpeed() {
        let speed = GameConfig3D.axe.speed;
        for (let i = 0; i < this.upgrades.axeSpeed; i++) {
            speed *= GameConfig3D.levelUp.upgrades.axeSpeed.value;
        }
        if (this.buffs.attackSpeed) {
            speed *= GameConfig3D.items.attackSpeedBuff.speedMultiplier;
        }
        return speed;
    }

    getAxeDamage() {
        let damage = GameConfig3D.axe.damage;
        for (let i = 0; i < this.upgrades.axeDamage; i++) {
            damage += GameConfig3D.levelUp.upgrades.axeDamage.value;
        }
        return damage;
    }

    getReturnSpeed() {
        let speed = GameConfig3D.axe.returnSpeed;
        for (let i = 0; i < this.upgrades.axeSpeed; i++) {
            speed *= GameConfig3D.levelUp.upgrades.axeSpeed.value;
        }
        if (this.buffs.attackSpeed) {
            speed *= GameConfig3D.items.attackSpeedBuff.speedMultiplier;
        }
        return speed;
    }

    destroy() {
        this.scene.remove(this.mesh);
    }
}
