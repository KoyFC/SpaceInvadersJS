class SpriteSheet {
    constructor(img, frameCount, fps) {
        this.img = img;
        this.frameCount = frameCount;
        this.fps = fps;

        this.frameWidth = img.width / frameCount;
        this.frameHeight = img.height;

        this.currentFrame = 0;
        this.timer = 0;
    }

    update(dt) {
        this.timer += dt;
        if (this.timer >= 1 / this.fps) {
            this.timer = 0;
            this.currentFrame = (this.currentFrame + 1) % this.frameCount;
        }
    }

    render(ctx, x, y, scale = 1) {
        ctx.drawImage(
            this.img,
            this.currentFrame * this.frameWidth, 0,
            this.frameWidth, this.frameHeight,
            x, y,
            this.frameWidth * scale,
            this.frameHeight * scale
        );
    }

    reset() {
        this.currentFrame = 0;
        this.timer = 0;
    }
}