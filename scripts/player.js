class Player extends GameObject {
    constructor(x = 0, y = 0, z = 0) 
	{
        super(x, y, z);
        this.speed = 150;
        this.width = 16;
        this.height = 8;
        
        this.isMoving = false;
        this.previousFrameMoving = false;

        this.image = null;

        this.images = [];
        this.currentIndex = 0;

        loadImage("images/monkey2.png", (img) => {
            this.isInitialized = true;
            this.images.push(img);
        });

        loadImage("images/monkey3.png", (img) => {
            this.isInitialized = true;
            this.images.push(img);
        });

        loadImage("images/monkey1.png", (img) => {
            const scale = 1;
            
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;

            this.x = (INTERNAL_WIDTH - this.width) / 2;
            this.y = INTERNAL_HEIGHT - this.height - 20;

            this.isInitialized = true;
            this.images.push(img);
        });

        setInterval(() => this.CycleImages(), 200);
        registerTicker(this);
    }

    CycleImages() {
        if (this.isMoving){
            this.currentIndex = (this.currentIndex + 1) % 2;
            this.image = this.images[this.currentIndex];
        }else{
            this.image = this.images[2];
        }   
    }

    start() 
	{ 
        
	}

    update(dt) 
	{
        if(!this.isInitialized || !this.isActive) return;

        this.handleMovement(dt);

        if (g_keysDown["Space"]) {
            this.fireProjectile();
        }
	}

    render(ctx) 
	{ 
		if(!this.isInitialized || !this.isActive) return;
        
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);

        if (DEBUG_MODE) {
            ctx.strokeStyle = "lime";
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        }
	}

    handleMovement(dt) {
        const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

        let leftPressed = g_keysDown["KeyA"] || g_keysDown["ArrowLeft"];
        let rightPressed = g_keysDown["KeyD"] || g_keysDown["ArrowRight"];
        let speedDirection = 0;
        if (leftPressed) {
            speedDirection -= 1;
        }
        if (rightPressed) {
            speedDirection += 1;
        }

        const previousX = this.x;
        this.x += this.speed * speedDirection * dt;
        this.x = clamp(this.x, 0, INTERNAL_WIDTH - this.width);

        this.previousFrameMoving = this.isMoving;
        // this.isMoving = speedDirection != 0;
        this.isMoving = (leftPressed != rightPressed) && (this.x != previousX);

        if (this.isMoving != this.previousFrameMoving) {
            this.CycleImages();
        }
    }

    fireProjectile() 
    {
        if (g_playerProjectile.isActive) return;
        
        // console.log("Player fired projectile");
        g_playerProjectile.isActive = true;
        g_playerProjectile.x = this.x + this.width / 2 - g_playerProjectile.width / 2;
        g_playerProjectile.y = this.y;
    }

    onTick() 
    {
        console.log("Player ticker ticked");
    }
}
