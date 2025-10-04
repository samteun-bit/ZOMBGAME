// UI 관리 클래스
export class UIManager {
    constructor(scene) {
        this.scene = scene;
        this.elements = {};
    }

    create() {
        const { width, height } = this.scene.cameras.main;

        // 웨이브 표시 (화면 상단 중앙)
        this.elements.waveText = this.scene.add.text(width / 2, 30, 'Wave 1', {
            fontSize: '32px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

        // 플레이어 레벨 (좌측 상단)
        this.elements.levelText = this.scene.add.text(20, 20, 'Level 1', {
            fontSize: '24px',
            fontStyle: 'bold',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 3
        }).setScrollFactor(0).setDepth(100);

        // 강화 상태 표시 (좌측 상단, 레벨 아래)
        this.elements.upgradesText = this.scene.add.text(20, 55, '', {
            fontSize: '14px',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0).setDepth(100);

        // 체력 바 배경 (화면 하단)
        const healthBarY = height - 60;
        this.elements.healthBarBg = this.scene.add.rectangle(
            width / 2, healthBarY, 400, 30, 0x333333
        ).setScrollFactor(0).setDepth(100);

        // 체력 바
        this.elements.healthBar = this.scene.add.rectangle(
            width / 2, healthBarY, 400, 30, 0x00ff00
        ).setScrollFactor(0).setDepth(101);

        // 체력 텍스트
        this.elements.healthText = this.scene.add.text(width / 2, healthBarY, '100 / 100', {
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(102);

        // 경험치 바 배경
        const xpBarY = height - 25;
        this.elements.xpBarBg = this.scene.add.rectangle(
            width / 2, xpBarY, 400, 20, 0x333333
        ).setScrollFactor(0).setDepth(100);

        // 경험치 바
        this.elements.xpBar = this.scene.add.rectangle(
            width / 2 - 200, xpBarY, 0, 20, 0xffff00
        ).setOrigin(0, 0.5).setScrollFactor(0).setDepth(101);

        // 경험치 텍스트
        this.elements.xpText = this.scene.add.text(width / 2, xpBarY, '0%', {
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(102);

        // 버프 표시 영역 (우측 상단)
        this.elements.buffContainer = this.scene.add.container(width - 20, 20)
            .setScrollFactor(0).setDepth(100);
        this.activeBuffs = [];
    }

    updateWave(waveNumber) {
        this.elements.waveText.setText(`Wave ${waveNumber}`);
    }

    updateHealth(current, max) {
        const percentage = Math.max(0, current / max);
        this.elements.healthBar.setScale(percentage, 1);
        this.elements.healthText.setText(`${Math.ceil(current)} / ${max}`);

        // 체력에 따라 색상 변경
        if (percentage > 0.5) {
            this.elements.healthBar.setFillStyle(0x00ff00);
        } else if (percentage > 0.25) {
            this.elements.healthBar.setFillStyle(0xffaa00);
        } else {
            this.elements.healthBar.setFillStyle(0xff0000);
        }
    }

    updateXP(current, max) {
        const percentage = current / max;
        const barWidth = 400 * percentage;
        this.elements.xpBar.setSize(barWidth, 20);
        this.elements.xpText.setText(`${Math.floor(percentage * 100)}%`);
    }

    updateLevel(level) {
        this.elements.levelText.setText(`Level ${level}`);
    }

    updateUpgrades(upgrades) {
        let text = '';
        if (upgrades.axeSpeed > 0) text += `도끼 속도 Lv${upgrades.axeSpeed}\n`;
        if (upgrades.axeDamage > 0) text += `도끼 데미지 Lv${upgrades.axeDamage}\n`;
        if (upgrades.playerSpeed > 0) text += `이동 속도 Lv${upgrades.playerSpeed}\n`;
        if (upgrades.maxHealth > 0) text += `최대 체력 Lv${upgrades.maxHealth}\n`;
        if (upgrades.healthRegen > 0) text += `체력 회복 Lv${upgrades.healthRegen}`;

        this.elements.upgradesText.setText(text);
    }

    showLevelUpMenu(onSelect) {
        const { width, height } = this.scene.cameras.main;

        // 반투명 배경
        const overlay = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7)
            .setScrollFactor(0).setDepth(200).setInteractive();

        // 레벨업 텍스트
        const title = this.scene.add.text(width / 2, height / 2 - 150, 'LEVEL UP!', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        // 선택지 버튼들
        const options = [
            { key: 'axeSpeed', text: '도끼 속도 증가' },
            { key: 'axeDamage', text: '도끼 데미지 증가' },
            { key: 'playerSpeed', text: '이동 속도 증가' },
            { key: 'maxHealth', text: '최대 체력 증가' },
            { key: 'healthRegen', text: '체력 회복 속도 증가' }
        ];

        const buttons = [];
        const startY = height / 2 - 50;

        options.forEach((option, index) => {
            const y = startY + index * 60;

            const button = this.scene.add.rectangle(width / 2, y, 400, 50, 0x4444ff)
                .setScrollFactor(0).setDepth(201).setInteractive();

            const text = this.scene.add.text(width / 2, y, option.text, {
                fontSize: '24px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0.5).setScrollFactor(0).setDepth(202);

            button.on('pointerover', () => {
                button.setFillStyle(0x6666ff);
            });

            button.on('pointerout', () => {
                button.setFillStyle(0x4444ff);
            });

            button.on('pointerdown', () => {
                // 모든 UI 요소 제거
                overlay.destroy();
                title.destroy();
                buttons.forEach(b => {
                    b.button.destroy();
                    b.text.destroy();
                });

                // 선택 콜백 호출
                onSelect(option.key);
            });

            buttons.push({ button, text });
        });
    }

    addBuff(buffType, duration) {
        const { width } = this.scene.cameras.main;

        let text = '';
        let color = '#ffffff';

        switch(buffType) {
            case 'attackSpeed':
                text = '공격 속도 UP';
                color = '#ff0000';
                break;
            case 'moveSpeed':
                text = '이동 속도 UP';
                color = '#0000ff';
                break;
            case 'invincibility':
                text = '무적';
                color = '#ffff00';
                break;
        }

        const buffText = this.scene.add.text(0, this.activeBuffs.length * 25, text, {
            fontSize: '16px',
            fontStyle: 'bold',
            color: color,
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(1, 0);

        this.elements.buffContainer.add(buffText);
        this.activeBuffs.push(buffText);

        // 지속시간 후 제거
        this.scene.time.delayedCall(duration, () => {
            const index = this.activeBuffs.indexOf(buffText);
            if (index > -1) {
                this.activeBuffs.splice(index, 1);
                buffText.destroy();

                // 남은 버프들 위치 재조정
                this.activeBuffs.forEach((buff, i) => {
                    buff.setY(i * 25);
                });
            }
        });
    }

    showGameOver(wave, onRestart) {
        const { width, height } = this.scene.cameras.main;

        const overlay = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
            .setScrollFactor(0).setDepth(300).setInteractive();

        const gameOverText = this.scene.add.text(width / 2, height / 2 - 100, 'GAME OVER', {
            fontSize: '64px',
            fontStyle: 'bold',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        const waveText = this.scene.add.text(width / 2, height / 2 - 20, `You survived ${wave} waves`, {
            fontSize: '32px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        const restartButton = this.scene.add.rectangle(width / 2, height / 2 + 80, 300, 60, 0x00ff00)
            .setScrollFactor(0).setDepth(301).setInteractive();

        const restartText = this.scene.add.text(width / 2, height / 2 + 80, 'RESTART', {
            fontSize: '32px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(302);

        restartButton.on('pointerover', () => {
            restartButton.setFillStyle(0x00dd00);
        });

        restartButton.on('pointerout', () => {
            restartButton.setFillStyle(0x00ff00);
        });

        restartButton.on('pointerdown', () => {
            overlay.destroy();
            gameOverText.destroy();
            waveText.destroy();
            restartButton.destroy();
            restartText.destroy();
            onRestart();
        });
    }
}
