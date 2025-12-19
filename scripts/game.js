// ---- CANVAS SETUP ----
var g_canvas = document.createElement("canvas");
var g_ctx = g_canvas.getContext("2d");
g_canvas.width = window.innerWidth;
g_canvas.height = window.innerHeight;
g_canvas.style.position = "absolute";
document.body.appendChild(g_canvas);
g_ctx.imageSmoothingEnabled = false;


// ---- INTERNAL GAME RESOLUTION ----
const INTERNAL_WIDTH = 224;
const INTERNAL_HEIGHT = 256;

var g_internalCanvas = document.createElement("canvas");
var g_internalCtx = g_internalCanvas.getContext("2d");
g_internalCanvas.width = INTERNAL_WIDTH;
g_internalCanvas.height = INTERNAL_HEIGHT;
g_internalCtx.imageSmoothingEnabled = false;

function onResize() {
    g_canvas.width  = window.innerWidth;
    g_canvas.height = window.innerHeight;
    g_ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", onResize);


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
    g_internalCtx.fillStyle = "#FFFFFF";
    g_internalCtx.fillRect(0, 0, g_internalCanvas.width, g_internalCanvas.height);
    for (const obj of g_gameObjects) {
        if (obj.isActive) {
            obj.render(g_internalCtx);
        }
    }

    // 4) Scale and draw to main canvas
    g_ctx.fillStyle = "#333333";
    g_ctx.fillRect(0, 0, g_canvas.width, g_canvas.height);
    
    // Calculate scaling to maintain aspect ratio
    const scaleX = g_canvas.width / INTERNAL_WIDTH;
    const scaleY = g_canvas.height / INTERNAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);
    
    const destWidth = INTERNAL_WIDTH * scale;
    const destHeight = INTERNAL_HEIGHT * scale;
    const destX = (g_canvas.width - destWidth) / 2;
    const destY = (g_canvas.height - destHeight) / 2;
    
    g_ctx.drawImage(
        g_internalCanvas,
        0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT,
        destX, destY, destWidth, destHeight
    );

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