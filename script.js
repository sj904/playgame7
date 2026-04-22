// 五子棋游戏核心逻辑
class GomokuGame {
    constructor() {
        this.boardSize = 15; // 15x15棋盘
        this.cellSize = 40; // 每个格子的大小
        this.margin = 20; // 棋盘边距
        this.board = []; // 棋盘数据
        this.currentPlayer = 'black'; // 当前玩家
        this.gameMode = 'pvp'; // 游戏模式：pvp(双人对战) 或 pve(人机对战)
        this.playerColor = 'black'; // 玩家选择的颜色（人机模式下）
        this.gameOver = false; // 游戏是否结束
        this.isRollingDice = false; // 是否正在掷骰子
        this.diceResult = null; // 骰子结果
        this.firstPlayer = null; // 先手玩家
        
        this.init();
    }
    
    // 初始化游戏
    init() {
        this.setupEventListeners();
        this.initBoard();
    }
    
    // 设置事件监听器
    setupEventListeners() {
        // 游戏模式选择
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectGameMode(btn.dataset.mode);
            });
        });
        
        // 棋子颜色选择
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectColor(btn.dataset.color);
            });
        });
        
        // 开始游戏按钮
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        // 掷骰子按钮
        document.getElementById('roll-dice-btn').addEventListener('click', () => {
            this.rollDice();
        });
        
        // 继续游戏按钮
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.continueAfterDice();
        });
        
        // 重新开始按钮
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        // 返回设置按钮
        document.getElementById('back-btn').addEventListener('click', () => {
            this.backToSettings();
        });
        
        // 再来一局按钮（弹窗）
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.playAgain();
        });
        
        // 返回设置按钮（弹窗）
        document.getElementById('back-to-settings-btn').addEventListener('click', () => {
            this.backToSettingsFromModal();
        });
        
        // 棋盘点击事件
        document.getElementById('board').addEventListener('click', (e) => {
            this.handleBoardClick(e);
        });
    }
    
    // 初始化棋盘数据
    initBoard() {
        this.board = [];
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j] = 0; // 0:空, 1:黑棋, 2:白棋
            }
        }
        this.currentPlayer = 'black';
        this.gameOver = false;
    }
    
    // 选择游戏模式
    selectGameMode(mode) {
        this.gameMode = mode;
        
        // 更新按钮状态
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        // 显示/隐藏颜色选择
        const colorSelection = document.getElementById('color-selection');
        if (mode === 'pve') {
            colorSelection.classList.remove('hidden');
        } else {
            colorSelection.classList.add('hidden');
        }
    }
    
    // 选择棋子颜色
    selectColor(color) {
        this.playerColor = color;
        
        // 更新按钮状态
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === color);
        });
    }
    
    // 开始游戏（显示掷骰子界面）
    startGame() {
        // 隐藏设置界面，显示骰子界面
        document.getElementById('settings').classList.add('hidden');
        document.getElementById('dice-container').classList.remove('hidden');
        
        // 重置骰子状态
        this.isRollingDice = false;
        this.diceResult = null;
        document.getElementById('dice-result').textContent = '';
        document.getElementById('roll-dice-btn').classList.remove('hidden');
        document.getElementById('continue-btn').classList.add('hidden');
    }
    
    // 掷骰子
    rollDice() {
        if (this.isRollingDice) return;
        
        this.isRollingDice = true;
        const dice = document.getElementById('dice');
        const diceResult = document.getElementById('dice-result');
        
        // 添加滚动动画
        dice.classList.add('rolling');
        
        // 随机生成骰子点数 (1-6)
        const result = Math.floor(Math.random() * 6) + 1;
        this.diceResult = result;
        
        // 确定先手
        if (result % 2 === 1) {
            // 奇数：黑棋先手
            this.firstPlayer = 'black';
            this.currentPlayer = 'black';
        } else {
            // 偶数：白棋先手
            this.firstPlayer = 'white';
            this.currentPlayer = 'white';
        }
        
        // 动画结束后显示结果
        setTimeout(() => {
            dice.classList.remove('rolling');
            
            let resultText = `掷出了 ${result} 点！`;
            if (this.gameMode === 'pvp') {
                resultText += ` ${this.firstPlayer === 'black' ? '黑棋' : '白棋'}先手`;
            } else {
                if (this.firstPlayer === this.playerColor) {
                    resultText += ' 你先手！';
                } else {
                    resultText += ' 电脑先手！';
                }
            }
            
            diceResult.textContent = resultText;
            document.getElementById('roll-dice-btn').classList.add('hidden');
            document.getElementById('continue-btn').classList.remove('hidden');
            this.isRollingDice = false;
        }, 1000);
    }
    
    // 掷骰子后继续游戏
    continueAfterDice() {
        // 隐藏骰子界面，显示游戏界面
        document.getElementById('dice-container').classList.add('hidden');
        document.getElementById('game-container').classList.remove('hidden');
        
        // 初始化棋盘
        this.initBoard();
        
        // 更新玩家名称显示
        this.updatePlayerNames();
        
        // 更新当前玩家显示
        this.updateCurrentPlayerDisplay();
        
        // 绘制棋盘
        this.drawBoard();
        
        // 如果是人机模式且电脑先手，让电脑走第一步
        if (this.gameMode === 'pve' && this.firstPlayer !== this.playerColor) {
            setTimeout(() => {
                this.computerMove();
            }, 500);
        }
    }
    
    // 更新玩家名称显示
    updatePlayerNames() {
        const blackPlayerName = document.getElementById('black-player-name');
        const whitePlayerName = document.getElementById('white-player-name');
        
        if (this.gameMode === 'pvp') {
            blackPlayerName.textContent = '黑棋';
            whitePlayerName.textContent = '白棋';
        } else {
            if (this.playerColor === 'black') {
                blackPlayerName.textContent = '你（黑棋）';
                whitePlayerName.textContent = '电脑（白棋）';
            } else {
                blackPlayerName.textContent = '电脑（黑棋）';
                whitePlayerName.textContent = '你（白棋）';
            }
        }
    }
    
    // 更新当前玩家显示
    updateCurrentPlayerDisplay() {
        const blackInfo = document.getElementById('player-black-info');
        const whiteInfo = document.getElementById('player-white-info');
        const turnText = document.getElementById('turn-text');
        
        blackInfo.classList.toggle('current-player', this.currentPlayer === 'black');
        whiteInfo.classList.toggle('current-player', this.currentPlayer === 'white');
        
        let playerText = this.currentPlayer === 'black' ? '黑棋' : '白棋';
        if (this.gameMode === 'pve') {
            if (this.currentPlayer === this.playerColor) {
                playerText = '你的回合';
            } else {
                playerText = '电脑回合';
            }
        }
        
        turnText.textContent = `当前回合：${playerText}`;
    }
    
    // 绘制棋盘
    drawBoard() {
        const canvas = document.getElementById('board');
        const ctx = canvas.getContext('2d');
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制棋盘背景
        ctx.fillStyle = '#e8b88a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格线
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < this.boardSize; i++) {
            // 横线
            ctx.beginPath();
            ctx.moveTo(this.margin, this.margin + i * this.cellSize);
            ctx.lineTo(this.margin + (this.boardSize - 1) * this.cellSize, this.margin + i * this.cellSize);
            ctx.stroke();
            
            // 竖线
            ctx.beginPath();
            ctx.moveTo(this.margin + i * this.cellSize, this.margin);
            ctx.lineTo(this.margin + i * this.cellSize, this.margin + (this.boardSize - 1) * this.cellSize);
            ctx.stroke();
        }
        
        // 绘制天元和星位
        const starPositions = [
            {x: 3, y: 3}, {x: 3, y: 7}, {x: 3, y: 11},
            {x: 7, y: 3}, {x: 7, y: 7}, {x: 7, y: 11},
            {x: 11, y: 3}, {x: 11, y: 7}, {x: 11, y: 11}
        ];
        
        ctx.fillStyle = '#8b4513';
        starPositions.forEach(pos => {
            ctx.beginPath();
            ctx.arc(
                this.margin + pos.x * this.cellSize,
                this.margin + pos.y * this.cellSize,
                4,
                0,
                Math.PI * 2
            );
            ctx.fill();
        });
        
        // 绘制棋子
        this.drawPieces();
    }
    
    // 绘制棋子
    drawPieces() {
        const canvas = document.getElementById('board');
        const ctx = canvas.getContext('2d');
        const pieceRadius = this.cellSize / 2 - 2;
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] !== 0) {
                    const x = this.margin + j * this.cellSize;
                    const y = this.margin + i * this.cellSize;
                    
                    // 绘制棋子阴影
                    ctx.shadowBlur = 5;
                    ctx.shadowOffsetX = 2;
                    ctx.shadowOffsetY = 2;
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
                    
                    // 绘制棋子
                    const gradient = ctx.createRadialGradient(
                        x - 5, y - 5, 0,
                        x, y, pieceRadius
                    );
                    
                    if (this.board[i][j] === 1) {
                        // 黑棋
                        gradient.addColorStop(0, '#666');
                        gradient.addColorStop(1, '#000');
                    } else {
                        // 白棋
                        gradient.addColorStop(0, '#fff');
                        gradient.addColorStop(1, '#ddd');
                    }
                    
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(x, y, pieceRadius, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // 重置阴影
                    ctx.shadowBlur = 0;
                    ctx.shadowOffsetX = 0;
                    ctx.shadowOffsetY = 0;
                }
            }
        }
    }
    
    // 处理棋盘点击
    handleBoardClick(e) {
        if (this.gameOver) return;
        
        // 人机模式下，如果不是玩家回合，不允许操作
        if (this.gameMode === 'pve' && this.currentPlayer !== this.playerColor) {
            return;
        }
        
        const canvas = document.getElementById('board');
        const rect = canvas.getBoundingClientRect();
        
        // 计算点击位置的棋盘坐标
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 转换为棋盘索引
        const col = Math.round((x - this.margin) / this.cellSize);
        const row = Math.round((y - this.margin) / this.cellSize);
        
        // 检查是否在有效范围内
        if (row < 0 || row >= this.boardSize || col < 0 || col >= this.boardSize) {
            return;
        }
        
        // 检查该位置是否已有棋子
        if (this.board[row][col] !== 0) {
            return;
        }
        
        // 落子
        this.placePiece(row, col);
    }
    
    // 落子
    placePiece(row, col) {
        // 在棋盘上放置棋子
        this.board[row][col] = this.currentPlayer === 'black' ? 1 : 2;
        
        // 重绘棋盘
        this.drawBoard();
        
        // 检查胜负
        if (this.checkWin(row, col)) {
            this.gameOver = true;
            setTimeout(() => {
                this.showWinModal();
            }, 500);
            return;
        }
        
        // 切换玩家
        this.switchPlayer();
    }
    
    // 切换玩家
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
        this.updateCurrentPlayerDisplay();
        
        // 如果是人机模式且当前是电脑回合，让电脑落子
        if (this.gameMode === 'pve' && this.currentPlayer !== this.playerColor && !this.gameOver) {
            setTimeout(() => {
                this.computerMove();
            }, 800);
        }
    }
    
    // 检查胜负
    checkWin(row, col) {
        const player = this.board[row][col];
        
        // 检查四个方向：横、竖、左斜、右斜
        const directions = [
            [0, 1],  // 水平
            [1, 0],  // 垂直
            [1, 1],  // 右下斜
            [1, -1]  // 左下斜
        ];
        
        for (const [dx, dy] of directions) {
            let count = 1;
            
            // 向一个方向计数
            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                
                if (newRow >= 0 && newRow < this.boardSize &&
                    newCol >= 0 && newCol < this.boardSize &&
                    this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            // 向相反方向计数
            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                
                if (newRow >= 0 && newRow < this.boardSize &&
                    newCol >= 0 && newCol < this.boardSize &&
                    this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            // 检查是否达到5子
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }
    
    // 电脑落子（AI逻辑）
    computerMove() {
        if (this.gameOver) return;
        
        const computerPlayer = this.playerColor === 'black' ? 2 : 1;
        const humanPlayer = this.playerColor === 'black' ? 1 : 2;
        
        let bestMove = this.findBestMove(computerPlayer, humanPlayer);
        
        if (bestMove) {
            this.placePiece(bestMove.row, bestMove.col);
        }
    }
    
    // 寻找最佳落子位置
    findBestMove(computerPlayer, humanPlayer) {
        let maxScore = -Infinity;
        let bestMove = null;
        
        // 评估所有空位
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 0) {
                    // 评估该位置的分数
                    const score = this.evaluatePosition(i, j, computerPlayer, humanPlayer);
                    
                    // 选择分数最高的位置
                    if (score > maxScore) {
                        maxScore = score;
                        bestMove = { row: i, col: j };
                    } else if (score === maxScore && Math.random() > 0.5) {
                        // 分数相同随机选择，增加游戏多样性
                        bestMove = { row: i, col: j };
                    }
                }
            }
        }
        
        return bestMove;
    }
    
    // 评估位置分数
    evaluatePosition(row, col, computerPlayer, humanPlayer) {
        let score = 0;
        
        // 检查四个方向
        const directions = [
            [0, 1],  // 水平
            [1, 0],  // 垂直
            [1, 1],  // 右下斜
            [1, -1]  // 左下斜
        ];
        
        // 评估进攻分数（电脑自己）
        for (const [dx, dy] of directions) {
            const attackScore = this.evaluateDirection(row, col, dx, dy, computerPlayer, humanPlayer);
            score += attackScore * 1.5; // 进攻权重稍高
        }
        
        // 评估防守分数（阻止人类）
        for (const [dx, dy] of directions) {
            const defenseScore = this.evaluateDirection(row, col, dx, dy, humanPlayer, computerPlayer);
            score += defenseScore;
        }
        
        // 位置权重（中心位置更有价值）
        const centerX = Math.floor(this.boardSize / 2);
        const centerY = Math.floor(this.boardSize / 2);
        const distanceFromCenter = Math.abs(row - centerX) + Math.abs(col - centerY);
        score += (this.boardSize - distanceFromCenter) * 2;
        
        return score;
    }
    
    // 评估单个方向
    evaluateDirection(row, col, dx, dy, targetPlayer, opponentPlayer) {
        let score = 0;
        let consecutiveCount = 0;
        let blockCount = 0;
        let emptySpaces = 0;
        
        // 向一个方向检查
        for (let i = 1; i < 5; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            
            if (newRow >= 0 && newRow < this.boardSize &&
                newCol >= 0 && newCol < this.boardSize) {
                if (this.board[newRow][newCol] === targetPlayer) {
                    consecutiveCount++;
                } else if (this.board[newRow][newCol] === 0) {
                    emptySpaces++;
                    break;
                } else {
                    // 遇到对手棋子
                    blockCount++;
                    break;
                }
            } else {
                // 超出边界
                blockCount++;
                break;
            }
        }
        
        // 向相反方向检查
        for (let i = 1; i < 5; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            
            if (newRow >= 0 && newRow < this.boardSize &&
                newCol >= 0 && newCol < this.boardSize) {
                if (this.board[newRow][newCol] === targetPlayer) {
                    consecutiveCount++;
                } else if (this.board[newRow][newCol] === 0) {
                    emptySpaces++;
                    break;
                } else {
                    // 遇到对手棋子
                    blockCount++;
                    break;
                }
            } else {
                // 超出边界
                blockCount++;
                break;
            }
        }
        
        // 根据连子数和被封锁情况打分
        if (consecutiveCount >= 4) {
            score = 100000; // 五连，必胜
        } else if (consecutiveCount === 3) {
            if (blockCount === 0) {
                score = 10000; // 活四
            } else if (blockCount === 1) {
                score = 1000; // 冲四
            }
        } else if (consecutiveCount === 2) {
            if (blockCount === 0) {
                score = 500; // 活三
            } else if (blockCount === 1) {
                score = 100; // 冲三
            }
        } else if (consecutiveCount === 1) {
            if (blockCount === 0) {
                score = 50; // 活二
            } else if (blockCount === 1) {
                score = 10; // 冲二
            }
        }
        
        return score;
    }
    
    // 显示胜利弹窗
    showWinModal() {
        const modal = document.getElementById('win-modal');
        const winMessage = document.getElementById('win-message');
        
        let winnerText = '';
        if (this.gameMode === 'pvp') {
            winnerText = this.currentPlayer === 'black' ? '黑棋' : '白棋';
        } else {
            if (this.currentPlayer === this.playerColor) {
                winnerText = '你';
            } else {
                winnerText = '电脑';
            }
        }
        
        winMessage.textContent = `${winnerText}获胜！`;
        modal.classList.remove('hidden');
    }
    
    // 重新开始游戏
    restartGame() {
        // 重置游戏状态
        this.initBoard();
        
        // 重新确定先手（保持原来的先手）
        this.currentPlayer = this.firstPlayer;
        
        // 更新显示
        this.updateCurrentPlayerDisplay();
        
        // 重绘棋盘
        this.drawBoard();
        
        // 如果是人机模式且电脑先手，让电脑走第一步
        if (this.gameMode === 'pve' && this.firstPlayer !== this.playerColor) {
            setTimeout(() => {
                this.computerMove();
            }, 500);
        }
    }
    
    // 再来一局（从弹窗）
    playAgain() {
        document.getElementById('win-modal').classList.add('hidden');
        this.restartGame();
    }
    
    // 返回设置
    backToSettings() {
        // 隐藏游戏界面，显示设置界面
        document.getElementById('game-container').classList.add('hidden');
        document.getElementById('settings').classList.remove('hidden');
        
        // 重置游戏状态
        this.initBoard();
    }
    
    // 从弹窗返回设置
    backToSettingsFromModal() {
        document.getElementById('win-modal').classList.add('hidden');
        this.backToSettings();
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new GomokuGame();
});
