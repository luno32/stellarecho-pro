// Stellar Echo - Cosmic NFT Battle Game
console.log('🚀 Stellar Echo v1.0 Loading...');

// Telegram Web App Integration
const tg = window.Telegram.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.enableClosingConfirmation();
    console.log('Telegram Web App initialized');
}

// Game State Management
class GameState {
    constructor() {
        this.connected = false;
        this.walletAddress = null;
        this.energy = 342;
        this.maxEnergy = 500;
        this.stardust = 8400;
        this.wins = 142;
        this.losses = 28;
        this.level = 24;
        this.xp = 2840;
        this.xpToNextLevel = 3200;
        this.battlesToday = 3;
        this.maxBattles = 10;
        this.nftName = "Nebula Wraith";
        this.attributes = {
            power: 87,
            speed: 94,
            wisdom: 76
        };
        this.lastEnergyUpdate = Date.now();
        this.dailyQuests = this.loadQuests();
    }

    loadQuests() {
        return [
            { id: 1, name: "Win 5 Ranked Battles", target: 5, progress: 3, reward: 500, completed: false },
            { id: 2, name: "Reach Level 25", target: 25, progress: 24, reward: 1000, completed: false },
            { id: 3, name: "Collect 10K Stardust", target: 10000, progress: 8400, reward: 750, completed: false },
            { id: 4, name: "Complete Daily Login", target: 1, progress: 1, reward: 100, completed: true }
        ];
    }

    save() {
        const data = {
            energy: this.energy,
            stardust: this.stardust,
            wins: this.wins,
            losses: this.losses,
            level: this.level,
            xp: this.xp,
            battlesToday: this.battlesToday,
            lastEnergyUpdate: this.lastEnergyUpdate,
            dailyQuests: this.dailyQuests
        };
        localStorage.setItem('stellarEcho_save', JSON.stringify(data));
        console.log('Game saved');
    }

    load() {
        const saved = localStorage.getItem('stellarEcho_save');
        if (saved) {
            const data = JSON.parse(saved);
            Object.assign(this, data);
            this.updateEnergy();
            console.log('Game loaded');
        }
    }

    updateEnergy() {
        const now = Date.now();
        const hoursPassed = (now - this.lastEnergyUpdate) / (1000 * 60 * 60);
        const energyGained = Math.floor(hoursPassed * 20); // 20 energy per hour
        
        if (energyGained > 0) {
            this.energy = Math.min(this.maxEnergy, this.energy + energyGained);
            this.lastEnergyUpdate = now;
            this.save();
            return true;
        }
        return false;
    }

    addXP(amount) {
        this.xp += amount;
        if (this.xp >= this.xpToNextLevel) {
            this.level++;
            this.xp = this.xp - this.xpToNextLevel;
            this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.3);
            this.showNotification(`🎉 Level Up! Now Level ${this.level}`, 'success');
            this.attributes.power += 2;
            this.attributes.speed += 2;
            this.attributes.wisdom += 2;
        }
        this.save();
        this.updateUI();
    }

    addStardust(amount) {
        this.stardust += amount;
        this.showNotification(`✨ +${amount} Stardust`, 'success');
        this.save();
        this.updateUI();
    }

    winBattle() {
        if (this.battlesToday >= this.maxBattles) {
            this.showNotification('Daily battle limit reached', 'error');
            return false;
        }

        this.wins++;
        this.battlesToday++;
        this.energy -= 20;
        this.addXP(50);
        this.addStardust(100);
        
        // Update quests
        this.dailyQuests[0].progress++;
        if (this.dailyQuests[0].progress >= this.dailyQuests[0].target) {
            this.dailyQuests[0].completed = true;
        }

        this.save();
        return true;
    }

    loseBattle() {
        this.losses++;
        this.battlesToday++;
        this.energy -= 20;
        this.addXP(10);
        this.save();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : '💡'}
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slide-in 0.3s ease-out reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    updateUI() {
        // Update all UI elements
        const elements = {
            'nftName': this.nftName,
            'power': this.attributes.power,
            'speed': this.attributes.speed,
            'wisdom': this.attributes.wisdom,
            'energyValue': `${this.energy}/${this.maxEnergy}`,
            'energyFill': `${(this.energy / this.maxEnergy) * 100}%`,
            'xpValue': `${this.xp.toLocaleString()}/${this.xpToNextLevel.toLocaleString()}`,
            'xpFill': `${(this.xp / this.xpToNextLevel) * 100}%`,
            'level': this.level,
            'winsValue': this.wins.toLocaleString(),
            'stardustValue': this.stardust.toLocaleString(),
            'battlesLeft': `${this.maxBattles - this.battlesToday} battles today`
        };

        for (const [id, value] of Object.entries(elements)) {
            const element = document.getElementById(id);
            if (element) {
                if (id.includes('Fill')) {
                    element.style.width = value;
                } else {
                    element.textContent = value;
                }
            }
        }

        // Update quests UI
        this.updateQuestsUI();
    }

    updateQuestsUI() {
        const container = document.getElementById('questsList');
        if (!container) return;

        container.innerHTML = this.dailyQuests.map(quest => `
            <div class="quest-item ${quest.completed ? 'completed' : ''}">
                <div class="quest-info">
                    <strong>${quest.name}</strong>
                    <small>${quest.progress}/${quest.target}</small>
                </div>
                <div class="quest-reward">
                    <i class="fas fa-gem"></i> ${quest.reward}
                    ${quest.completed ? 
                        '<i class="fas fa-check-circle" style="color:#00ff55;"></i>' : 
                        `<button class="claim-btn" data-id="${quest.id}">Claim</button>`
                    }
                </div>
            </div>
        `).join('');

        // Add event listeners for claim buttons
        container.querySelectorAll('.claim-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questId = parseInt(e.target.dataset.id);
                this.claimQuest(questId);
            });
        });
    }

    claimQuest(questId) {
        const quest = this.dailyQuests.find(q => q.id === questId);
        if (quest && quest.completed && !quest.claimed) {
            quest.claimed = true;
            this.addStardust(quest.reward);
            this.showNotification(`🎁 Quest Completed! +${quest.reward} Stardust`, 'success');
            this.updateQuestsUI();
            this.save();
        }
    }
}

