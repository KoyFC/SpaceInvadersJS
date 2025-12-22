// ---- GENERAL HELPERS ----

function loadImage(src, callback) {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = src;
}

function checkCollision(objA, objB) {
    return objA.x < objB.x + objB.width &&
           objA.x + objA.width > objB.x &&
           objA.y < objB.y + objB.height &&
           objA.y + objA.height > objB.y;
}


// ---- GAME LOOP ----
function performStart(objectList) {
    for (const obj of objectList) {
        if (!obj.didStart) {
            obj.start();
            obj.didStart = true;
        }
    }
}

function performUpdate(objectList, dt) {
    for (const obj of objectList) {
        if (obj.isActive) {
            obj.update(dt);
        }
    }
}

function performRender(objectList, ctx) {
    for (const obj of objectList) {
        if (obj.isActive) {
            obj.render(ctx);
        }
    }
}