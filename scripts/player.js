class Player extends GameObject {
    constructor(x = 0, y = 0, z = 0) 
	{
        super(x, y, z);
        this.speed = 500;
        this.width = 16;
        this.height = 8;
        
        this.isMoving = false;

        this.image = null;

        const images = [];
        let index = 0;

        loadImage("images/monkey2.png", (img) => {
            const scale = 8;
            
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;

            this.x = (g_canvas.width - this.width) / 2;
            this.y = g_canvas.height - this.height - 20; // si quieres colocarlo abajo, por ejemplo

            this.isInitialized = true;
            images.push(img);
        });

        loadImage("images/monkey3.png", (img) => {
            this.isInitialized = true;
            images.push(img);
        });

        loadImage("images/monkey1.png", (img) => {
            this.isInitialized = true;
            images.push(img);
        });

        setInterval(() => {
            if (this.isMoving ){
                index = (index + 1) % 2;
                images.src = images[index];
                this.image = images[index];
            }else{
                this.image = images[2];
            }   
        }, 200);
    }

    start() 
	{ 
        
	}

    update(dt) 
	{
        const clamp = (num, min, max) => Math.min(Math.max(num, min), max)

		if(!this.isInitialized || !this.isActive) return;
		
        let leftPressed = g_keysDown["KeyA"] || g_keysDown["ArrowLeft"];
        let rightPressed = g_keysDown["KeyD"] || g_keysDown["ArrowRight"];
        if (leftPressed) {
            this.x -= this.speed * dt;
        }
        if (rightPressed) {
            this.x += this.speed * dt;
        }
        
        this.x = clamp(this.x, 0, g_canvas.width - this.width);
		 
        this.isMoving = leftPressed || rightPressed;
	 }

    render(ctx) 
	{ 
		if(this.isInitialized && this.isActive)
		{
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height)
		}
	}
}
