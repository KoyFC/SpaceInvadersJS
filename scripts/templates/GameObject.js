class GameObject {
    constructor(x = 0, y = 0, z = 0) 
	{
        this.x = x;
        this.y = y;
        this.z = z; 
        this.isActive = true;
		this.isInitialized = false; 
		this.didStart = false;
    }

    start() 
	{ 
		this.didStart = true;
	}

    update(dt) 
	{
		if(!this.isInitialized || !this.isActive) return;
	}

    render(ctx) 
	{ 
		if(!this.isInitialized || !this.isActive) return;
	}
}