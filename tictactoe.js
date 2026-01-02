// Game State Variables
let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let gameMode = ''; // 'player' or 'ai'
let playerSymbol = 'X';
let aiSymbol = 'O';
let aiDifficulty = 'medium';
let gameStats = {
    totalGames: 0,
    wins: 0,
    losses: 0,
    draws: 0
};
let gameHistory = [];

// Winning combinations
const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
];

// Initialize game
document.addEventListener('DOMContentLoaded', function() {
    loadGameData();
    updateStats();
    setupEventListeners();
});

function setupEventListeners() {
    // Game board clicks
    const cells = document.querySelectorAll('.cell');
    cells.forEach((cell, index) => {
        cell.addEventListener('click', () => handleCellClick(index));
    });
}

// Page Navigation
function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
    const targetPage = document.getElementById(pageId + '-page');
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Update stats when showing scoreboard
    if (pageId === 'scoreboard') {
        updateStats();
    }
    
    // Update history when showing history page
    if (pageId === 'history') {
        updateHistory();
    }
    
    // Update final stats on thanks page
    if (pageId === 'thanks') {
        document.getElementById('final-games').textContent = gameStats.totalGames;
    }
}

// Setup Functions
function selectSymbol(symbol) {
    playerSymbol = symbol;
    aiSymbol = symbol === 'X' ? 'O' : 'X';
    
    // Update UI
    document.querySelectorAll('.symbol-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('symbol-' + symbol.toLowerCase()).classList.add('selected');
    
    checkSetupComplete();
}

function selectMode(mode) {
    gameMode = mode;
    
    // Update UI
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('mode-' + mode).classList.add('selected');
    
    // Show/hide difficulty section
    const difficultySection = document.getElementById('difficulty-section');
    if (mode === 'ai') {
        difficultySection.style.display = 'block';
        if (!aiDifficulty) {
            selectDifficulty('medium');
        }
    } else {
        difficultySection.style.display = 'none';
        aiDifficulty = null;
    }
    
    checkSetupComplete();
}

function selectDifficulty(difficulty) {
    aiDifficulty = difficulty;
    
    // Update UI
    document.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('diff-' + difficulty).classList.add('selected');
    
    checkSetupComplete();
}

function checkSetupComplete() {
    const startBtn = document.getElementById('start-btn');
    const isComplete = playerSymbol && gameMode && (gameMode === 'player' || aiDifficulty);
    
    startBtn.disabled = !isComplete;
    if (isComplete) {
        startBtn.style.opacity = '1';
    }
}

function startGame() {
    // Reset game state
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    
    // Update game display
    updateGameDisplay();
    
    // Show game page
    showPage('game');
    
    // If AI goes first
    if (currentPlayer === aiSymbol && gameMode === 'ai') {
        setTimeout(() => {
            makeAIMove();
        }, 500);
    }
}

function updateGameDisplay() {
    // Update current player display
    const currentPlayerDisplay = document.getElementById('current-player-display');
    currentPlayerDisplay.textContent = currentPlayer === 'X' ? '❌' : '⭕';
    
    // Update game mode display
    const gameModeDisplay = document.getElementById('game-mode-display');
    if (gameMode === 'player') {
        gameModeDisplay.textContent = 'Player vs Player';
    } else {
        gameModeDisplay.textContent = `vs AI (${aiDifficulty.charAt(0).toUpperCase() + aiDifficulty.slice(1)})`;
    }
    
    // Update board
    const cells = document.querySelectorAll('.cell');
    cells.forEach((cell, index) => {
        cell.textContent = gameBoard[index] === 'X' ? '❌' : gameBoard[index] === 'O' ? '⭕' : '';
        cell.classList.toggle('taken', gameBoard[index] !== '');
    });
}

// Game Logic
function handleCellClick(index) {
    if (!gameActive || gameBoard[index] !== '' || (gameMode === 'ai' && currentPlayer === aiSymbol)) {
        return;
    }
    
    makeMove(index, currentPlayer);
    
    if (gameActive && gameMode === 'ai' && currentPlayer === aiSymbol) {
        setTimeout(() => {
            makeAIMove();
        }, 500);
    }
}

function makeMove(index, player) {
    gameBoard[index] = player;
    updateGameDisplay();
    
    if (checkWinner()) {
        endGame(player + ' wins!');
        return;
    }
    
    if (checkDraw()) {
        endGame('Draw!');
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateGameDisplay();
}

function checkWinner() {
    for (let combination of winningCombinations) {
        const [a, b, c] = combination;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            highlightWinningCells(combination);
            return true;
        }
    }
    return false;
}

function checkDraw() {
    return gameBoard.every(cell => cell !== '');
}

function highlightWinningCells(combination) {
    const cells = document.querySelectorAll('.cell');
    combination.forEach(index => {
        cells[index].classList.add('winning');
    });
}

function endGame(result) {
    gameActive = false;
    
    // Update stats
    gameStats.totalGames++;
    
    let gameResult = '';
    if (result.includes('wins')) {
        const winner = result.split(' ')[0];
        if (gameMode === 'player') {
            gameResult = `Player ${winner} wins`;
        } else {
            if (winner === playerSymbol) {
                gameStats.wins++;
                gameResult = 'You win!';
            } else {
                gameStats.losses++;
                gameResult = 'AI wins!';
            }
        }
    } else {
        gameStats.draws++;
        gameResult = 'Draw';
    }
    
    // Add to history
    const historyItem = {
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        mode: gameMode,
        result: gameResult,
        difficulty: aiDifficulty || 'N/A'
    };
    gameHistory.unshift(historyItem);
    
    // Keep only last 50 games
    if (gameHistory.length > 50) {
        gameHistory = gameHistory.slice(0, 50);
    }
    
    saveGameData();
    
    // Show modal
    setTimeout(() => {
        showResultModal(gameResult);
    }, 1000);
}

function showResultModal(result) {
    const modal = document.getElementById('game-result-modal');
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    
    title.textContent = result;
    
    if (result.includes('win')) {
        message.textContent = '🎉 Congratulations! Great game!';
    } else if (result.includes('Draw')) {
        message.textContent = '🤝 Good game! It was a close match!';
    } else {
        message.textContent = '💪 Don\'t give up! Try again!';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    document.getElementById('game-result-modal').classList.remove('show');
}

function resetGame() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    
    // Clear winning highlights
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('winning');
    });
    
    updateGameDisplay();
    
    // If AI goes first
    if (currentPlayer === aiSymbol && gameMode === 'ai') {
        setTimeout(() => {
            makeAIMove();
        }, 500);
    }
}

