// ---- CANVAS SETUP ----
var g_canvas = document.createElement("canvas");
var g_ctx = g_canvas.getContext("2d");
g_canvas.width = window.innerWidth;
g_canvas.height = window.innerHeight;
g_canvas.style.position = "absolute";
document.body.appendChild(g_canvas);
g_ctx.imageSmoothingEnabled = false;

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

let g_enemy = new Enemy(Color.RED, 200, 50);
g_gameObjects.push(g_enemy);

let g_enemy2 = new Enemy(Color.BLUE, 100, 50);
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
    g_ctx.clearRect(0, 0, g_canvas.width, g_canvas.height);
    for (const obj of g_gameObjects) {
        if (obj.isActive) {
            obj.render(g_ctx);
        }
    }

    requestAnimationFrame(main);
}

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