export class ExportManager {
    constructor(app) {
        this.app = app;
    }

    createExportCanvas(withBackground = true, bgColor = null) {
        const currentFrame = this.app.animationManager.frames[this.app.animationManager.currentFrameIndex];
        const size = this.app.canvasManager.size;
        const scale = 10;

        const canvas = document.createElement('canvas');
        canvas.width = size * scale;
        canvas.height = size * scale;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        if (withBackground) {
            ctx.fillStyle = bgColor || (this.app.bgColorMode === 'color' ? this.app.bgColor : '#ffffff');
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const color = currentFrame[y * size + x];
                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(x * scale, y * scale, scale, scale);
                }
            }
        }

        return canvas;
    }

    getExportBgColor() {
        const transparent = document.getElementById('export-transparent').checked;
        if (transparent) return null;
        return this.app.bgColorMode === 'color' ? this.app.bgColor : '#ffffff';
    }

    exportPNG() {
        const bgColor = this.getExportBgColor();
        const canvas = this.createExportCanvas(bgColor !== null, bgColor);
        const link = document.createElement('a');
        link.download = `pixel-art-frame-${this.app.animationManager.currentFrameIndex + 1}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }

    exportJPG() {
        const bgColor = this.getExportBgColor() || '#ffffff';
        const canvas = this.createExportCanvas(true, bgColor);
        const link = document.createElement('a');
        link.download = `pixel-art-frame-${this.app.animationManager.currentFrameIndex + 1}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        link.click();
    }

    exportWebP() {
        const bgColor = this.getExportBgColor();
        const canvas = this.createExportCanvas(bgColor !== null, bgColor);
        const link = document.createElement('a');
        link.download = `pixel-art-frame-${this.app.animationManager.currentFrameIndex + 1}.webp`;
        link.href = canvas.toDataURL('image/webp', 0.95);
        link.click();
    }

    exportSpriteSheet() {
        const frames = this.app.animationManager.getAllFramesForExport();
        if (frames.length === 0) return;

        const bgColor = this.getExportBgColor();
        const useBg = bgColor !== null;
        const size = this.app.canvasManager.size;
        const scale = 10;

        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = size * frames.length * scale;
        spriteCanvas.height = size * scale;
        const ctx = spriteCanvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        if (useBg) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, spriteCanvas.width, spriteCanvas.height);
        }

        frames.forEach((frame, index) => {
            ctx.drawImage(frame, index * size * scale, 0, size * scale, size * scale);
        });

        const link = document.createElement('a');
        link.download = 'sprite-sheet.png';
        link.href = spriteCanvas.toDataURL('image/png');
        link.click();
    }

    exportGIF() {
        const frames = this.app.animationManager.getAllFramesForExport();
        if (frames.length === 0) return;

        this.showLoading(true);

        const bgColor = this.getExportBgColor();
        const useBg = bgColor !== null;
        const size = this.app.canvasManager.size;
        const scale = 10;
        const scaledSize = size * scale;

        const gifCanvas = document.createElement('canvas');
        gifCanvas.width = scaledSize;
        gifCanvas.height = scaledSize;
        const ctx = gifCanvas.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingEnabled = false;

        const framesData = [];

        let currentIndex = 0;
        const processFrame = () => {
            if (currentIndex >= frames.length) {
                setTimeout(() => {
                    this.createGIF(framesData, scaledSize);
                }, 50);
                return;
            }

            if (useBg) {
                ctx.fillStyle = bgColor;
                ctx.fillRect(0, 0, scaledSize, scaledSize);
            } else {
                ctx.clearRect(0, 0, scaledSize, scaledSize);
            }
            ctx.drawImage(frames[currentIndex], 0, 0, scaledSize, scaledSize);
            framesData.push(ctx.getImageData(0, 0, scaledSize, scaledSize));

            currentIndex++;
            setTimeout(processFrame, 10);
        };

        processFrame();
    }

    createGIF(framesData, size) {
        const gif = this.createGIFEncoder(size, size, 1000 / this.app.fps);
        
        framesData.forEach(frame => {
            gif.addFrame(frame);
        });

        setTimeout(() => {
            try {
                const uint8Array = gif.finish();
                if (!uint8Array || uint8Array.length === 0) {
                    throw new Error('GIF encoding failed - empty result');
                }
                const blob = new Blob([uint8Array], { type: 'image/gif' });
                const link = document.createElement('a');
                link.download = 'pixel-animation.gif';
                link.href = URL.createObjectURL(blob);
                link.click();
            } catch (err) {
                console.error('GIF export error:', err);
                alert(this.app.currentLang === 'zh' ? 'GIF导出失败：' + err.message : 'GIF export failed: ' + err.message);
            } finally {
                this.showLoading(false);
            }
        }, 50);
    }

    createGIFEncoder(width, height, delay) {
        return new SimpleGIFEncoder(width, height, delay);
    }

    createExportCanvas() {
        const currentFrame = this.app.animationManager.frames[this.app.animationManager.currentFrameIndex];
        const size = this.app.canvasManager.size;
        const scale = 10;

        const canvas = document.createElement('canvas');
        canvas.width = size * scale;
        canvas.height = size * scale;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const color = currentFrame[y * size + x];
                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(x * scale, y * scale, scale, scale);
                }
            }
        }

        return canvas;
    }

    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.toggle('hidden', !show);
    }
}

