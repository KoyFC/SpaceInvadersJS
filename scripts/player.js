class Player extends GameObject {
    constructor(x = 0, y = 0, z = 0) 
	{
        super(x, y, z);
        this.speed = 500;
        this.width = 16;
        this.height = 8;

        this.image = null;

        loadImage("images/spritesheet.png", (img) => {
            const scale = 2;
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;

            this.isInitialized = true;
        });
    }

    start() 
	{ 
        this.x = (g_canvas.width - this.width) * 0.5;
        this.y = g_canvas.height * 7 / 8;
	}

    update(dt) 
	{
        const clamp = (num, min, max) => Math.min(Math.max(num, min), max)

		if(this.isInitialized && this.isActive)
		{
            if (g_keysDown["KeyA"]) {
                this.x -= this.speed * dt;
            }

            if (g_keysDown["KeyD"]) {
                this.x += this.speed * dt;
            }
            
            this.x = clamp(this.x, 0, g_canvas.width - this.width);
		}
	 }

    render(ctx) 
	{ 
		if(this.isInitialized && this.isActive)
		{
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height)
		}
	}
}
