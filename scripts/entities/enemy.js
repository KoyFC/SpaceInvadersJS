const Color = Object.freeze({
    RED: {
        sprite1: "images/redBloon.png",
        sprite2: "images/redBloon2.png",
        scoreValue: 10
    },
    BLUE: {
        sprite1: "images/blueBloon.png",
        sprite2: "images/blueBloon2.png",
        scoreValue: 20
    },
    GREEN: {
        sprite1: "images/greenBloon.png",
        sprite2: "images/greenBloon2.png",
        scoreValue: 30
    }
});

const popSprite = "images/popBright.png";

class Enemy extends GameObject{
    constructor(color, x, y, column = -1) 
	{
        super(x, y, 2);
        this.isActive = true;
        this.isPopping = false;
        this.column = column;

        this.color = color;
		this.isInitialized = false;

        this.image = null;
        this.images = [];
        this.currentIndex = 0;

        loadImage(color.sprite1, (img) => {
            const scale = 1;
            
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;

            this.isInitialized = true;
            this.images.push(img);
        });

        loadImage(color.sprite2, (img) => {
            this.isInitialized = true;
            this.images.push(img);
        });

        loadImage(popSprite, (img) => {
            this.popImage = img;
        });

        registerTicker(this);
    }

    start() 
	{ 
        // console.log("Enemy started");
	}

    update(dt) 
	{
		if(!this.isInitialized || !this.isActive) return;
	}

    render(ctx) 
	{ 
		if(!this.isInitialized || !this.isActive) return;
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);

        if (DEBUG_MODE) {
            if (g_army.bottomEnemies.includes(this)) {
                ctx.strokeStyle = "red";
                ctx.lineWidth = 1;
                ctx.strokeRect(this.x, this.y, this.width, this.height);
            }
            if (g_army.leftBorderEnemies.includes(this)) {
                ctx.strokeStyle = "blue";
                ctx.lineWidth = 1;
                ctx.strokeRect(this.x, this.y, this.width, this.height);
            }
            if (g_army.rightBorderEnemies.includes(this)) {
                ctx.strokeStyle = "green";
                ctx.lineWidth = 1;
                ctx.strokeRect(this.x, this.y, this.width, this.height);
            }
        }
	}

    fireProjectile(projectile) {
        projectile.x = this.x + this.width / 2 - projectile.width / 2;
        projectile.y = this.y + this.height;
        projectile.isActive = true;
    }

    pop() {
        if (this.isPopping) return;
        
        this.isPopping = true;
        g_army.enemyCount--;
        this.image = this.popImage;

        // Add score to player depending on enemy color
        if (this.color && typeof this.color.scoreValue === 'number') {
            if (typeof g_player !== 'undefined' && g_player) {
                GAME_MANAGER.score += this.color.scoreValue;
                // console.log("Player scored " + this.color.scoreValue + ", total: " + g_player.score);
            }
        }
        handleEnemyDead();
        startPopSound();

        setTimeout(() => {
            this.isActive = false;
            unregisterTicker(this);
        }, 250);

        // console.log("Enemy popped! Remaining enemies: " + g_army.enemyCount);
    }

    onTick() {
        if (this.isPopping) return;
        
        this.currentIndex = (this.currentIndex + 1) % 2;
        this.image = this.images[this.currentIndex];
    }
}