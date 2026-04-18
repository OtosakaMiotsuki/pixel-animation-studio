export class ToolManager {
    constructor(app) {
        this.app = app;
        this.canvas = document.getElementById('main-canvas');
        this.container = document.getElementById('canvas-container');
        this.isDrawing = false;
        this.lastPixel = null;
        
        this.setupCanvasEvents();
    }

    setupCanvasEvents() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.handleMouseLeave(e));
        
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
    }

    getPixelCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.app.canvasManager.pixelSize);
        const y = Math.floor((e.clientY - rect.top) / this.app.canvasManager.pixelSize);
        return { x, y };
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.handleMouseDown(mouseEvent);
    }

    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.handleMouseMove(mouseEvent);
    }

    handleTouchEnd(e) {
        e.preventDefault();
        const mouseEvent = new MouseEvent('mouseup', {});
        this.handleMouseUp(mouseEvent);
    }

    handleMouseDown(e) {
        this.isDrawing = true;
        const { x, y } = this.getPixelCoords(e);
        this.lastPixel = { x, y };
        
        this.app.canvasManager.saveBeforeAction();
        this.useTool(x, y);
    }

    handleMouseMove(e) {
        if (!this.isDrawing) return;
        
        const { x, y } = this.getPixelCoords(e);
        
        if (x === this.lastPixel?.x && y === this.lastPixel?.y) {
            return;
        }
        
        if (this.app.currentTool === 'brush' || this.app.currentTool === 'eraser') {
            this.drawLine(this.lastPixel.x, this.lastPixel.y, x, y);
        } else {
            this.useTool(x, y);
        }
        
        this.lastPixel = { x, y };
    }

    handleMouseUp(e) {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.app.canvasManager.saveState();
            this.app.animationManager.updateCurrentFrame();
        }
    }

    handleMouseLeave(e) {
        this.handleMouseUp(e);
    }

    useTool(x, y) {
        const { currentTool, currentColor, brushSize } = this.app;
        const canvasManager = this.app.canvasManager;
        
        switch (currentTool) {
            case 'brush':
                canvasManager.drawBrush(x, y, currentColor, brushSize);
                canvasManager.redraw();
                break;
                
            case 'eraser':
                canvasManager.drawBrush(x, y, null, brushSize);
                canvasManager.redraw();
                break;
                
            case 'fill':
                canvasManager.floodFill(x, y, currentColor);
                break;
                
            case 'picker':
                const pickedColor = canvasManager.pickColor(x, y);
                if (pickedColor) {
                    this.app.setColor(pickedColor);
                }
                break;
        }
    }

    drawLine(x0, y0, x1, y1) {
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx - dy;
        
        while (true) {
            this.useTool(x0, y0);
            
            if (x0 === x1 && y0 === y1) break;
            
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dx) {
                err += dx;
                y0 += sy;
            }
        }
        
        this.app.canvasManager.redraw();
    }
}
