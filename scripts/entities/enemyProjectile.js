class EnemyProjectile extends BaseProjectile {
    constructor(x, y, z = 0) 
	{
        super("images/bloonJectile.png", x, y, z);
        this.speed = -80;
    }

    onUpdate(dt) {
        if (g_player.isActive && checkCollision(this, g_player)) {
            this.isActive = false;
            // TODO: Handle player hit
            console.log("Player hit by enemy projectile!");
            g_player.hit();
        }
    }
}