// Initialize Game
const game = new GameState();

// DOM Elements
const connectButton = document.getElementById('connectButton');
const walletStatus = document.getElementById('walletStatus');
const statsSection = document.getElementById('statsSection');
const actionsSection = document.getElementById('actionsSection');
const battleScreen = document.getElementById('battleScreen');

// TON Connect Simulation
function connectWallet() {
    game.connected = true;
    game.walletAddress = 'EQCD...39B';
    
    // Update UI
    if (walletStatus) {
        walletStatus.innerHTML = `
            <div class="status-indicator active"></div>
            <i class="fas fa-wallet"></i>
            <span>${game.walletAddress.substring(0, 6)}...${game.walletAddress.substring(game.walletAddress.length - 4)}</span>
        `;
        walletStatus.style.background = 'rgba(0, 255, 100, 0.1)';
        walletStatus.style.borderColor = '#00ff55';
    }
    
    if (connectButton) connectButton.style.display = 'none';
    if (statsSection) statsSection.style.display = 'block';
    if (actionsSection) actionsSection.style.display = 'block';
    
    game.load();
    game.updateUI();
    game.showNotification('TON Wallet Connected Successfully!', 'success');
    
    console.log('Wallet connected:', game.walletAddress);
}

// Battle System
function startBattle() {
    if (game.energy < 20) {
        game.showNotification('Not enough Quantum Energy!', 'error');
        return;
    }
    
    if (game.battlesToday >= game.maxBattles) {
        game.showNotification('Daily battle limit reached', 'error');
        return;
    }
    
    // Show battle screen
    if (actionsSection) actionsSection.style.display = 'none';
    if (battleScreen) battleScreen.style.display = 'block';
    
    // Simulate battle (demo)
    setTimeout(() => {
        const win = Math.random() > 0.3; // 70% win rate for demo
        
        if (win) {
            if (game.winBattle()) {
                game.showNotification('🎉 Victory! +50 XP, +100 Stardust', 'success');
            }
        } else {
            game.loseBattle();
            game.showNotification('💀 Defeat! Better luck next time', 'error');
        }
        
        // Return to main screen
        setTimeout(() => {
            if (battleScreen) battleScreen.style.display = 'none';
            if (actionsSection) actionsSection.style.display = 'block';
            game.updateUI();
        }, 2000);
    }, 3000);
}

// Event Listeners
if (connectButton) {
    connectButton.addEventListener('click', connectWallet);
}

if (walletStatus) {
    walletStatus.addEventListener('click', connectWallet);
}

document.getElementById('battleBtn')?.addEventListener('click', startBattle);
document.getElementById('backButton')?.addEventListener('click', () => {
    if (battleScreen) battleScreen.style.display = 'none';
    if (actionsSection) actionsSection.style.display = 'block';
});

// Other action buttons (placeholder)
['questBtn', 'leaderboardBtn', 'marketBtn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
        game.showNotification('⚡ Feature Coming Soon!', 'info');
    });
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌌 Stellar Echo Ready');
    
    // Auto-update energy every minute
    setInterval(() => {
        if (game.updateEnergy()) {
            game.updateUI();
        }
    }, 60000);
    
    // Auto-save every 30 seconds
    setInterval(() => game.save(), 30000);
    
    // Demo mode: auto-connect after 2 seconds
    setTimeout(() => {
        if (!game.connected && connectButton) {
            console.log('Demo mode: auto-connecting...');
            connectWallet();
        }
    }, 2000);
});

// Export for debugging
window.StellarEcho = { game, connectWallet, startBattle };
console.log('✨ Stellar Echo v1.0 Loaded Successfully!');
