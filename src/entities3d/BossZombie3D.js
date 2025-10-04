import * as THREE from 'three';
import { Zombie3D } from './Zombie3D.js';
import { GameConfig3D } from '../config/GameConfig3D.js';

export class BossZombie3D extends Zombie3D {
    constructor(scene, x, z) {
        super(scene, x, z, GameConfig3D.boss);

        // 보스 고유 속성
        this.chargeTimer = 0;
        this.shockwaveTimer = 0;
        this.isCharging = false;
        this.chargeDirection = new THREE.Vector3();
        this.chargeTime = 0;

        // 보스 시각적 강화
        this.addCrown();
        this.addAura();
    }

    addCrown() {
        // 왕관 (원뿔)
        const crownGeometry = new THREE.ConeGeometry(0.5, 0.8, 8);
        const crownMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0xffd700,
            emissiveIntensity: 0.3
        });
        const crown = new THREE.Mesh(crownGeometry, crownMaterial);
        crown.position.y = this.config.height * 0.6;
        crown.castShadow = true;
        this.mesh.add(crown);
    }

    addAura() {
        // 오라 효과 (링)
        const ringGeometry = new THREE.TorusGeometry(1.5, 0.1, 8, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: GameConfig3D.boss.color,
            transparent: true,
            opacity: 0.3
        });
        this.aura = new THREE.Mesh(ringGeometry, ringMaterial);
        this.aura.rotation.x = Math.PI / 2;
        this.aura.position.y = 0.1;
        this.mesh.add(this.aura);
    }

    update(player, deltaTime) {
        if (!this.mesh) return;

        // 타이머 업데이트
        this.chargeTimer += deltaTime * 1000;
        this.shockwaveTimer += deltaTime * 1000;

        if (this.isCharging) {
            this.updateCharge(deltaTime);
        } else {
            // 일반 이동
            super.update(player, deltaTime);

            // 돌진 패턴
            if (this.chargeTimer >= GameConfig3D.boss.chargeCooldown) {
                this.startCharge(player);
            }

            // 충격파 패턴
            if (this.shockwaveTimer >= GameConfig3D.boss.shockwaveCooldown) {
                this.createShockwave(player);
            }
        }

        // 오라 회전 애니메이션
        if (this.aura) {
            this.aura.rotation.z += deltaTime * 2;
        }
    }

    startCharge(player) {
        this.isCharging = true;
        this.chargeTimer = 0;
        this.chargeTime = 0;

        // 돌진 방향 계산
        this.chargeDirection.subVectors(player.position, this.position).normalize();
        this.chargeDirection.y = 0;

        // 색상 변경 (돌진 중 표시)
        this.mesh.material.emissive.setHex(0xff00ff);
        this.mesh.material.emissiveIntensity = 0.5;
    }

    updateCharge(deltaTime) {
        this.chargeTime += deltaTime;

        // 돌진 이동
        const movement = this.chargeDirection.clone()
            .multiplyScalar(GameConfig3D.boss.chargeSpeed * deltaTime);
        this.position.add(movement);
        this.mesh.position.copy(this.position);

        // 1.5초 후 돌진 종료
        if (this.chargeTime >= 1.5) {
            this.endCharge();
        }
    }

    endCharge() {
        this.isCharging = false;
        this.chargeTime = 0;
        this.mesh.material.emissive.setHex(0x000000);
        this.mesh.material.emissiveIntensity = 0;
    }

    createShockwave(player) {
        this.shockwaveTimer = 0;

        // 충격파 시각 효과
        const shockwaveGeometry = new THREE.RingGeometry(0.5, 1, 32);
        const shockwaveMaterial = new THREE.MeshBasicMaterial({
            color: 0xff00ff,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
        shockwave.rotation.x = -Math.PI / 2;
        shockwave.position.copy(this.position);
        shockwave.position.y = 0.1;
        this.scene.add(shockwave);

        // 애니메이션
        const startTime = Date.now();
        const duration = 500;
        const maxRadius = GameConfig3D.boss.shockwaveRadius;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;

            if (progress < 1) {
                const currentRadius = maxRadius * progress;
                shockwave.scale.set(currentRadius, currentRadius, 1);
                shockwave.material.opacity = 0.6 * (1 - progress);
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(shockwave);
            }
        };
        animate();

        // 플레이어가 범위 안에 있으면 데미지
        const distance = this.position.distanceTo(player.position);
        if (distance <= GameConfig3D.boss.shockwaveRadius) {
            player.takeDamage(GameConfig3D.boss.shockwaveDamage);
        }

        // 충격파 이벤트
        window.dispatchEvent(new CustomEvent('bossShockwave', {
            detail: {
                position: this.position.clone(),
                radius: GameConfig3D.boss.shockwaveRadius
            }
        }));
    }

    destroy() {
        if (this.aura) {
            this.mesh.remove(this.aura);
        }
        super.destroy();
    }
}
