// Mission Data
const MISSIONS = [
    {
        id: 1,
        name: "Kitchen Cleanup",
        icon: "🍳",
        items: [
            { name: "Banana Peel", emoji: "🍌", type: "wet" },
            { name: "Half-eaten Apple", emoji: "🍎", type: "wet" },
            { name: "Vegetable Scraps", emoji: "🥦", type: "wet" },
            { name: "Egg Shells", emoji: "🥚", type: "wet" },
            { name: "Tea Leaves", emoji: "☕", type: "wet" },
            { name: "Onion Peel", emoji: "🧅", type: "wet" }
        ],
        description: "Focus on Wet Waste in the kitchen!"
    },
    {
        id: 2,
        name: "Classroom Cleanup",
        icon: "✏️",
        items: [
            { name: "Old Newspaper", emoji: "📰", type: "dry" },
            { name: "Plastic Bottle", emoji: "🍼", type: "dry" },
            { name: "Cardboard Box", emoji: "📦", type: "dry" },
            { name: "Old Notebook", emoji: "📓", type: "dry" },
            { name: "Broken Pencil", emoji: "✏️", type: "dry" },
            { name: "Aluminum Foil", emoji: "🌯", type: "dry" }
        ],
        description: "Focus on Dry Waste in the classroom!"
    },
    {
        id: 3,
        name: "Tech Rescue",
        icon: "📱",
        items: [
            { name: "Old Battery", emoji: "🔋", type: "e-waste" },
            { name: "Broken Phone", emoji: "📱", type: "e-waste" },
            { name: "Tangled Wires", emoji: "🔌", type: "e-waste" },
            { name: "Used Lightbulb", emoji: "💡", type: "e-waste" },
            { name: "Remote Control", emoji: "🎮", type: "e-waste" },
            { name: "Computer Mouse", emoji: "🖱️", type: "e-waste" }
        ],
        description: "Focus on E-Waste electronics!"
    },
    {
        id: 4,
        name: "Plastic Patrol",
        icon: "🥤",
        items: [
            { name: "Plastic Wrap", emoji: "🌯", type: "dry" },
            { name: "Polythene Bag", emoji: "🛍️", type: "dry" },
            { name: "Bubble Wrap", emoji: "🫧", type: "dry" },
            { name: "Plastic Straw", emoji: "🥤", type: "dry" },
            { name: "Plastic Fork", emoji: "🍴", type: "dry" },
            { name: "Coffee Cup Lid", emoji: "☕", type: "dry" }
        ],
        description: "Sort out the plastics! (All belong to Dry Waste)"
    },
    {
        id: 5,
        name: "Mega-Sorter",
        icon: "🌍",
        items: [
            { name: "Banana Peel", emoji: "🍌", type: "wet" },
            { name: "Old Phone", emoji: "📱", type: "e-waste" },
            { name: "Plastic Bottle", emoji: "🍼", type: "dry" },
            { name: "Cardboard", emoji: "📦", type: "dry" },
            { name: "Battery", emoji: "🔋", type: "e-waste" },
            { name: "Fruit Peel", emoji: "🍊", type: "wet" },
            { name: "Broken Charger", emoji: "🔌", type: "e-waste" },
            { name: "Glass Soda Bottle", emoji: "🥤", type: "dry" }
        ],
        description: "The ultimate challenge! Sort everything!"
    }
];

// Game Configuration
const GAME_TIME = 20; // Shorter time for each level

// Game State
let currentLevel = 1;
let score = 0;
let timeLeft = GAME_TIME;
let gameActive = false;
let timerInterval;
const completedLevels = new Set(JSON.parse(localStorage.getItem('sort4tmrw_levels')) || []);

// DOM Elements
const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');
const itemSpawner = document.getElementById('item-spawner');
const bins = document.querySelectorAll('.drop-bin');
const overlay = document.getElementById('game-overlay');
const resultTitle = document.getElementById('result-title');
const finalScoreElement = document.getElementById('final-score');
const studentNameInput = document.getElementById('student-name');
const generateCertBtn = document.getElementById('generate-cert-btn');
const restartBtn = document.getElementById('restart-btn');
const leaderboardBody = document.getElementById('leaderboard-body');
const certTemplate = document.getElementById('certificate-template');
const certName = document.getElementById('cert-name');
const certScore = document.getElementById('cert-score');
const certDate = document.getElementById('cert-date');
const missionCards = document.querySelectorAll('.mission-card');

