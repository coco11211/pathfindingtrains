# 🚂 Transport Pathfinding Studio

A professional, feature-rich transport network pathfinding visualization tool with dark mode UI. Visualize and compare Dijkstra's algorithm and A* pathfinding with capacity constraints for trains, buses, and roads.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### Core Functionality
- **Multiple Pathfinding Algorithms**
  - Dijkstra's Algorithm - Guaranteed shortest path
  - A* Algorithm - Optimized with heuristics
  - Side-by-side comparison mode
  - Real-time visualization with step-by-step animation

- **Transport Network Types**
  - 🚂 Train routes - High capacity, long distance
  - 🚌 Bus routes - Medium capacity, flexible routing
  - 🛣️ Road networks - Variable capacity, direct routes

- **Capacity Constraints**
  - Real-time capacity monitoring
  - Visual capacity indicators (color-coded)
  - Capacity-aware pathfinding
  - Load simulation and adjustment

### Professional UI/UX
- **Figma-Level Design**
  - Modern dark mode interface
  - Smooth animations and transitions
  - Professional color system
  - Responsive layout

- **Interactive Canvas**
  - Zoom and pan controls
  - Drag-and-drop node positioning
  - Visual edge weights and capacity bars
  - Grid background for alignment
  - Smooth rendering with hardware acceleration

- **Advanced Controls**
  - Multiple editing modes (Select, Add Node, Add Edge, Delete)
  - Property panels for nodes and edges
  - Real-time statistics dashboard
  - Keyboard shortcuts for power users

### Network Management
- **Preset Networks**
  - Simple Network - Basic introduction
  - City Transit - Urban transport simulation
  - Regional Network - Multi-city connections
  - Complex Grid - Challenging pathfinding scenarios

- **Import/Export**
  - Save networks as JSON
  - Load custom networks
  - Share network configurations

## 🖥️ Windows 11 Setup Instructions

### Method 1: Double-Click (Easiest)

1. **Download/Clone the Repository**
   - Download all files to a folder (e.g., `C:\PathfindingStudio`)
   - Ensure you have these files:
     - `index.html`
     - `styles.css`
     - `app.js`

2. **Open the Application**
   - Navigate to the folder in File Explorer
   - Double-click `index.html`
   - The app will open in your default browser (Chrome, Edge, or Firefox recommended)

3. **That's it!** The application runs entirely in your browser - no installation needed.

### Method 2: Using a Local Server (Recommended for Development)

If you want to modify the code or experience optimal performance:

1. **Install a Local Server** (choose one):

   **Option A: Python (if installed)**
   ```cmd
   cd C:\PathfindingStudio
   python -m http.server 8000
   ```
   Then open: `http://localhost:8000`

   **Option B: Node.js with npx**
   ```cmd
   cd C:\PathfindingStudio
   npx serve
   ```
   Then open the URL shown in the terminal

   **Option C: Visual Studio Code Live Server**
   - Install VS Code
   - Install "Live Server" extension
   - Right-click `index.html` and select "Open with Live Server"

2. **Access the Application**
   - Open your browser to the server URL
   - Default: `http://localhost:8000` or `http://localhost:5000`

### Browser Recommendations

For best experience, use one of these modern browsers:
- ✅ **Google Chrome** (Recommended)
- ✅ **Microsoft Edge** (Chromium version)
- ✅ **Firefox**
- ⚠️ Safari (should work, but not tested)

### System Requirements
- **OS:** Windows 11 (also works on Windows 10, macOS, Linux)
- **RAM:** 4GB minimum
- **Browser:** Any modern browser (released within last 2 years)
- **Display:** 1920x1080 or higher recommended

## 📖 User Guide

### Quick Start

1. **Load a Preset Network**
   - Use the "Load Preset..." dropdown in the left sidebar
   - Try "City Transit" for a good starting point

2. **Set Start and End Nodes**
   - Click "Set Start Node" button
   - Click any node to mark it as the start (green)
   - Click "Set End Node" button
   - Click any node to mark it as the end (red)

3. **Find the Path**
   - Select an algorithm (Dijkstra or A*)
   - Click "Find Path" or press `Space`
   - Watch the visualization!

### Creating Custom Networks

#### Adding Nodes
1. Click the "Add Node" mode button
2. Click anywhere on the canvas to create a node
3. Select transport type (Train/Bus/Road) before adding

#### Connecting Nodes
1. Click the "Add Edge" mode button
2. Click the first node
3. Click the second node to create a connection
4. Weight is automatically calculated based on distance

#### Editing Properties
1. Click "Select" mode
2. Click any node or edge
3. Edit properties in the right sidebar:
   - Node: Name, Position
   - Edge: Weight, Capacity, Load, Direction

#### Deleting Elements
1. Click "Delete" mode
2. Click nodes or edges to remove them
3. Or select an item and press `Delete` key

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `S` | Select mode |
| `N` | Add node mode |
| `E` | Add edge mode |
| `D` | Delete mode |
| `Space` | Run pathfinding |
| `Esc` | Clear selection |
| `Delete` | Delete selected item |

### Mouse Controls

| Action | Control |
|--------|---------|
| **Pan** | Middle mouse button drag or Shift + Left drag |
| **Zoom** | Mouse wheel |
| **Select** | Left click (in Select mode) |
| **Drag Node** | Click and drag node (in Select mode) |

