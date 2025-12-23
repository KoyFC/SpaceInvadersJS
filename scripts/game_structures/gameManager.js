class GameManager {
    constructor(round = 1) {
        this.round = round;
        this.isRestarting = false;

        this.startRound();
    }

    startRound() {
        if (!g_tickerTimeout) {
            g_tickerTimeout = setTimeout(invokeTick, BASE_TICK_INTERVAL * g_enemyTickMultiplier);
        }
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
        
        g_gameOver = false;
        g_enemyTickMultiplier = 1;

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
        if (g_isOnFocus && !g_gameOver) {
            performUpdate(g_gameObjects, dt);
            performUpdate(g_outerObjects, dt);
            performUpdate(g_UIObjects, dt);
        }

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
            g_ctx.fillText("SCORE: " + g_player.score, 6, textY);

            // Position MONKHITS to the left so hearts have space on the right
            // g_ctx.textAlign = "right";
            // const HEART_AREA_WIDTH = 60;
            // const MONKHITS_X = INTERNAL_WIDTH - HEART_AREA_WIDTH - 8;
            // g_ctx.fillText("MONKHITS:", MONKHITS_X, textY);
        }

        // 4) UI Render
        performRender(g_UIObjects, g_ctx);
        
        // If player has no lives, draw a restart button centered in the canvas
        if (g_player && g_player.lives <= 0) {
            const btnW = 140;
            const btnH = 36;
            const btnX = (INTERNAL_WIDTH - btnW) / 2;
            const btnY = (INTERNAL_HEIGHT - HUD_HEIGHT - btnH) / 2;

            // store rect for click detection
            g_restartButtonRect = { x: btnX, y: btnY, w: btnW, h: btnH };

            // dim background
            g_ctx.fillStyle = 'rgba(0,0,0,0.4)';
            g_ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT - HUD_HEIGHT);

            // button
            g_ctx.fillStyle = '#222';
            g_ctx.fillRect(btnX, btnY, btnW, btnH);
            g_ctx.strokeStyle = '#fff';
            g_ctx.lineWidth = 2;
            g_ctx.strokeRect(btnX + 1, btnY + 1, btnW - 2, btnH - 2);

            // text
            g_ctx.fillStyle = '#fff';
            g_ctx.font = '14px Consolas, monospace';
            g_ctx.textAlign = 'center';
            g_ctx.textBaseline = 'middle';
            g_ctx.fillText('ENTER TO RESTART', btnX + btnW / 2, btnY + btnH / 2);

            if (g_keysDown["Enter"]) {
                delete g_keysDown["Enter"];
                GAME_MANAGER.restartRound();
            }
        } else {
            g_restartButtonRect = null;
        }
    }
}