class SimpleGIFEncoder {
    constructor(width, height, delay) {
        this.width = width;
        this.height = height;
        this.delay = delay;
        this.frames = [];
        this.indexedFrames = [];
    }

    addFrame(imageData) {
        this.frames.push(imageData);
    }

    finish() {
        const palette = this.buildPalette();
        const indexedFrames = this.frames.map(frame => this.quantizeFrame(frame, palette));
        
        const output = [];
        
        // Header
        output.push([0x47, 0x49, 0x46]); // "GIF"
        
        // Version
        output.push([0x38, 0x39, 0x61]); // "89a"
        
        // Logical Screen Descriptor
        output.push(this.uint16(this.width));
        output.push(this.uint16(this.height));
        output.push([0xF7]); // Global Color Table Flag
        output.push([0x00]); // Background Color Index
        output.push([0x00]); // Pixel Aspect Ratio
        
        // Global Color Table
        for (let i = 0; i < 256; i++) {
            if (i < palette.length) {
                output.push([palette[i][0], palette[i][1], palette[i][2]]);
            } else {
                output.push([0, 0, 0]);
            }
        }
        
        // Netscape Extension for looping
        output.push([0x21, 0xFF, 0x0B]); // Extension Introducer
        output.push([0x4E, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2E, 0x30]); // "NETSCAPE2.0"
        output.push([0x03, 0x01]);
        output.push(this.uint16(0)); // Loop count (0 = infinite)
        output.push([0x00]); // Block Terminator
        
        // Image Data
        indexedFrames.forEach((frame, index) => {
            // Graphics Control Extension
            output.push([0x21, 0xF9, 0x04]);
            output.push([0x00]); // No disposal, no transparency
            output.push(this.uint16(Math.round(this.delay / 10))); // Delay in 1/100s
            output.push([0x00]); // Transparent Color Index
            output.push([0x00]); // Block Terminator
            
            // Image Descriptor
            output.push([0x2C]);
            output.push(this.uint16(0)); // Left Position
            output.push(this.uint16(0)); // Top Position
            output.push(this.uint16(this.width));
            output.push(this.uint16(this.height));
            output.push([0x00]); // No Local Color Table
            
            // Image Data
            const lzwData = this.lzwEncode(frame.data, 8);
            output.push([0x08]); // LZW Minimum Code Size
            
            // Sub-blocks
            let offset = 0;
            while (offset < lzwData.length) {
                const blockSize = Math.min(255, lzwData.length - offset);
                output.push([blockSize]);
                output.push(lzwData.slice(offset, offset + blockSize));
                offset += blockSize;
            }
            output.push([0x00]); // Block Terminator
        });
        
        // Trailer
        output.push([0x3B]);
        
        // Flatten to Uint8Array
        const flat = [];
        for (const chunk of output) {
            if (Array.isArray(chunk)) {
                flat.push(...chunk);
            } else {
                flat.push(chunk);
            }
        }
        
        return new Uint8Array(flat);
    }

