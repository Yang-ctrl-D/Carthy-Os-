// ==========================================
// 1. 系统核心逻辑 (开机与窗口管理)
// ==========================================
window.onload = () => {
    const bootScreen = document.getElementById('boot-screen');
    const desktop = document.getElementById('desktop');
    const progressBar = document.getElementById('boot-progress');
    const bootStatus = document.getElementById('boot-status');

    let progress = 0;
    const bootInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 15); // 随机加载速度
        if (progress >= 100) {
            progress = 100;
            clearInterval(bootInterval);
            bootStatus.innerText = "加载完成，正在进入桌面...";
            setTimeout(() => {
                bootScreen.style.opacity = '0';
                setTimeout(() => {
                    bootScreen.classList.add('hidden');
                    desktop.classList.remove('hidden');
                    initSystem();
                }, 1000);
            }, 500);
        }
        progressBar.style.width = progress + '%';
    }, 200);

    // 更新时钟
    setInterval(() => {
        document.getElementById('clock').innerText = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }, 1000);
};

function openApp(appId) { document.getElementById(appId).classList.remove('hidden'); }
function closeApp(appId) { document.getElementById(appId).classList.add('hidden'); }

function initSystem() {
    initSnake();
    init2048();
    initBreakout();
}

// ==========================================
// 2. 游戏一：贪吃蛇 (Snake)
// ==========================================
function initSnake() {
    const canvas = document.getElementById('snakeCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('snake-score');
    
    let box = 20, snake = [{x: 10*box, y: 10*box}], food = {x: 15*box, y: 15*box}, dx = 0, dy = 0, score = 0, gameLoop;

    document.addEventListener('keydown', e => {
        if(e.key === 'ArrowLeft' && dx == 0) { dx = -box; dy = 0; }
        else if(e.key === 'ArrowUp' && dy == 0) { dy = -box; dx = 0; }
        else if(e.key === 'ArrowRight' && dx == 0) { dx = box; dy = 0; }
        else if(e.key === 'ArrowDown' && dy == 0) { dy = box; dx = 0; }
    });

    function draw() {
        ctx.fillStyle = "black"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 画食物
        ctx.fillStyle = "red"; ctx.fillRect(food.x, food.y, box, box);
        
        // 画蛇
        for(let i=0; i<snake.length; i++) {
            ctx.fillStyle = i == 0 ? "lightgreen" : "green";
            ctx.fillRect(snake[i].x, snake[i].y, box, box);
            ctx.strokeStyle = "darkgreen"; ctx.strokeRect(snake[i].x, snake[i].y, box, box);
        }

        // 移动
        let snakeX = snake[0].x + dx; let snakeY = snake[0].y + dy;
        if(snakeX < 0) snakeX = canvas.width - box; if(snakeX >= canvas.width) snakeX = 0;
        if(snakeY < 0) snakeY = canvas.height - box; if(snakeY >= canvas.height) snakeY = 0;
        
        // 吃食物
        if(snakeX == food.x && snakeY == food.y) {
            score += 10; scoreEl.innerText = score;
            food = {x: Math.floor(Math.random()*(canvas.width/box))*box, y: Math.floor(Math.random()*(canvas.height/box))*box};
        } else { snake.pop(); }

        // 撞自己
        for(let i=1; i<snake.length; i++) {
            if(snake[i].x == snakeX && snake[i].y == snakeY) {
                clearInterval(gameLoop); alert("游戏结束！得分: " + score);
                snake = [{x: 10*box, y: 10*box}]; dx = 0; dy = 0; score = 0; scoreEl.innerText = 0;
                gameLoop = setInterval(draw, 100); return;
            }
        }

        snake.unshift({x: snakeX, y: snakeY});
    }
    gameLoop = setInterval(draw, 100);
}

// ==========================================
// 3. 游戏二：2048
// ==========================================
function init2048() {
    const grid = document.getElementById('grid-2048');
    const scoreEl = document.getElementById('score-2048');
    let board = Array(4).fill().map(() => Array(4).fill(0));
    let score = 0;

    // 初始化网格DOM
    for(let i=0; i<16; i++) {
        const tile = document.createElement('div');
        tile.className = 'tile'; tile.id = 'tile-' + i;
        grid.appendChild(tile);
    }

    function addRandomTile() {
        let empty = [];
        for(let r=0; r<4; r++) for(let c=0; c<4; c++) if(board[r][c] === 0) empty.push({r, c});
        if(empty.length > 0) {
            let cell = empty[Math.floor(Math.random() * empty.length)];
            board[cell.r][cell.c] = Math.random() < 0.9 ? 2 : 4;
        }
        updateUI();
    }

    function updateUI() {
        for(let r=0; r<4; r++) {
            for(let c=0; c<4; c++) {
                const tile = document.getElementById('tile-' + (r*4+c));
                const val = board[r][c];
                tile.innerText = val > 0 ? val : '';
                tile.className = 'tile ' + (val > 0 ? 'tile-' + val : '');
            }
        }
        scoreEl.innerText = score;
    }

    function slide(row) {
        let arr = row.filter(val => val);
        for(let i=0; i<arr.length-1; i++) {
            if(arr[i] === arr[i+1]) { arr[i] *= 2; score += arr[i]; arr.splice(i+1, 1); }
        }
        while(arr.length < 4) arr.push(0);
        return arr;
    }

    function moveLeft() {
        let changed = false;
        for(let r=0; r<4; r++) {
            let newRow = slide(board[r]);
            if(newRow.join(',') !== board[r].join(',')) changed = true;
            board[r] = newRow;
        }
        if(changed) addRandomTile();
    }

    function moveRight() {
        let changed = false;
        for(let r=0; r<4; r++) {
            let row = board[r].reverse();
            let newRow = slide(row).reverse();
            if(newRow.join(',') !== board[r].join(',')) changed = true;
            board[r] = newRow;
        }
        if(changed) addRandomTile();
    }

    function moveUp() {
        let changed = false;
        for(let c=0; c<4; c++) {
            let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
            let newCol = slide(col);
            if(newCol.join(',') !== col.join(',')) changed = true;
            for(let r=0; r<4; r++) board[r][c] = newCol[r];
        }
        if(changed) addRandomTile();
    }

    function moveDown() {
        let changed = false;
        for(let c=0; c<4; c++) {
            let col = [board[3][c], board[2][c], board[1][c], board[0][c]];
            let newCol = slide(col).reverse();
            if(newCol.join(',') !== [board[0][c], board[1][c], board[2][c], board[3][c]].join(',')) changed = true;
            for(let r=0; r<4; r++) board[r][c] = newCol[r];
        }
        if(changed) addRandomTile();
    }

    document.addEventListener('keydown', e => {
        if(document.getElementById('game-2048').classList.contains('hidden')) return;
        if(e.key === 'ArrowLeft') moveLeft();
        else if(e.key === 'ArrowRight') moveRight();
        else if(e.key === 'ArrowUp') moveUp();
        else if(e.key === 'ArrowDown') moveDown();
    });

    addRandomTile(); addRandomTile();
}

// ==========================================
// 4. 游戏三：打砖块 (Breakout)
// ==========================================
function initBreakout() {
    const canvas = document.getElementById('breakoutCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('breakout-score');

    let ball = {x: canvas.width/2, y: canvas.height-30, dx: 2, dy: -2, radius: 8};
    let paddle = {width: 80, height: 10, x: canvas.width/2 - 40};
    let bricks = [];
    let score = 0;

    // 生成砖块
    for(let c=0; c<5; c++) {
        bricks[c] = [];
        for(let r=0; r<8; r++) {
            bricks[c][r] = {x: 0, y: 0, status: 1};
        }
    }

    document.addEventListener('mousemove', e => {
        if(document.getElementById('breakout-game').classList.contains('hidden')) return;
        let rect = canvas.getBoundingClientRect();
        paddle.x = e.clientX - rect

---
主回答的JS代码结尾被截断，需要我帮你把剩余的完整代码补充出来，或者提供可以直接运行的完整文件吗？
[[inline_action_reply_1]]
