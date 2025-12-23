class PlayerProjectile extends BaseProjectile {
    constructor(x, y, z = 0) 
	{
        super("images/monkeyLaser.png", x, y, z);
        this.speed = 250;
    }

    onUpdate(dt) {
        const enemies = g_gameObjects.filter(obj => obj instanceof Enemy);
        for (const enemy of enemies) {
            if (enemy.isActive && !enemy.isPopping && checkCollision(this, enemy)) {
                this.isActive = false;
                enemy.pop();
                break;
            }
        }

        for (const projectile of g_army.enemyProjectiles) {
            if (projectile.isActive && checkCollision(this, projectile)) {
                this.isActive = false;
                projectile.isActive = false;
                break;
            }
        }
    }
}