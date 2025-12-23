let DEBUG_MODE = false;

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

const g_bgPatternImage = new Image();
g_bgPatternImage.src = "images/bgPattern.png";
let g_bgPattern = null;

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

let g_isOnFocus = true;
let g_tickerTimeout = null;

window.onfocus = function() { 
    g_isOnFocus = true;
    if (!g_tickerTimeout) {
        g_tickerTimeout = setTimeout(invokeTick, BASE_TICK_INTERVAL * g_enemyTickMultiplier);
    }
}
window.onblur = function() { 
    g_isOnFocus = false;
    if (g_tickerTimeout) {
        clearTimeout(g_tickerTimeout);
        g_tickerTimeout = null;
    }
}

// ---- AUDIO HANDLING ----
const g_backgroundMusic = document.getElementById("bgm");

function startMusic() {
    g_backgroundMusic.volume = 0.1;
    g_backgroundMusic.play();
}

function startPopSound() {
    const g_popSfx = document.getElementById("pop");
    g_popSfx.volume = 0.3;
    g_popSfx.currentTime = 0;
    g_popSfx.play();
}

window.addEventListener("keydown", startMusic, { once: true });
window.addEventListener("click", startMusic, { once: true });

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
const BASE_TICK_INTERVAL = 1000;
let g_enemyTickMultiplier = 1;
let g_difficultyMultiplier = 1;
const g_tickers = [];

function handleEnemyDead() {
    // Update tick multiplier based on remaining enemies
    g_enemyTickMultiplier = Math.max(0.1, g_army.enemyCount / g_army.maxEnemies);
    // console.log("Enemy Tick Multiplier updated to: " + g_enemyTickMultiplier);

    if (g_army.enemyCount <= 0) {
        GAME_MANAGER.roundOver = true;
    }

    if (g_army.enemyCount % 20 == 0) {
        // Increase projectile amount
        g_army.maxEnemyProjectiles = Math.min(g_army.maxEnemyProjectiles + 1, 3);
    }

    g_backgroundMusic.playbackRate = 1 + (1 - g_enemyTickMultiplier) * 0.25;
}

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
    if (GAME_MANAGER.roundOver) {
        // do not run ticks while game stopped
        clearTimeout(g_tickerTimeout);
        g_tickerTimeout = null;
        return;
    }

    for (const ticker of g_tickers) {
        ticker.onTick();
    }

    g_tickerTimeout = setTimeout(invokeTick, BASE_TICK_INTERVAL * g_enemyTickMultiplier * g_difficultyMultiplier);
}


// ---- GAME OBJECT MANAGEMENT ----
const g_gameObjects = [];
const g_outerObjects = [];
const g_UIObjects = [];

let g_player = new Player();

let g_army = new Army(5, 12, 16, 16);

const g_playerProjectile = new PlayerProjectile(-100, -100);
g_playerProjectile.isActive = false;

let LORAX = 
[
    { idle: {src: "images/lorax.png", frames: 5, fps: 5} },
]
let newLorax = new lorax(LORAX[0]);
g_outerObjects.push(new loraxFloor());
g_outerObjects.push(newLorax);

let HEART = 
[
    { idle: { src: "images/heart.png", frames: 2, fps: 2 } }
]
for (let i = 0; i < g_player.maxLives; i++) {
    g_UIObjects.push(new heart(HEART[0], i));
}

const RESTART_BUTTON_DATA = {
    x: (INTERNAL_WIDTH - 140) / 2,
    y: (INTERNAL_HEIGHT - 22 - 36) / 2,
    width: 140,
    height: 36,
    buttonColor: '#222',
    text: "ENTER TO RESTART",
    textColor: '#fff',
    callback: () => {
        GAME_MANAGER.restartRound();
    }
}
const NEXT_ROUND_BUTTON_DATA = {
    x: (INTERNAL_WIDTH - 180) / 2,
    y: (INTERNAL_HEIGHT - 22 - 36) / 2,
    width: 180,
    height: 36,
    buttonColor: '#ff4000ff',
    text: "ENTER FOR NEXT ROUND",
    textColor: '#000',
    callback: () => {
        GAME_MANAGER.nextRound();
    }
}
const g_restartButton = new UIButton(RESTART_BUTTON_DATA);
const g_nextRoundButton = new UIButton(NEXT_ROUND_BUTTON_DATA);


// ---- GAME LOOP ----
const GAME_MANAGER = new GameManager();
let g_lastTime = performance.now();

function main(timestamp) {
    const dt = (timestamp - g_lastTime) / 1000;
    g_lastTime = timestamp;

    if (g_keysDown["KeyG"]) {
        DEBUG_MODE = !DEBUG_MODE;
        delete g_keysDown["KeyG"];
    }

    GAME_MANAGER.update(dt);

    requestAnimationFrame(main);
}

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

// requestAnimationFrame(main);