import * as THREE from 'three';
import { GameConfig3D } from '../config/GameConfig3D.js';

export class SceneManager {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        this.setupRenderer();
        this.setupCamera();
        this.setupLights();
        this.setupGround();
        this.setupFog();
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(GameConfig3D.width, GameConfig3D.height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        // 리사이즈 이벤트
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            GameConfig3D.camera.fov,
            GameConfig3D.width / GameConfig3D.height,
            0.1,
            1000
        );

        // 카메라 위치 (탑다운 뷰)
        this.camera.position.set(0, GameConfig3D.camera.height, GameConfig3D.camera.distance);
        this.camera.lookAt(0, 0, 0);
    }

    setupLights() {
        // 환경광
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        // 주 조명 (태양)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.left = -50;
        directionalLight.shadow.camera.right = 50;
        directionalLight.shadow.camera.top = 50;
        directionalLight.shadow.camera.bottom = -50;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // 포인트 라이트 (플레이어 주변)
        const pointLight = new THREE.PointLight(0xffffff, 0.3, 50);
        pointLight.position.set(0, 5, 0);
        this.scene.add(pointLight);
        this.pointLight = pointLight;
    }

    setupGround() {
        // 바닥 평면
        const groundGeometry = new THREE.PlaneGeometry(
            GameConfig3D.world.groundSize,
            GameConfig3D.world.groundSize
        );
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: GameConfig3D.world.groundColor,
            roughness: 0.8,
            metalness: 0.2
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // 그리드 헬퍼
        const gridHelper = new THREE.GridHelper(
            GameConfig3D.world.groundSize,
            50,
            GameConfig3D.world.gridColor,
            GameConfig3D.world.gridColor
        );
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
    }

    setupFog() {
        this.scene.fog = new THREE.Fog(0x000000, 40, 80);
    }

    updateCamera(playerPosition) {
        // 카메라가 플레이어를 따라가도록
        const targetX = playerPosition.x;
        const targetZ = playerPosition.z + GameConfig3D.camera.distance;

        this.camera.position.x = targetX;
        this.camera.position.z = targetZ;
        this.camera.lookAt(playerPosition.x, 0, playerPosition.z);

        // 포인트 라이트도 플레이어를 따라감
        this.pointLight.position.set(playerPosition.x, 5, playerPosition.z);
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }

    getDeltaTime() {
        return this.clock.getDelta();
    }

    add(object) {
        this.scene.add(object);
    }

    remove(object) {
        this.scene.remove(object);
    }
}