// AI Logic
function makeAIMove() {
    if (!gameActive) return;
    
    let move;
    switch (aiDifficulty) {
        case 'easy':
            move = getRandomMove();
            break;
        case 'medium':
            move = getMediumMove();
            break;
        case 'hard':
            move = getHardMove();
            break;
        default:
            move = getRandomMove();
    }
    
    if (move !== -1) {
        makeMove(move, aiSymbol);
    }
}

function getRandomMove() {
    const availableMoves = gameBoard.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
    return availableMoves.length > 0 ? availableMoves[Math.floor(Math.random() * availableMoves.length)] : -1;
}

function getMediumMove() {
    // Try to win
    let move = findWinningMove(aiSymbol);
    if (move !== -1) return move;
    
    // Try to block player
    move = findWinningMove(playerSymbol);
    if (move !== -1) return move;
    
    // Take center if available
    if (gameBoard[4] === '') return 4;
    
    // Take random corner
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(corner => gameBoard[corner] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    
    // Take any available move
    return getRandomMove();
}

function getHardMove() {
    return minimax(gameBoard, aiSymbol).index;
}

function findWinningMove(player) {
    for (let combination of winningCombinations) {
        const [a, b, c] = combination;
        const cells = [gameBoard[a], gameBoard[b], gameBoard[c]];
        
        if (cells.filter(cell => cell === player).length === 2 && cells.includes('')) {
            return combination[cells.indexOf('')];
        }
    }
    return -1;
}

function minimax(board, player) {
    const availableMoves = board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
    
    // Check terminal states
    if (checkWinnerForBoard(board, playerSymbol)) {
        return { score: -10 };
    }
    if (checkWinnerForBoard(board, aiSymbol)) {
        return { score: 10 };
    }
    if (availableMoves.length === 0) {
        return { score: 0 };
    }
    
    const moves = [];
    
    for (let move of availableMoves) {
        const newBoard = [...board];
        newBoard[move] = player;
        
        const result = minimax(newBoard, player === aiSymbol ? playerSymbol : aiSymbol);
        moves.push({
            index: move,
            score: result.score
        });
    }
    
    let bestMove;
    if (player === aiSymbol) {
        let bestScore = -Infinity;
        for (let move of moves) {
            if (move.score > bestScore) {
                bestScore = move.score;
                bestMove = move;
            }
        }
    } else {
        let bestScore = Infinity;
        for (let move of moves) {
            if (move.score < bestScore) {
                bestScore = move.score;
                bestMove = move;
            }
        }
    }
    
    return bestMove;
}

function checkWinnerForBoard(board, player) {
    for (let combination of winningCombinations) {
        const [a, b, c] = combination;
        if (board[a] === player && board[b] === player && board[c] === player) {
            return true;
        }
    }
    return false;
}

// Stats and History Functions
function updateStats() {
    document.getElementById('total-games').textContent = gameStats.totalGames;
    document.getElementById('wins').textContent = gameStats.wins;
    document.getElementById('losses').textContent = gameStats.losses;
    document.getElementById('draws').textContent = gameStats.draws;
    
    updateRecentResults();
}

function updateRecentResults() {
    const recentResultsContainer = document.getElementById('recent-results');
    
    if (gameHistory.length === 0) {
        recentResultsContainer.innerHTML = '<p class="no-games">No games played yet!</p>';
        return;
    }
    
    const recentGames = gameHistory.slice(0, 5);
    recentResultsContainer.innerHTML = '';
    
    recentGames.forEach(game => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        resultItem.innerHTML = `
            <span>${game.result}</span>
            <span>${game.date}</span>
        `;
        recentResultsContainer.appendChild(resultItem);
    });
}

