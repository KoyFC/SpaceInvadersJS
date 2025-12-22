class PlayerProjectile extends BaseProjectile {
    constructor(x, y, z = 0) 
	{
        super("images/Dart.png", x, y, z);
        this.speed = 250;
    }

    onUpdate(dt) {
        for (let obj of g_gameObjects) {
            if (obj instanceof Enemy && obj.isActive && !obj.isPopping && checkCollision(this, obj)) {
                this.isActive = false;
                obj.pop();
                break;
            }
        }
    }
}