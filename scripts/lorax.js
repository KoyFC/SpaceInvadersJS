class lorax extends GameObject {
    constructor(data) {
        super(0, 0, 1);
        
        this.scale = 6;
        this.width = 0;
        this.height = 0;
        this.idleAnimation = null;

        this.imagesReady = 0;

        loadImage(data.idle.src, (img) => {
            this.idleAnimation = new SpriteSheet(img, data.idle.frames, data.idle.fps);
            this.width = (img.width / data.idle.frames) * this.scale;
            this.height = img.height * this.scale;
            this.imagesReady++;
            CheckAllImagesReady();
        });

        const CheckAllImagesReady = () => {
            if (this.imagesReady == 1) {
                this.currentAnimation = this.idleAnimation;
                this.isInitialized = true;
            }
        };

    }

    updatePosition() {
        this.x = (g_outerCanvas.width - this.width) / 10;
        this.y = g_outerCanvas.height - this.height - 100;
    }

    start() {
        this.updatePosition();
    }

    update(dt) {
        if (!this.isInitialized || !this.isActive) return;
        this.updatePosition();
        this.currentAnimation.update(dt);
    }

    render(ctx) {
        if (!this.isInitialized || !this.isActive) return;
        this.currentAnimation.render(ctx, this.x, this.y, this.scale);
    }
}