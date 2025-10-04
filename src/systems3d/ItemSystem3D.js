import * as THREE from 'three';
import { GameConfig3D } from '../config/GameConfig3D.js';

// 아이템 베이스 클래스
class Item3D {
    constructor(scene, x, z, config) {
        this.scene = scene;
        this.config = config;
        this.position = new THREE.Vector3(x, config.radius, z);

        this.createMesh();
        this.animate();

        // 5초 후 자동 소멸
        this.timeout = setTimeout(() => {
            this.destroy();
        }, 5000);
    }

    createMesh() {
        const geometry = new THREE.SphereGeometry(this.config.radius, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: this.config.color,
            metalness: 0.5,
            roughness: 0.3,
            emissive: this.config.color,
            emissiveIntensity: 0.5
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);
    }

    animate() {
        const startY = this.position.y;
        const startTime = Date.now();

        const animateLoop = () => {
            if (!this.mesh) return;

            const elapsed = (Date.now() - startTime) / 1000;
            this.mesh.position.y = startY + Math.sin(elapsed * 3) * 0.2;
            this.mesh.rotation.y += 0.02;

            this.animationFrame = requestAnimationFrame(animateLoop);
        };

        animateLoop();
    }

    onPickup(player) {
        // 하위 클래스에서 구현
    }

    destroy() {
        if (this.timeout) clearTimeout(this.timeout);
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        if (this.mesh) {
            this.scene.remove(this.mesh);
            this.mesh = null;
        }
    }
}

// 체력 회복 아이템
export class HealthPackItem3D extends Item3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.items.healthPack);
    }

    onPickup(player) {
        const healAmount = (GameConfig3D.items.healthPack.healAmount / 100) * player.maxHealth;
        player.heal(healAmount);
        this.destroy();
    }
}

// 공격 속도 버프 아이템
export class AttackSpeedBuffItem3D extends Item3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.items.attackSpeedBuff);
    }

    onPickup(player) {
        player.applyBuff('attackSpeed', GameConfig3D.items.attackSpeedBuff.duration);
        window.dispatchEvent(new CustomEvent('buffApplied', {
            detail: { type: 'attackSpeed', duration: GameConfig3D.items.attackSpeedBuff.duration }
        }));
        this.destroy();
    }
}

// 이동 속도 버프 아이템
export class MoveSpeedBuffItem3D extends Item3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.items.moveSpeedBuff);
    }

    onPickup(player) {
        player.applyBuff('moveSpeed', GameConfig3D.items.moveSpeedBuff.duration);
        window.dispatchEvent(new CustomEvent('buffApplied', {
            detail: { type: 'moveSpeed', duration: GameConfig3D.items.moveSpeedBuff.duration }
        }));
        this.destroy();
    }
}

// 무적 버프 아이템
export class InvincibilityBuffItem3D extends Item3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.items.invincibilityBuff);
    }

    onPickup(player) {
        player.applyBuff('invincible', GameConfig3D.items.invincibilityBuff.duration);
        window.dispatchEvent(new CustomEvent('buffApplied', {
            detail: { type: 'invincibility', duration: GameConfig3D.items.invincibilityBuff.duration }
        }));
        this.destroy();
    }
}

// 아이템 매니저
export class ItemManager3D {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
    }

    spawnRandomItem(x, z) {
        const roll = Math.random();
        let item;

        if (roll < 0.4) {
            item = new HealthPackItem3D(this.scene, x, z);
        } else if (roll < 0.65) {
            item = new AttackSpeedBuffItem3D(this.scene, x, z);
        } else if (roll < 0.85) {
            item = new MoveSpeedBuffItem3D(this.scene, x, z);
        } else {
            item = new InvincibilityBuffItem3D(this.scene, x, z);
        }

        this.items.push(item);
        return item;
    }

    checkPlayerCollision(player) {
        this.items = this.items.filter(item => {
            if (!item.mesh) return false;

            const distance = item.position.distanceTo(player.position);

            if (distance < 1.5) {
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
