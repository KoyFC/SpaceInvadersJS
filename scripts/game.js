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
        g_tickerTimeout = setTimeout(invokeTick, TICK_INTERVAL);
    }
}
window.onblur = function() { 
    g_isOnFocus = false;
    if (g_tickerTimeout) {
        clearTimeout(g_tickerTimeout);
        g_tickerTimeout = null;
    }
}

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
let g_tickMultiplier = 1;
const g_tickers = [];

function handleEnemyDead() {
    // Update tick multiplier based on remaining enemies
    g_tickMultiplier = Math.max(0.1, g_army.enemyCount / g_army.maxEnemies);
    console.log("Tick Multiplier updated to: " + g_tickMultiplier);

    // TODO: Update number of projectiles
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
    for (const ticker of g_tickers) {
        ticker.onTick();
    }

    g_tickerTimeout = setTimeout(invokeTick, TICK_INTERVAL * g_tickMultiplier);
}


// ---- GAME OBJECT MANAGEMENT ----
const g_gameObjects = [];
const g_outerObjects = [];

let g_player = new Player();

let g_army = new Army(5, 12, 16, 16);

const g_playerProjectile = new PlayerProjectile(-100, -100);
g_playerProjectile.isActive = false;


// ---- GAME LOOP ----
let g_lastTime = performance.now();

function main(timestamp) {
    const dt = (timestamp - g_lastTime) / 1000;
    g_lastTime = timestamp;

    // 1) Start for uninitialized objects
    performStart(g_gameObjects); // These functions are in helper.js
    performStart(g_outerObjects);

    // 2) Update
    if (g_isOnFocus) {
        performUpdate(g_gameObjects, dt);
        performUpdate(g_outerObjects, dt);
    }

    // 3) Render
    g_ctx.fillStyle = g_ctx.createPattern(g_bgPatternImage, 'repeat');
    g_ctx.fillRect(0, 0, g_canvas.width, g_canvas.height);
    g_outerCtx.clearRect(0, 0, g_outerCanvas.width, g_outerCanvas.height);
    performRender(g_gameObjects, g_ctx);

    // 4) HUD 
    const HUD_HEIGHT = 22;
    const hudY = INTERNAL_HEIGHT - HUD_HEIGHT;

    // background
    g_ctx.fillStyle = "#3c694bff";
    g_ctx.fillRect(0, hudY, INTERNAL_WIDTH, HUD_HEIGHT);
    // top border line
    g_ctx.strokeStyle = "#000000ff";
    g_ctx.lineWidth = 1;
    g_ctx.strokeRect(0, hudY, INTERNAL_WIDTH, HUD_HEIGHT);

    if (typeof g_player !== 'undefined' && g_player) {
        g_ctx.fillStyle = "#FFFFFF";
        g_ctx.font = "11px Consolas, monospace";
        g_ctx.textBaseline = "middle";

        const textY = hudY + HUD_HEIGHT / 2;

        g_ctx.textAlign = "left";
        g_ctx.fillText("SCORE: " + g_player.score, 6, textY);

        // TODO: Add heart sprites for lives
        g_ctx.textAlign = "right";
        g_ctx.fillText("MONKHITS: " + g_player.score, INTERNAL_WIDTH - 6, textY);
    }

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
if (!g_tickerTimeout) {
    g_tickerTimeout = setTimeout(invokeTick, TICK_INTERVAL * g_tickMultiplier);
}

// requestAnimationFrame(main);