function updateHistory() {
    const historyList = document.getElementById('history-list');
    
    if (gameHistory.length === 0) {
        historyList.innerHTML = '<p class="no-history">No match history available!</p>';
        return;
    }
    
    historyList.innerHTML = '';
    gameHistory.forEach(game => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.setAttribute('data-mode', game.mode);
        
        let resultClass = 'draw';
        if (game.result.includes('You win') || game.result.includes('Player X wins') || game.result.includes('Player O wins')) {
            resultClass = 'win';
        } else if (game.result.includes('AI wins')) {
            resultClass = 'lose';
        }
        
        historyItem.innerHTML = `
            <div class="history-header">
                <span>${game.date} - ${game.time}</span>
                <span class="history-result ${resultClass}">${game.result}</span>
            </div>
            <div class="history-details">
                Mode: ${game.mode === 'player' ? 'Player vs Player' : 'Player vs AI'}
                ${game.difficulty !== 'N/A' ? ` (${game.difficulty})` : ''}
            </div>
        `;
        historyList.appendChild(historyItem);
    });
}

function filterHistory(filter) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    
    const historyItems = document.querySelectorAll('.history-item');
    historyItems.forEach(item => {
        if (filter === 'all' || item.getAttribute('data-mode') === filter) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Data Persistence
function saveGameData() {
    const gameData = {
        stats: gameStats,
        history: gameHistory
    };
    
    // In a real environment, you would use localStorage here
    // For this demo, we'll just keep it in memory
    window.gameData = gameData;
}

function loadGameData() {
    // In a real environment, you would load from localStorage here
    // For this demo, we'll initialize with default values
    if (window.gameData) {
        gameStats = window.gameData.stats || gameStats;
        gameHistory = window.gameData.history || gameHistory;
    }
}

// Utility Functions
function addClickAnimation(element) {
    element.style.transform = 'scale(0.95)';
    setTimeout(() => {
        element.style.transform = 'scale(1)';
    }, 100);
}

// Add click animations to buttons
document.addEventListener('click', function(e) {
    if (e.target.tagName === 'BUTTON') {
        addClickAnimation(e.target);
    }
});

// Keyboard support
document.addEventListener('keydown', function(e) {
    if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key) - 1;
        if (document.getElementById('game-page').classList.contains('active')) {
            handleCellClick(index);
        }
    }
});

// Initialize welcome page
showPage('welcome');