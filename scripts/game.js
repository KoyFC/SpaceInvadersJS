const DEBUG_MODE = true;

// ---- INTERNAL RESOLUTION ----
const INTERNAL_WIDTH = 224;
const INTERNAL_HEIGHT = 256;

// ---- CANVAS SETUP ----
const g_canvas = document.getElementById("gameCanvas");
g_canvas.width = INTERNAL_WIDTH;
g_canvas.height = INTERNAL_HEIGHT;
document.body.appendChild(g_canvas);

const g_ctx = g_canvas.getContext("2d");
g_ctx.imageSmoothingEnabled = false;

const g_outerCanvas = document.getElementById("outerCanvas");
g_outerCanvas.width = document.body.clientWidth;
g_outerCanvas.height = document.body.clientHeight;
document.body.appendChild(g_outerCanvas);

const g_outerCtx = g_outerCanvas.getContext("2d");
g_outerCtx.imageSmoothingEnabled = false;

function resizeCanvas() {
    const availableWidth  = window.innerWidth  * 0.9;
    const availableHeight = window.innerHeight * 0.9;

    const scaleX = availableWidth  / INTERNAL_WIDTH;
    const scaleY = availableHeight / INTERNAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);

    g_canvas.style.width  = INTERNAL_WIDTH  * scale + "px";
    g_canvas.style.height = INTERNAL_HEIGHT * scale + "px";

    g_outerCanvas.width = window.innerWidth;
    g_outerCanvas.height = window.innerHeight;
    g_outerCtx.imageSmoothingEnabled = false;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
g_canvas.style.visibility = "visible";
g_outerCanvas.style.visibility = "visible";


// ---- INPUT HANDLING ----
let g_keysDown = {};

addEventListener("keydown", function (e) {
    g_keysDown[e.code] = true;
    // console.log(g_keysDown);
}, false);

addEventListener("keyup", function (e) {
    delete g_keysDown[e.code];
}, false);


// ---- TICK MANAGEMENT ----
const TICK_INTERVAL = 1000;
const g_tickers = [];

function registerTicker(ticker) {
    g_tickers.push(ticker);
}

function unregisterTicker(ticker) {
    const index = g_tickers.indexOf(ticker);
    if (index >= 0) {
        g_tickers.splice(index, 1);
    }
}

function invokeTick() {
    for (const ticker of g_tickers) {
        ticker.onTick();
    }
}


// ---- GAME OBJECT MANAGEMENT ----
const g_gameObjects = [];
const g_outerObjects = [];

let g_player = new Player();
g_gameObjects.push(g_player);

const g_bottomEnemies = [];
function spawnEnemies(rows, cols, spacingX, spacingY) {
    const startX = 20;
    const startY = 20;

    for (let row = 0; row < rows; row++) {
        let color = Color.RED;
        if (row == 0) {
            color = Color.GREEN;
        } else if (row <= 2) {
            color = Color.BLUE;
        }

        for (let col = 0; col < cols; col++) {
            let enemy = new Enemy(color, startX + col * spacingX, startY + row * spacingY);
            g_gameObjects.push(enemy);

            if (row == rows - 1) {
                g_bottomEnemies.push(enemy);
            }
        }
    }
}

spawnEnemies(5, 12, 16, 16);
let g_enemyCount = g_gameObjects.filter(obj => obj instanceof Enemy).length;

const g_playerProjectile = new PlayerProjectile(-100, -100);
g_playerProjectile.isActive = false;

const g_enemyProjectiles = [];
let g_maxEnemyProjectiles = 1;

// ---- GAME LOOP ----
function updateBottomEnemies() {
    for (const enemy of g_bottomEnemies) {
        if (enemy.isActive && !enemy.isPopping) continue;
        // Try to find the lowest enemy in the same column
        let column = enemy.x;
        let newBottomEnemy = null;

        for (const obj of g_gameObjects) {
            if (obj instanceof Enemy && obj.isActive && !obj.isPopping && obj.x == column) {
                if (newBottomEnemy == null || obj.y > newBottomEnemy.y) {
                    newBottomEnemy = obj;
                }
            }
        }
        if (newBottomEnemy) {
            g_bottomEnemies[g_bottomEnemies.indexOf(enemy)] = newBottomEnemy;
        }
    }

    // Remove inactive enemies
    for (let i = g_bottomEnemies.length - 1; i >= 0; i--) {
        if (!g_bottomEnemies[i].isActive || g_bottomEnemies[i].isPopping) {
            g_bottomEnemies.splice(i, 1);
        }
    }
}

function tryFireEnemyProjectile() {
    if (g_bottomEnemies.length == 0) return;

    let activeCount = 0;
    for (const proj of g_enemyProjectiles) {
        if (proj.isActive) activeCount++;
    }
    if (activeCount >= g_maxEnemyProjectiles) return;

    // Randomly select a bottom enemy to fire
    const index = Math.floor(Math.random() * g_bottomEnemies.length);
    const enemy = g_bottomEnemies[index];

    // Get first inactive projectile or create a new one
    let projectile = null;
    for (const proj of g_enemyProjectiles) {
        if (!proj.isActive) {
            projectile = proj;
            break;
        }
    }
    if (!projectile) {
        projectile = new EnemyProjectile(-100, -100);
        g_gameObjects.push(projectile);
        g_enemyProjectiles.push(projectile);
    }

    enemy.fireProjectile(projectile);
}

let g_lastTime = performance.now();

function main(timestamp) {
    const dt = (timestamp - g_lastTime) / 1000;
    g_lastTime = timestamp;

    // 1) Start for uninitialized objects
    performStart(g_gameObjects); // These functions are in helper.js
    performStart(g_outerObjects);

    // 2) Update
    performUpdate(g_gameObjects, dt);
    performUpdate(g_outerObjects, dt);
    updateBottomEnemies();
    tryFireEnemyProjectile();

    // 3) Render
    g_ctx.fillStyle = "#FFFFFF";
    g_ctx.fillRect(0, 0, g_canvas.width, g_canvas.height);
    g_outerCtx.clearRect(0, 0, g_outerCanvas.width, g_outerCanvas.height);
    performRender(g_gameObjects, g_ctx);
    performRender(g_outerObjects, g_outerCtx);

    requestAnimationFrame(main);
}

let LORAX = 
[
    //Lorax
    {
        idle: {src: "images/lorax.png", frames: 5, fps: 5},  
    },
]

let newLorax = new lorax(LORAX[0]);
console.log(newLorax);
g_outerObjects.push(newLorax);

function waitForGOInit() {
    let ready = g_gameObjects.every(go => go.isInitialized) 
                && g_outerObjects.every(go => go.isInitialized);
    if (!ready) {
        requestAnimationFrame(waitForGOInit);
    } else {
        requestAnimationFrame(main);
    }
}

waitForGOInit();
setInterval(invokeTick, TICK_INTERVAL);

// requestAnimationFrame(main);