// Initialization
function init() {
    setupDragDrop();
    updateLeaderboard();
    updateMissionUI();

    restartBtn.addEventListener('click', () => startGame(currentLevel));
    generateCertBtn.addEventListener('click', generateCertificate);

    missionCards.forEach(card => {
        card.addEventListener('click', () => {
            const level = parseInt(card.getAttribute('data-level'));
            currentLevel = level;
            updateMissionUI();
            startGame(level);
            // Scroll to game
            document.getElementById('game').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function updateMissionUI() {
    missionCards.forEach(card => {
        const level = parseInt(card.getAttribute('data-level'));
        card.classList.toggle('active', level === currentLevel);

        const badgeStatus = card.querySelector('.badge-status');
        if (completedLevels.has(level)) {
            card.classList.add('completed');
            badgeStatus.textContent = "🏆 COMPLETED";
        } else {
            badgeStatus.textContent = "LOCKED";
        }
    });

    // Handle unlocking (for now all are clickable but we visual the progress)
}

function startGame(level) {
    const mission = MISSIONS.find(m => m.id === level);
    if (!mission) return;

    score = 0;
    timeLeft = GAME_TIME;
    gameActive = true;
    scoreElement.textContent = score;
    timerElement.textContent = timeLeft;
    overlay.classList.add('hidden');
    certTemplate.classList.add('hidden');

    spawnItem(mission);

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.textContent = timeLeft;
        if (timeLeft <= 0) endGame(level);
    }, 1000);
}

function spawnItem(mission) {
    if (!gameActive) return;

    const items = mission.items;
    const randomItem = items[Math.floor(Math.random() * items.length)];
    itemSpawner.innerHTML = `
        <div id="draggable-item" class="drag-item" draggable="true" data-type="${randomItem.type}">
            <span class="item-emoji">${randomItem.emoji}</span>
            <span class="item-label">${randomItem.name}</span>
        </div>
    `;

    const item = document.getElementById('draggable-item');
    item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', randomItem.type);
        item.style.opacity = '0.5';
    });

    item.addEventListener('dragend', () => {
        item.style.opacity = '1';
    });
}

function setupDragDrop() {
    bins.forEach(bin => {
        bin.addEventListener('dragover', (e) => {
            e.preventDefault();
            bin.classList.add('over');
        });

        bin.addEventListener('dragleave', () => {
            bin.classList.remove('over');
        });

        bin.addEventListener('drop', (e) => {
            e.preventDefault();
            bin.classList.remove('over');

            if (!gameActive) return;

            const itemType = e.dataTransfer.getData('text/plain');
            const binType = bin.getAttribute('data-accept');

            if (itemType === binType) {
                score += 10;
                scoreElement.textContent = score;
                playSound('success');
            } else {
                score = Math.max(0, score - 5);
                scoreElement.textContent = score;
                playSound('fail');
            }

            spawnItem(MISSIONS.find(m => m.id === currentLevel));
        });
    });
}

function playSound(type) {
    const effect = document.createElement('div');
    effect.className = `feedback-effect ${type}`;
    effect.textContent = type === 'success' ? '+10' : '-5';
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 1000);
}

function endGame(level) {
    gameActive = false;
    clearInterval(timerInterval);

    finalScoreElement.textContent = score;

    if (score >= 50) {
        resultTitle.textContent = "Mission Accomplished!";
        completedLevels.add(level);
        localStorage.setItem('sort4tmrw_levels', JSON.stringify([...completedLevels]));
        updateMissionUI();
    } else {
        resultTitle.textContent = "Mission Failed! Try again.";
    }

    overlay.classList.remove('hidden');

    if (completedLevels.size === 5) {
        resultTitle.textContent = "Eco-Legend Status Unlocked!";
    }
}

function generateCertificate() {
    const name = studentNameInput.value.trim() || "Environmental Champion";
    certName.textContent = name;

    // Total score calculation across all play if we wanted, but let's use the current best session
    certScore.textContent = score;
    certDate.textContent = "March 2, 2026";

    certTemplate.classList.remove('hidden');
    saveToLeaderboard(name, score);
    certTemplate.scrollIntoView({ behavior: 'smooth' });
}

function saveToLeaderboard(name, score) {
    let leaderboard = JSON.parse(localStorage.getItem('sort4tmrw_legends_list')) || [];
    leaderboard.push({ name, score, date: new Date().toISOString() });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 10);
    localStorage.setItem('sort4tmrw_legends_list', JSON.stringify(leaderboard));
    updateLeaderboard();
}

function updateLeaderboard() {
    const defaultScores = [
        { name: "Aryan Sharma", score: 120 },
        { name: "seema", score: 120 },
        { name: "Rohan Das", score: 110 },
        { name: "Priya Patel", score: 105 },
        { name: "Ankit Verma", score: 95 },
        { name: "Sneha Reddy", score: 90 }
    ];

    // Using a new key to force an update for the user
    let leaderboard = JSON.parse(localStorage.getItem('sort4tmrw_legends_list'));

    if (!leaderboard || leaderboard.length === 0) {
        leaderboard = defaultScores;
        localStorage.setItem('sort4tmrw_legends_list', JSON.stringify(leaderboard));
    }

    leaderboardBody.innerHTML = '';

    leaderboard.forEach((entry, index) => {
        const row = document.createElement('div');
        row.className = 'table-row';

        let badge = '🌱';
        if (index === 0) badge = '🏆';
        else if (index === 1) badge = '🥈';
        else if (index === 2) badge = '🥉';

        row.innerHTML = `
            <span>#${index + 1}</span>
            <span>${entry.name}</span>
            <span>${entry.score}</span>
            <span>${badge}</span>
        `;
        leaderboardBody.appendChild(row);
    });
}

// Start when content is loaded
document.addEventListener('DOMContentLoaded', init);
