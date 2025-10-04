import { SceneManager } from './core/SceneManager.js';
import { Player3D } from './entities3d/Player3D.js';
import { Axe3D } from './entities3d/Axe3D.js';
import { WaveManager3D } from './systems3d/WaveManager3D.js';
import { ItemManager3D } from './systems3d/ItemSystem3D.js';

export class Game3D {
    constructor() {
        this.sceneManager = new SceneManager();
        this.isGameOver = false;
        this.isPaused = false;

        this.init();
        this.setupEventListeners();
        this.animate();

        // 첫 웨이브 시작
        setTimeout(() => {
            this.waveManager.startNextWave(this.player);
        }, 1000);
    }

    init() {
        // 플레이어 생성
        this.player = new Player3D(this.sceneManager.scene);

        // 도끼 생성
        this.axe = new Axe3D(this.sceneManager.scene, this.player);
        this.axe.scene.camera = this.sceneManager.camera; // 카메라 참조 전달

        // 웨이브 매니저
        this.waveManager = new WaveManager3D(this.sceneManager.scene);
        this.waveManager.scene.camera = this.sceneManager.camera; // 카메라 참조 전달

        // 아이템 매니저
        this.itemManager = new ItemManager3D(this.sceneManager.scene);
    }

    setupEventListeners() {
        // 좀비 킬 이벤트
        window.addEventListener('zombieKilled', (e) => {
            const zombie = e.detail;
            this.waveManager.removeZombie(zombie);
            this.player.gainXP(zombie.xp);

            // 보스 좀비일 경우 아이템 드랍
            if (zombie.constructor.name === 'BossZombie3D') {
                this.itemManager.spawnRandomItem(zombie.position.x, zombie.position.z);
            }
        });

        // 좀비 폭발 이벤트
        window.addEventListener('zombieExploded', (e) => {
            const data = e.detail;
            const distance = this.player.position.distanceTo(data.position);

            if (distance <= data.radius) {
                this.player.takeDamage(data.damage);
            }
        });

        // 레벨업 메뉴 표시
        window.addEventListener('showLevelUpMenu', () => {
            this.isPaused = true;
            this.showLevelUpMenu();
        });

        // 플레이어 사망
        window.addEventListener('playerDied', () => {
            this.isGameOver = true;
            this.showGameOver();
        });

        // 웨이브 시작
        window.addEventListener('waveStarted', (e) => {
            this.updateWaveUI(e.detail);
        });

        // 버프 적용
        window.addEventListener('buffApplied', (e) => {
            this.addBuffUI(e.detail.type, e.detail.duration);
        });

        // 강화 적용
        window.addEventListener('upgradeApplied', (e) => {
            this.updateUpgradesUI(e.detail);
        });
    }

    animate() {
        if (this.isGameOver) return;

        requestAnimationFrame(() => this.animate());

        if (this.isPaused) return;

        const deltaTime = this.sceneManager.getDeltaTime();

        // 업데이트
        this.player.update(deltaTime);
        this.axe.update(deltaTime);
        this.waveManager.update(this.player, deltaTime);

        // 충돌 체크
        this.waveManager.checkAxeCollision(this.axe, this.player);
        this.waveManager.checkPlayerCollision(this.player);
        this.itemManager.checkPlayerCollision(this.player);

        // 카메라 업데이트
        this.sceneManager.updateCamera(this.player.position);

        // UI 업데이트
        this.updateUI();

        // 렌더링
        this.sceneManager.render();
    }

    updateUI() {
        // 체력
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        document.getElementById('health-bar').style.width = healthPercent + '%';
        document.getElementById('health-text').textContent =
            `${Math.ceil(this.player.health)} / ${this.player.maxHealth}`;

        // 경험치
        const xpPercent = (this.player.xp / this.player.xpToLevelUp) * 100;
        document.getElementById('xp-bar').style.width = xpPercent + '%';
        document.getElementById('xp-text').textContent = Math.floor(xpPercent) + '%';

        // 레벨
        document.getElementById('level-text').textContent = `Level ${this.player.level}`;
    }

    updateWaveUI(wave) {
        document.getElementById('wave-text').textContent = `Wave ${wave}`;
    }

    updateUpgradesUI(upgrades) {
        let text = '';
        if (upgrades.axeSpeed > 0) text += `도끼 속도 Lv${upgrades.axeSpeed}<br>`;
        if (upgrades.axeDamage > 0) text += `도끼 데미지 Lv${upgrades.axeDamage}<br>`;
        if (upgrades.playerSpeed > 0) text += `이동 속도 Lv${upgrades.playerSpeed}<br>`;
        if (upgrades.maxHealth > 0) text += `최대 체력 Lv${upgrades.maxHealth}<br>`;
        if (upgrades.healthRegen > 0) text += `체력 회복 Lv${upgrades.healthRegen}`;

        document.getElementById('upgrades-text').innerHTML = text;
    }

    showLevelUpMenu() {
        const menu = document.getElementById('levelup-menu');
        menu.style.display = 'flex';

        const buttons = menu.querySelectorAll('.upgrade-btn');
        buttons.forEach(btn => {
            btn.onclick = () => {
                const upgradeKey = btn.dataset.upgrade;
                this.player.applyUpgrade(upgradeKey);
                menu.style.display = 'none';
                this.isPaused = false;
            };
        });
    }

    addBuffUI(type, duration) {
        const buffContainer = document.getElementById('buff-container');
        const buffDiv = document.createElement('div');
        buffDiv.className = 'buff-item';

        let text = '';
        switch(type) {
            case 'attackSpeed':
                text = '공격 속도 UP';
                buffDiv.style.color = '#ff0000';
                break;
            case 'moveSpeed':
                text = '이동 속도 UP';
                buffDiv.style.color = '#0000ff';
                break;
            case 'invincibility':
                text = '무적';
                buffDiv.style.color = '#ffff00';
                break;
        }

        buffDiv.textContent = text;
        buffContainer.appendChild(buffDiv);

        setTimeout(() => {
            buffDiv.remove();
        }, duration);
    }

    showGameOver() {
        document.getElementById('game-over').style.display = 'flex';
        document.getElementById('final-wave').textContent = this.waveManager.currentWave;

        document.getElementById('restart-btn').onclick = () => {
            location.reload();
        };
    }
}