### Understanding Capacity Constraints

Edges have capacity limits that affect pathfinding:

- **Green (0-50%)**: Good - Route has plenty of capacity
- **Yellow (50-80%)**: Moderate - Route is getting busy
- **Red (80-100%)**: Critical - Route may be avoided

The pathfinding algorithm considers capacity when finding routes, preferring less congested paths when capacity-aware routing is enabled.

### Algorithm Comparison

**Dijkstra's Algorithm**
- ✅ Guarantees shortest path
- ✅ Explores uniformly in all directions
- ⚠️ May explore more nodes
- Best for: Finding absolute shortest path

**A* Algorithm**
- ✅ Uses heuristic for faster search
- ✅ Explores fewer nodes (typically)
- ✅ Still finds optimal path
- Best for: Efficient pathfinding in large networks

**Compare Both**
- Run both algorithms simultaneously
- See the difference in exploration patterns
- Compare performance metrics

## 🎨 Design Features

### Professional Dark Mode
- Carefully crafted color palette
- Optimal contrast ratios for readability
- Smooth gradients and shadows
- Modern glassmorphism effects

### Visual Feedback
- Hover effects on all interactive elements
- Smooth transitions and animations
- Color-coded transport types
- Clear visual hierarchy

### Responsive Layout
- Three-panel layout (Controls, Canvas, Stats)
- Collapsible panels (future enhancement)
- Optimized for 1080p and higher resolutions

## 🔧 Advanced Features

### Export/Import Networks

**Export:**
1. Click "Export" button
2. Network saves as `transport-network.json`
3. Share with others or keep as backup

**Import:**
1. Click "Import" button
2. Paste JSON data
3. Click "Import" to load

### Visualization Controls

- **Speed Slider**: Control animation speed (10-500ms per step)
- **Show Weights**: Toggle edge weight labels
- **Show Capacity**: Toggle capacity indicators
- **Animate Search**: Enable/disable step-by-step visualization

### Network Statistics

Real-time statistics shown in right sidebar:
- Total nodes in network
- Total edges (connections)
- Nodes explored during pathfinding
- Final path length

## 🚀 Performance Tips

1. **For Large Networks:**
   - Disable animation for faster results
   - Use A* algorithm for better performance
   - Reduce visualization speed

2. **For Smooth Animation:**
   - Close other browser tabs
   - Use hardware-accelerated browser
   - Increase speed slider value for faster animation

3. **Canvas Performance:**
   - Use zoom controls for large networks
   - Reset view to optimize rendering
   - Keep total nodes under 100 for best performance

## 🎯 Use Cases

### Education
- Teaching graph algorithms
- Demonstrating pathfinding concepts
- Comparing algorithm efficiency
- Understanding capacity constraints

### Transport Planning
- Simulating transit networks
- Testing route optimization
- Visualizing network congestion
- Planning infrastructure

### Game Development
- Prototyping navigation systems
- Testing pathfinding algorithms
- Visualizing AI movement
- Network design patterns

## 🐛 Troubleshooting

### Application Won't Load
- Check that all three files (HTML, CSS, JS) are in the same folder
- Try a different browser
- Check browser console for errors (F12)
- Ensure JavaScript is enabled

### Poor Performance
- Close other browser tabs
- Reduce network size
- Disable animation
- Update graphics drivers
- Use Chrome/Edge for best performance

### Canvas Issues
- Try zooming out (zoom reset button)
- Clear the network and reload preset
- Refresh the page (F5)
- Check display scaling settings in Windows

### Pathfinding Not Working
- Ensure start and end nodes are set (green and red)
- Check that nodes are connected
- Verify edges have capacity available
- Try different algorithm

## 📝 File Structure

```
pathfindingtrains/
│
├── index.html          # Main HTML structure
├── styles.css          # Professional dark mode styling
├── app.js              # Core application logic
└── README.md           # This file
```

## 🎓 Technical Details

### Technologies Used
- **HTML5 Canvas** - High-performance rendering
- **Vanilla JavaScript** - No dependencies, pure ES6+
- **CSS3** - Modern styling with custom properties
- **LocalStorage** - Potential future feature for saving preferences

### Architecture
- **Object-Oriented Design** - Clean class structure
- **Event-Driven** - Responsive user interactions
- **Modular Code** - Easy to extend and maintain

### Algorithms Implemented
- Dijkstra's Algorithm with priority queue
- A* Algorithm with Euclidean heuristic
- Capacity-aware pathfinding modifications
- Real-time visualization engine

## 🤝 Contributing

This is a standalone application, but you can:
- Add new preset networks in `loadPreset()` method
- Customize colors in CSS variables
- Add new transport types
- Implement additional algorithms (Bellman-Ford, Floyd-Warshall, etc.)

## 📜 License

MIT License - Feel free to use, modify, and distribute.

## 🙏 Acknowledgments

- Inspired by pathfinding visualization tools
- Design influenced by Figma, Linear, and modern SaaS applications
- Built with modern web standards

## 📞 Support

For issues or questions:
- Check the troubleshooting section
- Review the user guide
- Inspect browser console for errors
- Verify all files are present

---

**Enjoy visualizing your transport networks!** 🚂🚌🛣️

Made with ❤️ for pathfinding enthusiasts
