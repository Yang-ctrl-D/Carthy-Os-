// ==========================================
// 0. 屏幕方向与全屏控制
// ==========================================
document.addEventListener('click', () => {
    // 尝试锁定横屏 (主要针对移动端)
    if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(err => console.log('屏幕方向锁定失败:', err));
    }
    
    // 尝试全屏 (主要针对PC端)
    if (!document.fullscreenElement && window.innerWidth > 800) {
        document.documentElement.requestFullscreen().catch(err => console.log('全屏请求失败:', err));
    }
});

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
        progress += Math.floor(Math.random() * 15); 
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
        if(document.getElementById('snake-game').classList.contains('hidden')) return;
        if(e.key === 'ArrowLeft' && dx == 0) { dx = -box; dy = 0; }
        else if(e.key === 'ArrowUp' && dy == 0) { dy = -box; dx = 0; }
        else if(e.key === 'ArrowRight' && dx == 0) { dx = box; dy = 0; }
        else if(e.key === 'ArrowDown' && dy == 0) { dy = box; dx = 0; }
    });

    function draw() {
        ctx.fillStyle = "black"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "red"; ctx.fillRect(food.x, food.y, box, box);
        
        for(let i=0; i<snake.length; i++) {
            ctx.fillStyle = i == 0 ? "lightgreen" : "green";
            ctx.fillRect(snake[i].x, snake[i].y, box, box);
            ctx.strokeStyle = "darkgreen"; ctx.strokeRect(snake[i].x, snake[i].y, box, box);
        }

        let snakeX = snake[0].x + dx; let snakeY = snake[0].y + dy;
        if(snakeX < 0) snakeX = canvas.width - box; if(snakeX >= canvas.width) snakeX = 0;
        if(snakeY < 0) snakeY = canvas.height - box; if(snakeY >= canvas.height) snakeY = 0;
        
        if(snakeX == food.x && snakeY == food.y) {
            score += 10; scoreEl.innerText = score;
            food = {x: Math.floor(Math.random()*(canvas.width/box))*box, y: Math.floor(Math.random()*(canvas.height/box))*box};
        } else { snake.pop(); }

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
// 3. 游戏二：2048 (完整版)
// ==========================================
function init2048() {
    const grid = document.getElementById('grid-2048');
    const scoreEl = document.getElementById('score-2048');
    let board = Array(4).fill().map(() => Array(4).fill(0));
    let score = 0;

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
            let row = board[r].slice().reverse();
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

    addRandomTile();
    addRandomTile();
}

// ==========================================
// 4. 游戏三：打砖块 (Breakout)
// ==========================================
function initBreakout() {
    const canvas = document.getElementById('breakoutCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('breakout-score');

    // 挡板属性
    const paddleHeight = 10;
    const paddleWidth = 75;
    let paddleX = (canvas.width - paddleWidth) / 2;

    // 小球属性
    let x = canvas.width / 2;
    let y = canvas.height - 30;
    let dx = 4;
    let dy = -4;
    const ballRadius = 10;

    // 砖块属性
    const brickRowCount = 5;
    const brickColumnCount = 5;
    const brickWidth = 60;
    const brickHeight = 20;
    const brickPadding = 10;
    const brickOffsetTop = 50;
    const brickOffsetLeft = 30;

    let bricks = [];
    for(let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for(let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = { x: 0, y: 0, status: 1 };
        }
    }

    let score = 0;
    let rightPressed = false;
    let leftPressed = false;

    // 键盘控制
    document.addEventListener('keydown', e => {
        if(document.getElementById('breakout-game').classList.contains('hidden')) return;
        if(e.key === 'ArrowRight') rightPressed = true;
        else if(e.key === 'ArrowLeft') leftPressed = true;
    });
    document.addEventListener('keyup', e => {
        if(e.key === 'ArrowRight') rightPressed = false;
        else if(e.key === 'ArrowLeft') leftPressed = false;
    });

    // 鼠标控制
    canvas.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        paddleX = e.clientX - rect.left - paddleWidth / 2;
        // 限制挡板不出界
        if(paddleX < 0) paddleX = 0;
        if(paddleX + paddleWidth > canvas.width) paddleX = canvas.width - paddleWidth;
    });

    // 碰撞检测
    function collisionDetection() {
        for(let c = 0; c < brickColumnCount; c++) {
            for(let r = 0; r < brickRowCount; r++) {
                let b = bricks[c][r];
                if(b.status == 1) {
                    if(x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                        dy = -dy;
                        b.status = 0;
                        score += 10;
                        scoreEl.innerText = score;
                        
                        // 检查是否通关
                        if(score == brickRowCount * brickColumnCount * 10) {
                            alert("恭喜你，全部通关！");
                            resetGame();
                        }
                    }
                }
            }
        }
    }

    function drawBall() {
        ctx.beginPath();
        ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.closePath();
    }

    function drawPaddle() {
        ctx.beginPath();
        ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
        ctx.fillStyle = "#f87171";
        ctx.fill();
        ctx.closePath();
    }

    function drawBricks() {
        for(let c = 0; c < brickColumnCount; c++) {
            for(let r = 0; r < brickRowCount; r++) {
                if(bricks[c][r].status == 1) {
                    let brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                    let brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                    bricks[c][r].x = brickX;
                    bricks[c][r].y = brickY;
                    ctx.beginPath();
                    ctx.rect(brickX, brickY, brickWidth, brickHeight);
                    ctx.fillStyle = "#4ade80";
                    ctx.fill();
                    ctx.closePath();
                }
            }
        }
    }

    function resetGame() {
        x = canvas.width / 2;
        y = canvas.height - 30;
        dx = 4;
        dy = -4;
        score = 0;
        scoreEl.innerText = score;
        for(let c = 0; c < brickColumnCount; c++) {
            for(let r = 0; r < brickRowCount; r++) {
                bricks[c][r].status = 1;
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawBricks();
        drawBall();
        drawPaddle();
        collisionDetection();

        // 键盘移动逻辑
        if(rightPressed && paddleX < canvas.width - paddleWidth) {
            paddleX += 7;
        } else if(leftPressed && paddleX > 0) {
            paddleX -= 7;
        }

        // 墙壁碰撞
        if(x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
            dx = -dx;
        }
        if(y + dy < ballRadius) {
            dy = -dy;
        } else if(y + dy > canvas.height - ballRadius) {
            // 挡板碰撞
            if(x > paddleX && x < paddleX + paddleWidth) {
                dy = -dy;
                // 增加一点击球角度的随机性
                dx = (Math.random() - 0.5) * 8; 
            } else {
                alert("游戏结束！得分: " + score);
                resetGame();
            }
        }

        x += dx;
        y += dy;
        requestAnimationFrame(draw);
    }
    
    // 启动渲染循环
    requestAnimationFrame(draw);
}
