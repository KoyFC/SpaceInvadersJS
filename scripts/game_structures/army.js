const Direction = {
    LEFT: -1,
    RIGHT: 1
}

class Army extends GameObject {
    constructor(rows, cols, spacingX, spacingY) 
    {
        super(0, 0, 0);
        g_gameObjects.push(this);

        this.direction = Direction.RIGHT;
        this.displacement = { x: 4, y: 8 };

        this.bottomEnemies = [];
        this.leftBorderEnemies = [];
        this.rightBorderEnemies = [];

        this.spawnEnemies(rows, cols, spacingX, spacingY);
        this.maxEnemies = rows * cols;
        this.enemyCount = this.maxEnemies;

        this.enemyProjectiles = [];
        this.maxEnemyProjectiles = 1;
        
        this.isInitialized = true;

        registerTicker(this);
    }

    spawnEnemies(rows, cols, spacingX, spacingY) {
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
                let enemy = new Enemy(color, startX + col * spacingX, startY + row * spacingY, col);
                g_gameObjects.push(enemy);

                if (row == rows - 1) {
                    this.bottomEnemies.push(enemy);
                }
                if (col == 0) {
                    this.leftBorderEnemies.push(enemy);
                } else if (col == cols - 1) {
                    this.rightBorderEnemies.push(enemy);
                }
            }
        }
    }

    updateBottomEnemies() {
        for (const enemy of this.bottomEnemies) {
            if (enemy.isActive && !enemy.isPopping) continue;
            // Try to find the lowest enemy in the same column
            let column = enemy.column;
            let newBottomEnemy = null;

            for (const obj of g_gameObjects) {
                if (obj instanceof Enemy && obj.isActive && !obj.isPopping && obj.column == column) {
                    if (newBottomEnemy == null || obj.y > newBottomEnemy.y) {
                        newBottomEnemy = obj;
                    }
                }
            }
            if (newBottomEnemy) {
                this.bottomEnemies[this.bottomEnemies.indexOf(enemy)] = newBottomEnemy;
            }
        }

        // Remove inactive enemies
        for (let i = this.bottomEnemies.length - 1; i >= 0; i--) {
            if (!this.bottomEnemies[i].isActive || this.bottomEnemies[i].isPopping) {
                this.bottomEnemies.splice(i, 1);
            }
        }
    }

    updateBorderEnemies() {
        this.leftBorderEnemies = [];
        this.rightBorderEnemies = [];
        let leftmostX = Infinity;
        let rightmostX = -Infinity;

        for (const obj of g_gameObjects) {
            if (obj instanceof Enemy && obj.isActive && !obj.isPopping) {
                if (obj.x < leftmostX) {
                    leftmostX = obj.x;
                }
                if (obj.x > rightmostX) {
                    rightmostX = obj.x;
                }
            }
        }
        for (const obj of g_gameObjects) {
            if (obj instanceof Enemy && obj.isActive && !obj.isPopping) {
                if (obj.x == leftmostX) {
                    this.leftBorderEnemies.push(obj);
                }
                if (obj.x == rightmostX) {
                    this.rightBorderEnemies.push(obj);
                }
            }
        }
    }

    tryFireEnemyProjectile() {
        if (this.bottomEnemies.length == 0) return;

        let activeCount = 0;
        for (const proj of this.enemyProjectiles) {
            if (proj.isActive) activeCount++;
        }
        if (activeCount >= this.maxEnemyProjectiles) return;

        // Randomly select a bottom enemy to fire
        const index = Math.floor(Math.random() * this.bottomEnemies.length);
        const enemy = this.bottomEnemies[index];

        if (!enemy.isInitialized) return;
        
        // Get first inactive projectile or create a new one
        let projectile = null;
        for (const proj of this.enemyProjectiles) {
            if (!proj.isActive && proj.isInitialized) {
                projectile = proj;
                break;
            }
        }
        if (!projectile) {
            projectile = new EnemyProjectile(-100, -100);
            this.enemyProjectiles.push(projectile);
        }

        if (!projectile.isInitialized) return;

        enemy.fireProjectile(projectile);
    }

    update(dt) 
	{
		if(!this.isInitialized || !this.isActive) return;
        this.updateBottomEnemies();
        this.updateBorderEnemies();
        this.tryFireEnemyProjectile();
	}

    onTick() {
        let shouldChangeDirection = false;
        const moveAmount = this.displacement.x * this.direction;

        let shouldEndGame = this.checkBottom();

        if (shouldEndGame) {
            GAME_MANAGER.roundOver = true;
            g_player.lives = 0;
            g_player.hit();
            return;
        }

        let list = (this.direction == Direction.RIGHT) ? this.rightBorderEnemies : this.leftBorderEnemies;
        shouldChangeDirection = this.checkSideBorders(moveAmount, list);

        if (shouldChangeDirection) {
            this.reverseDirection();
            this.moveAllEnemies(0, this.displacement.y);
        } else {
            this.moveAllEnemies(moveAmount, 0);
        }
    }

    checkBottom() {
        for (const enemy of this.bottomEnemies) {
            if (enemy.y + enemy.height >= g_player.y + g_player.height * 2 / 3) {
                return true;
            }
        }
        return false;
    }

    checkSideBorders(moveAmount, enemyList) {
        for (const enemy of enemyList) {
            const newX = enemy.x + moveAmount;
            if (newX <= 0 || newX + enemy.width >= INTERNAL_WIDTH) {
                return true;
            }
        }
        return false;
    }

    moveAllEnemies(dx, dy) {
        const enemies = g_gameObjects.filter(obj => obj instanceof Enemy);
        for (const enemy of enemies) {
            if (enemy.isActive && !enemy.isPopping) {
                enemy.x += dx;
                enemy.y += dy;
            }
        }
    }

    reverseDirection() {
        this.direction = (this.direction == Direction.RIGHT) ? Direction.LEFT : Direction.RIGHT;
    }

    resetArmy() {
        this.direction = Direction.RIGHT;
        
        for (const proj of this.enemyProjectiles) {
            proj.isActive = false;
        }
        
        for (let i = g_gameObjects.length - 1; i >= 0; i--) {
            if (g_gameObjects[i] instanceof Enemy) {
                unregisterTicker(g_gameObjects[i]);
                g_gameObjects.splice(i, 1);
            } else if (g_gameObjects[i] instanceof EnemyProjectile) {
                g_gameObjects.splice(i, 1);
            }
        }

        this.bottomEnemies = [];
        this.leftBorderEnemies = [];
        this.rightBorderEnemies = [];
        this.enemyProjectiles = [];
        this.maxEnemyProjectiles = 1;
        
        this.spawnEnemies(5, 12, 16, 16);
        this.enemyCount = this.maxEnemies;
    }
}