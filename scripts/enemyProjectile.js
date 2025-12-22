class EnemyProjectile extends BaseProjectile {
    constructor(x, y, z = 0) 
	{
        super("images/bloonJectile.png", x, y, z);
        this.speed = -80;
    }
}