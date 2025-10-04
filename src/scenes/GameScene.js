import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig.js';
import { Player } from '../entities/Player.js';
import { Axe } from '../entities/Axe.js';
import { WaveManager } from '../systems/WaveManager.js';
import { ItemManager } from '../systems/ItemSystem.js';
import { UIManager } from '../ui/UIManager.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        // 배경
        this.cameras.main.setBackgroundColor('#222222');

        // 플레이어 생성
        this.player = new Player(
            this,
            GameConfig.player.startX,
            GameConfig.player.startY
        );

        // 도끼 생성
        this.axe = new Axe(this, this.player);

        // 웨이브 매니저
        this.waveManager = new WaveManager(this);

        // 아이템 매니저
        this.itemManager = new ItemManager(this);

        // UI 매니저
        this.uiManager = new UIManager(this);
        this.uiManager.create();

        // 카메라가 플레이어를 따라가도록 설정
        this.cameras.main.startFollow(this.player.sprite);
        this.cameras.main.setZoom(1);

        // 이벤트 리스너 설정
        this.setupEventListeners();

        // 첫 웨이브 시작
        this.time.delayedCall(1000, () => {
            this.waveManager.startNextWave();
        });
    }

    setupEventListeners() {
        // 좀비 킬 이벤트
        this.events.on('zombieKilled', (zombie) => {
            this.waveManager.removeZombie(zombie);
            this.player.gainXP(zombie.xp);

            // 보스 좀비일 경우 아이템 드랍
            if (zombie.constructor.name === 'BossZombie') {
                this.itemManager.spawnRandomItem(zombie.sprite.x, zombie.sprite.y);
            }
        });

        // 좀비 폭발 이벤트
        this.events.on('zombieExploded', (data) => {
            // 플레이어가 폭발 범위 안에 있으면 데미지
            const distance = Phaser.Math.Distance.Between(
                this.player.sprite.x,
                this.player.sprite.y,
                data.x,
                data.y
            );

            if (distance <= data.radius) {
                this.player.takeDamage(data.damage);
            }
        });

        // 레벨업 메뉴 표시
        this.events.on('showLevelUpMenu', () => {
            this.uiManager.showLevelUpMenu((upgradeKey) => {
                this.player.applyUpgrade(upgradeKey);
                this.uiManager.updateUpgrades(this.player.upgrades);
            });
        });

        // 플레이어 사망
        this.events.on('playerDied', () => {
            this.physics.pause();
            this.uiManager.showGameOver(this.waveManager.currentWave, () => {
                this.restartGame();
            });
        });

        // 웨이브 시작
        this.events.on('waveStarted', (wave) => {
            this.uiManager.updateWave(wave);
        });

        // 버프 적용
        this.events.on('buffApplied', (buffType, duration) => {
            this.uiManager.addBuff(buffType, duration);
        });

        // 보스 충격파
        this.events.on('bossShockwave', (data) => {
            // 좀비들을 밀어내는 효과 (옵션)
        });
    }

    update() {
        // 플레이어 업데이트
        this.player.update();

        // 도끼 업데이트
        this.axe.update();

        // 웨이브 매니저 업데이트
        this.waveManager.update(this.player);

        // 충돌 체크
        this.waveManager.checkAxeCollision(this.axe, this.player);
        this.waveManager.checkPlayerCollision(this.player);
        this.itemManager.checkPlayerCollision(this.player);

        // UI 업데이트
        this.uiManager.updateHealth(this.player.health, this.player.maxHealth);
        this.uiManager.updateXP(this.player.xp, this.player.xpToLevelUp);
        this.uiManager.updateLevel(this.player.level);
    }

    restartGame() {
        // 게임 재시작
        this.waveManager.clear();
        this.itemManager.clear();
        this.scene.restart();
    }
}
