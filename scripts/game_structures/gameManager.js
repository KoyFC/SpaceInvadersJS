class GameManager {
    constructor(round = 0) {
        this.round = round;
        this.isRestarting = false;

        this.roundOver = true;

        this.score = 0;
        this.hiScore = 0;

        this.loadCookies();
        //this.startRound();
    }

    startRound() {
        if (!g_tickerTimeout) {
            g_tickerTimeout = setTimeout(invokeTick, BASE_TICK_INTERVAL * g_enemyTickMultiplier);
        }
        this.roundOver = false;
        g_backgroundMusic.playbackRate = 1;
    }

    nextRound() {
        this.round++;
        g_difficultyMultiplier = 1 + (this.round - 1) * 0.1;
        // console.log("Starting round " + this.round + ", difficulty multiplier: " + g_difficultyMultiplier);
        this.restartRound();
    }

    restartRound() {
        if (this.isRestarting) return;
        this.isRestarting = true;
        
        g_enemyTickMultiplier = 1;

        if (g_player.lives <= 0) {
            this.score = 0;
        }

        g_player.reset();
        g_army.resetArmy();
        g_playerProjectile.isActive = false;
        
        this.startRound();
        this.isRestarting = false;
    }

    update(dt) {
        // 1) Start for uninitialized objects
        performStart(g_gameObjects); // These functions are in helper.js
        performStart(g_outerObjects);
        performStart(g_UIObjects);

        // 2) Update
        if (g_isOnFocus && !this.roundOver) {
            performUpdate(g_gameObjects, dt);
            performUpdate(g_outerObjects, dt);
        }
        performUpdate(g_UIObjects, dt);

        // 3) Render
        g_ctx.fillStyle = g_ctx.createPattern(g_bgPatternImage, 'repeat');
        g_ctx.fillRect(0, 0, g_canvas.width, g_canvas.height);
        g_outerCtx.clearRect(0, 0, g_outerCanvas.width, g_outerCanvas.height);
        performRender(g_gameObjects, g_ctx);
        performRender(g_outerObjects, g_outerCtx);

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
            g_ctx.fillText("ROUND: " + this.round, 6, textY);

            g_ctx.textAlign = "left";
            g_ctx.fillText("SCORE: " + this.score, 6, INTERNAL_HEIGHT - textY);
            g_ctx.textAlign = "right";
            g_ctx.fillText("HI-SCORE: " + this.hiScore, INTERNAL_WIDTH - 6, INTERNAL_HEIGHT - textY);

            // Position MONKHITS to the left so hearts have space on the right
            // g_ctx.textAlign = "right";
            // const HEART_AREA_WIDTH = 60;
            // const MONKHITS_X = INTERNAL_WIDTH - HEART_AREA_WIDTH - 8;
            // g_ctx.fillText("MONKHITS:", MONKHITS_X, textY);
        }
        
        // If player has no lives, draw a restart button centered in the canvas

        if (this.roundOver) {
            // dim background
            g_ctx.fillStyle = 'rgba(0,0,0,0.4)';
            g_ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT - HUD_HEIGHT);
            if (g_player.lives <= 0) {
                this.checkHiScore(this.score);
                g_restartButton.isActive = true;
                g_nextRoundButton.isActive = false;
            }
            else {
                g_restartButton.isActive = false;
                g_nextRoundButton.isActive = true;
            }
        }
        else {
            g_restartButton.isActive = false;
            g_nextRoundButton.isActive = false;
        }

        // 5) UI Render
        performRender(g_UIObjects, g_ctx);
    }

    checkHiScore(score) {
        if (score > this.hiScore) {
            this.hiScore = score;
            this.saveCookies();
        }
    }

    loadCookies() {
        const cookies = document.cookie ? document.cookie.split("; ") : [];
        let found = false;
        for (const cookie of cookies) {
            const [name, value] = cookie.split("=");
            if (name === "hiScore") {
                this.hiScore = parseInt(value, 10) || 0;
                found = true;
                break;
            }
        }
        if (!found && typeof localStorage !== 'undefined') {
            try {
                const ls = localStorage.getItem('hiScore');
                if (ls !== null) this.hiScore = parseInt(ls, 10) || 0;
            }
            catch (e) {
                // ignore localStorage errors
            }
        }
    }

    saveCookies() {
        const cookieStr = "hiScore=" + this.hiScore + "; path=/; max-age=" + (60 * 60 * 24 * 365);
        try {
            document.cookie = cookieStr;
        }
        catch (e) {
            // ignore cookie write errors
        }
        if (typeof localStorage !== 'undefined') {
            try { localStorage.setItem('hiScore', String(this.hiScore)); }
            catch (e) { 

            }
        }
    }
}