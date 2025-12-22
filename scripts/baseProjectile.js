class BaseProjectile extends GameObject {
    constructor(imgPath, x, y, z = 0) 
	{
        super(x, y, z);
        this.isActive = true;
        this.speed = 300;

        this.image = null;

        loadImage(imgPath, (img) => {
            const scale = 1.2;
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;
            this.isInitialized = true;
        });

        g_gameObjects.push(this);
    }

    start() 
	{ 
        this.didStart = true;
	}

    /**
     * @WARNING Don't override this method directly!
     * This method handles the base logic of the projectile.
     * If you need to add custom behavior, override onUpdate(dt) instead.
     */
    update(dt) 
	{
		if(!this.isInitialized || !this.isActive) return;

        this.y = this.y - this.speed * dt;
        
        if (this.y + this.height < 0 || this.y > INTERNAL_HEIGHT) {
            this.isActive = false;
        }

        this.onUpdate(dt);
	}

    onUpdate(dt) {}

    render(ctx) 
	{ 
		if(!this.isInitialized || !this.isActive) return;
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
	}
}