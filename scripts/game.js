const INTERNAL_WIDTH = 224;
const INTERNAL_HEIGHT = 256;

// ---- CANVAS SETUP ----
var g_canvas = document.getElementById("gameCanvas");
g_canvas.width = INTERNAL_WIDTH;
g_canvas.height = INTERNAL_HEIGHT;
// g_canvas.style.position = "absolute";
document.body.appendChild(g_canvas);

var g_ctx = g_canvas.getContext("2d");
g_ctx.imageSmoothingEnabled = false;

function resizeCanvas() {
    const availableWidth  = window.innerWidth  * 0.9;
    const availableHeight = window.innerHeight * 0.9;

    const scaleX = availableWidth  / INTERNAL_WIDTH;
    const scaleY = availableHeight / INTERNAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);

    g_canvas.style.width  = INTERNAL_WIDTH  * scale + "px";
    g_canvas.style.height = INTERNAL_HEIGHT * scale + "px";
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ---- HELPER FUNCTIONS ----
function loadImage(src, callback) {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = src;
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
const g_tickers = [];

function registerTicker(ticker) {
    g_tickers.push(ticker);
}

function invokeTick() {
    for (const ticker of g_tickers) {
        ticker.onTick();
    }
}


// ---- GAME OBJECT MANAGEMENT ----
const g_gameObjects = [];
let g_player = new Player();
g_gameObjects.push(g_player);

function spawnEnemies(rows, cols, spacingX, spacingY) {
    const startX = 20;
    const startY = 20;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            let enemy = new Enemy(Color.RED, startX + col * spacingX, startY + row * spacingY);
            g_gameObjects.push(enemy);
        }
    }
}

spawnEnemies(5, 12, 16, 16);

let g_enemy = new Enemy(Color.RED, 200, 150);
g_gameObjects.push(g_enemy);

let g_enemy2 = new Enemy(Color.BLUE, 100, 150);
g_gameObjects.push(g_enemy2);


// ---- GAME LOOP ----
let g_lastTime = performance.now();

function main(timestamp) {
    const dt = (timestamp - g_lastTime) / 1000;
    g_lastTime = timestamp;

    // 1) Start for uninitialized objects
    for (const obj of g_gameObjects) {
        if (!obj.didStart) {
            obj.start();
            obj.didStart = true;
        }
    }

    // 2) Update
    for (const obj of g_gameObjects) {
        if (obj.isActive) {
            obj.update(dt);
        }
    }

    // 3) Render
    g_ctx.fillStyle = "#FFFFFF";
    g_ctx.fillRect(0, 0, g_canvas.width, g_canvas.height);
    for (const obj of g_gameObjects) {
        if (obj.isActive) {
            obj.render(g_ctx);
        }
    }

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
g_gameObjects.push(newLorax);

function waitForGOInit() {
    let ready = g_gameObjects.every(go => go.isInitialized);
    if (!ready) {
        requestAnimationFrame(waitForGOInit);
    } else {
        requestAnimationFrame(main);
    }
}

waitForGOInit();
setInterval(invokeTick, TICK_INTERVAL);

// requestAnimationFrame(main);