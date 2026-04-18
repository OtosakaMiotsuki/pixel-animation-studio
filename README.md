# 🎨 Pixel Animation Studio

A fun and lightweight web-based pixel art editor and animation maker. Create beautiful pixel art drawings and turn them into animations!

## ✨ Features

### Drawing Tools
- **Brush** - Draw pixels with adjustable size
- **Eraser** - Remove pixels
- **Fill** - Flood fill areas with color
- **Color Picker** - Pick colors from your artwork

### Animation
- **Multi-frame support** - Create animations with multiple frames
- **Frame management** - Add, delete, and duplicate frames
- **Playback controls** - Play, pause, and navigate through frames
- **Onion skinning** - See previous frame as a semi-transparent overlay
- **Adjustable FPS** - Control animation speed (1-30 FPS)

### Export Options
- **PNG** - Export current frame as PNG image
- **Sprite Sheet** - Export all frames as a horizontal sprite sheet
- **GIF** - Export animation as animated GIF

### Other Features
- **Undo/Redo** - Ctrl+Z / Ctrl+Y
- **Auto-save** - Projects are automatically saved to local storage
- **Import images** - Load images to convert to pixel art
- **Adjustable canvas size** - 16x16, 32x32, 48x48, or 64x64
- **Zoom controls** - Zoom in/out to work on details
- **Grid overlay** - Toggle grid for precision drawing

## 🚀 Getting Started

### Quick Start
Simply double-click `index.html` to open the app in your browser!

### Using a Local Server (Recommended)
For the best experience, run a local development server:

**Python:**
```bash
cd pixel-animation-studio
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

**Node.js:**
```bash
cd pixel-animation-studio
npx http-server -p 8000
```

## 📖 How to Use

### Drawing
1. Select a tool from the left toolbar (Brush, Eraser, Fill, or Picker)
2. Choose a color from the color palette or use the custom color picker
3. Click and drag on the canvas to draw

### Creating Animations
1. Draw your first frame
2. Click "+ Frame" to add a new frame, or "📋" to duplicate the current frame
3. Draw on each frame
4. Click "▶ Play" to preview your animation
5. Adjust FPS to control animation speed

### Exporting
- Click **PNG** to save the current frame as an image
- Click **Sprite Sheet** to export all frames in a single image
- Click **GIF** to create an animated GIF

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `B` | Brush tool |
| `E` | Eraser tool |
| `G` | Fill tool |
| `I` | Color picker |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Space` | Play/Pause animation |
| `+` | Zoom in |
| `-` | Zoom out |

## 📁 Project Structure

```
pixel-animation-studio/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Stylesheet
├── js/
│   ├── main.js         # Main application controller
│   ├── canvas.js       # Canvas and pixel management
│   ├── tools.js        # Drawing tools logic
│   ├── animation.js    # Animation frame management
│   └── export.js       # Export functionality (PNG, GIF, Sprite Sheet)
└── README.md           # This file
```

## 🌐 Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 Notes

- All data is stored locally in your browser
- No server or backend required
- Works offline once loaded
- Built with pure HTML5, CSS3, and JavaScript - no frameworks needed!

## 🎯 Tips

- Use **onion skinning** when creating animations to see where your previous frame was drawn
- Start with a small canvas (16x16 or 32x32) for easier pixel art
- Duplicate frames to make small incremental changes for smooth animations
- Use the grid overlay for precise pixel placement

Enjoy creating pixel art! 🎨✨
