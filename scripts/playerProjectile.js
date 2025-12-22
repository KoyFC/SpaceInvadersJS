class PlayerProjectile extends BaseProjectile {
    constructor(x, y, z = 0) 
	{
        super("images/Dart.png", x, y, z);
        this.speed = 300;
    }
}