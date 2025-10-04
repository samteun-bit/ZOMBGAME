import * as THREE from 'three';
import { GameConfig3D } from '../config/GameConfig3D.js';

export class Axe3D {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;

        this.state = 'ready'; // ready, thrown, returning
        this.position = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.startPosition = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.distanceTraveled = 0;

        // 3D 메시 생성
        this.createMesh();

        // 마우스 클릭 이벤트
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        window.addEventListener('click', (e) => this.throw(e));
    }

    createMesh() {
        // 도끼 모양 (회전하는 원뿔 + 원기둥)
        const group = new THREE.Group();

        // 도끼날 (평평한 상자)
        const bladeGeometry = new THREE.BoxGeometry(
            GameConfig3D.axe.size * 2,
            GameConfig3D.axe.size * 0.1,
            GameConfig3D.axe.size
        );
        const bladeMaterial = new THREE.MeshStandardMaterial({
            color: GameConfig3D.axe.color,
            metalness: 0.8,
            roughness: 0.2
        });
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        blade.castShadow = true;
        group.add(blade);

        // 손잡이 (원기둥)
        const handleGeometry = new THREE.CylinderGeometry(
            GameConfig3D.axe.size * 0.15,
            GameConfig3D.axe.size * 0.15,
            GameConfig3D.axe.size * 1.2,
            8
        );
        const handleMaterial = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.8
        });
        const handle = new THREE.Mesh(handleGeometry, handleMaterial);
        handle.position.y = -GameConfig3D.axe.size * 0.6;
        handle.castShadow = true;
        group.add(handle);

        this.mesh = group;
        this.mesh.position.copy(this.player.position);
        this.mesh.position.y = 1;
        this.scene.add(this.mesh);
    }

    throw(event) {
        if (this.state !== 'ready') return;

        // 마우스 위치를 정규화된 좌표로 변환
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        // Raycaster를 사용해 바닥 평면과의 교차점 찾기
        this.raycaster.setFromCamera(this.mouse, this.scene.camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const target = new THREE.Vector3();
        this.raycaster.ray.intersectPlane(plane, target);

        if (target) {
            // 던지기 방향 계산
            this.direction.subVectors(target, this.player.position).normalize();
            this.direction.y = 0;

            this.state = 'thrown';
            this.startPosition.copy(this.player.position);
            this.position.copy(this.player.position);
            this.position.y = 1;
            this.distanceTraveled = 0;

            const speed = this.player.getAxeSpeed();
            this.velocity.copy(this.direction).multiplyScalar(speed);
        }
    }

    update(deltaTime) {
        if (this.state === 'ready') {
            // 플레이어 위치에 도끼 고정
            this.mesh.position.copy(this.player.position);
            this.mesh.position.y = 1;
            this.mesh.rotation.y = this.player.mesh.rotation.y;
        } else if (this.state === 'thrown') {
            // 회전 애니메이션
            this.mesh.rotation.x += 20 * deltaTime;

            // 이동
            const movement = this.velocity.clone().multiplyScalar(deltaTime);
            this.position.add(movement);
            this.mesh.position.copy(this.position);

            // 거리 체크
            this.distanceTraveled += movement.length();
            if (this.distanceTraveled >= GameConfig3D.axe.maxDistance) {
                this.startReturning();
            }
        } else if (this.state === 'returning') {
            // 회전 애니메이션
            this.mesh.rotation.x += 20 * deltaTime;

            // 플레이어를 향해 이동
            const toPlayer = new THREE.Vector3()
                .subVectors(this.player.position, this.position)
                .normalize();

            const returnSpeed = this.player.getReturnSpeed();
            this.velocity.copy(toPlayer).multiplyScalar(returnSpeed);

            const movement = this.velocity.clone().multiplyScalar(deltaTime);
            this.position.add(movement);
            this.mesh.position.copy(this.position);

            // 플레이어와의 거리 확인
            const distance = this.position.distanceTo(this.player.position);
            if (distance < 1) {
                this.returnToPlayer();
            }
        }
    }

    startReturning() {
        this.state = 'returning';
    }

    returnToPlayer() {
        this.state = 'ready';
        this.velocity.set(0, 0, 0);
        this.mesh.rotation.x = 0;
    }

    checkZombieCollision(zombie) {
        if (this.state !== 'thrown' && this.state !== 'returning') return false;

        const distance = this.position.distanceTo(zombie.position);
        return distance < (GameConfig3D.axe.size + zombie.config.radius);
    }

    destroy() {
        window.removeEventListener('click', this.throw);
        this.scene.remove(this.mesh);
    }
}
