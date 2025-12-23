class heart extends GameObject {
    constructor(data, slot) {
        super(0, 0, 1);
        
        this.scale = 1;
        this.width = 0;
        this.height = 0;
        this.idleAnimation = null;
        this.emptyAnimation = null;

        this.imagesReady = 0;

        this.slot = slot;

        loadImage(data.idle.src, (img) => {
            this.idleAnimation = new SpriteSheet(img, data.idle.frames, data.idle.fps);
            this.width = (img.width / data.idle.frames) * this.scale;
            this.height = img.height * this.scale;
            this.imagesReady++;
            CheckAllImagesReady();
        });

        loadImage("images/emptyHeart.png", (img) => {
            this.emptyAnimation = new SpriteSheet(img, 1, 1);
            this.imagesReady++;
            CheckAllImagesReady();
        });

        const CheckAllImagesReady = () => {
            if (this.imagesReady == 2) {
                this.currentAnimation = this.idleAnimation;
                this.isInitialized = true;
            }
        };
    }

    updatePosition() {
        const HUD_HEIGHT = 22;
        const hudY = INTERNAL_HEIGHT - HUD_HEIGHT;

        const spacing = 4;
        const rightPadding = 6;
        const slotIndex = this.slot; // 0..n-1

        const startX = INTERNAL_WIDTH - rightPadding;
        // position hearts from right to left
        this.x = startX - ((slotIndex + 1) * (this.width + spacing));
        this.y = hudY + (HUD_HEIGHT - this.height) / 2;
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

    setFull() {
        this.currentAnimation = this.idleAnimation;
        if (this.currentAnimation) {
            this.currentAnimation.reset();
        }
    }

    setEmpty() {
        this.currentAnimation = this.emptyAnimation;
    }
}