    buildPalette() {
        const colorMap = new Map();
        
        for (const frame of this.frames) {
            const data = frame.data;
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const a = data[i + 3];
                
                if (a === 0) continue;
                
                const key = `${r},${g},${b}`;
                if (!colorMap.has(key)) {
                    colorMap.set(key, [r, g, b]);
                }
            }
        }
        
        const palette = Array.from(colorMap.values());
        
        // Pad to 256 colors
        while (palette.length < 256) {
            palette.push([0, 0, 0]);
        }
        
        return palette.slice(0, 256);
    }

    quantizeFrame(imageData, palette) {
        const pixelCount = imageData.width * imageData.height;
        const data = new Uint8Array(pixelCount);
        
        for (let i = 0; i < pixelCount; i++) {
            const srcIdx = i * 4;
            const r = imageData.data[srcIdx];
            const g = imageData.data[srcIdx + 1];
            const b = imageData.data[srcIdx + 2];
            const a = imageData.data[srcIdx + 3];
            
            let closestIndex = 0;
            let minDist = Infinity;
            
            for (let j = 0; j < palette.length; j++) {
                const dr = r - palette[j][0];
                const dg = g - palette[j][1];
                const db = b - palette[j][2];
                const dist = dr * dr + dg * dg + db * db;
                
                if (dist < minDist) {
                    minDist = dist;
                    closestIndex = j;
                }
            }
            
            data[i] = closestIndex;
        }
        
        return { data, width: imageData.width, height: imageData.height };
    }

    lzwEncode(data, minCodeSize) {
        const clearCode = 1 << minCodeSize;
        const eoiCode = clearCode + 1;
        
        let codeSize = minCodeSize + 1;
        let nextCode = eoiCode + 1;
        
        const output = [];
        const dictionary = new Map();
        
        // Initialize dictionary
        for (let i = 0; i < clearCode; i++) {
            dictionary.set(String(i), i);
        }
        
        let buffer = 0;
        let bufferLength = 0;
        
        const writeBits = (code, size) => {
            buffer |= code << bufferLength;
            bufferLength += size;
            
            while (bufferLength >= 8) {
                output.push(buffer & 0xFF);
                buffer >>= 8;
                bufferLength -= 8;
            }
        };
        
        // Write clear code
        writeBits(clearCode, codeSize);
        
        if (data.length === 0) {
            writeBits(eoiCode, codeSize);
            if (bufferLength > 0) {
                output.push(buffer & 0xFF);
            }
            return output;
        }
        
        let current = String(data[0]);
        
        for (let i = 1; i < data.length; i++) {
            const next = String(data[i]);
            const combined = current + ',' + next;
            
            if (dictionary.has(combined)) {
                current = combined;
            } else {
                writeBits(dictionary.get(current), codeSize);
                
                if (nextCode < 4096) {
                    dictionary.set(combined, nextCode);
                    nextCode++;
                    
                    if (nextCode > (1 << codeSize) && codeSize < 12) {
                        codeSize++;
                    }
                } else {
                    writeBits(clearCode, codeSize);
                    dictionary.clear();
                    for (let j = 0; j < clearCode; j++) {
                        dictionary.set(String(j), j);
                    }
                    nextCode = eoiCode + 1;
                    codeSize = minCodeSize + 1;
                }
                
                current = next;
            }
        }
        
        writeBits(dictionary.get(current), codeSize);
        writeBits(eoiCode, codeSize);
        
        if (bufferLength > 0) {
            output.push(buffer & 0xFF);
        }
        
        return output;
    }

    uint16(value) {
        return [value & 0xFF, (value >> 8) & 0xFF];
    }
}
