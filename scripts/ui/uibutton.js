class UIButton extends GameObject {
    constructor(data) {
        super(data.x, data.y, 10);
        g_UIObjects.push(this);

        this.width = data.width;
        this.height = data.height;
        this.buttonColor = data.buttonColor;
        this.text = data.text;
        this.textColor = data.textColor;
        this.callback = data.callback;

        this.isActive = false;
        this.isInitialized = true;
    }

    update(dt) {
		if(!this.isInitialized || !this.isActive) return;

        if (g_keysDown["Enter"]) {
            delete g_keysDown["Enter"]
            this.callback();
        }
	}

    render(ctx) { 
		if(!this.isInitialized || !this.isActive) return;

        // button
        g_ctx.fillStyle = this.buttonColor;
        g_ctx.fillRect(this.x, this.y, this.width, this.height);
        g_ctx.strokeStyle = '#fff';
        g_ctx.lineWidth = 2;
        g_ctx.strokeRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2);

        // text
        g_ctx.fillStyle = this.textColor;
        g_ctx.font = '14px Consolas, monospace';
        g_ctx.textAlign = 'center';
        g_ctx.textBaseline = 'middle';
        g_ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);
	}
}