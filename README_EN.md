# 🎨 Pixel Animation Studio

A fun and lightweight web-based pixel art editor and animation maker. Create beautiful pixel art drawings and turn them into animations!

[🇨🇳 中文版本](README.md)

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
- **JPG** - Export current frame as JPG image
- **WebP** - Export current frame as WebP image
- **Sprite Sheet** - Export all frames as a horizontal sprite sheet
- **GIF** - Export animation as animated GIF

### Other Features
- **Undo/Redo** - Ctrl+Z / Ctrl+Y
- **Auto-save** - Projects are automatically saved to local storage
- **Import images** - Load images to convert to pixel art
- **Adjustable canvas size** - 16x16, 32x32, 48x48, or 64x64
- **Zoom controls** - Zoom in/out to work on details
- **Grid overlay** - Toggle grid for precision drawing
- **Theme switching** - Multiple color themes available
- **Background settings** - Custom background color and transparency
- **Project save/load** - Export and import .pxa project files
- **Frame drag & drop** - Reorder frames by dragging thumbnails
- **Resizable timeline** - Adjust timeline height by dragging

## 🚀 Getting Started

### Quick Start
Simply double-click `index.html` to open the app in your browser!

### Using a Local Server (Recommended)
For the best experience, run a local development server:

**Python:**
```bash
cd pixel-animation-studio
python server.py
```

Then open http://localhost:8000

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
- Click **PNG/JPG/WebP** to save the current frame as an image
- Click **Sprite Sheet** to export all frames in a single image
- Click **GIF** to create an animated GIF

### Saving Projects
- Click the 💾 button at the top to save your project as a .pxa file
- Click the 📂 button to import a previously saved project file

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
│   └── export.js       # Export functionality (PNG, GIF, Sprite Sheet, etc.)
├── server.py           # Local development server
└── README_EN.md        # This file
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
- Drag the top edge of the timeline to adjust its height
- Drag frame thumbnails to reorder them

## 🖥️ Deploying to a Server

This is a pure static website project that can be easily deployed to any web server:

### Using 1Panel + OpenResty
1. Upload project files to the server
2. Create a static website in 1Panel
3. Ensure MIME types are correctly configured (.js returns application/javascript)

### Using Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/pixel-animation-studio;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enjoy creating pixel art! 🎨✨
