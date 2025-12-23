class loraxFloor extends GameObject {
    constructor() {
        
        super(0, 0, 1);

        this.isActive = true;
        this.scale = 6;
        this.width = 0;
        this.height = 0;

        this.image = null;

        loadImage("images/loraxFloor.png", (img) => {
            
            const scale = this.scale;
            this.image = img;
            this.width = img.width * scale;
            this.height = img.height * scale;
            this.isInitialized = true;
        });
    }

    updatePosition() {
        this.x = (g_outerCanvas.width - this.width) / 10 - 80;
        this.y = g_outerCanvas.height - this.height - 65;
    }

    start() {
        this.updatePosition();
    }

    update(dt) {
        if (!this.isInitialized || !this.isActive) return;
        this.updatePosition();
    }

    render(ctx) {
        if (!this.isInitialized || !this.isActive) return;
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
    }

}