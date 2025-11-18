# 🪟 Windows 11 Quick Start Guide

## Fastest Way to Run (30 seconds)

### Step 1: Download
1. Download all files to a folder on your PC
   - Recommended location: `C:\PathfindingStudio` or your Desktop
   - Make sure you have:
     - `index.html` ✅
     - `styles.css` ✅
     - `app.js` ✅

### Step 2: Open
1. Open File Explorer (Windows + E)
2. Navigate to your folder
3. **Double-click `index.html`**
4. The app opens in your browser - Done! 🎉

## What to Expect

When you open the app, you'll see:
- **Left Panel**: Controls for creating and editing networks
- **Center Canvas**: Interactive network visualization (dark background with grid)
- **Right Panel**: Statistics and properties

The app loads with a sample "City Transit" network already displayed!

## First Steps

### Try the Demo (2 minutes)
1. **The network is already loaded!** You'll see nodes and connections
2. **Green node** = Start point (already set)
3. **Red node** = End point (already set)
4. **Click the big "Find Path" button** (left sidebar, blue button)
5. Watch the magic happen! ✨

### Create Your Own Network (5 minutes)
1. Click **"Clear Network"** button (left sidebar, bottom)
2. Click **"Add Node"** mode button (left sidebar, top)
3. Click anywhere on the canvas to add nodes
4. Click **"Add Edge"** mode button
5. Click two nodes to connect them
6. Set start and end nodes using the buttons
7. Click **"Find Path"** to see the algorithm work!

## Keyboard Shortcuts (Pro Tips)

- `S` = Select mode
- `N` = Add node
- `E` = Add edge (connect nodes)
- `D` = Delete mode
- `Space` = Find path
- `Mouse Wheel` = Zoom in/out

## Common Questions

### Q: Do I need to install anything?
**A:** No! Just open the HTML file in any browser.

### Q: Which browser should I use?
**A:** Edge (comes with Windows 11), Chrome, or Firefox all work great.

### Q: Can I save my networks?
**A:** Yes! Click the "Export" button to save as a file. Use "Import" to load it later.

### Q: The app is too small/large on my screen
**A:** Use the zoom controls on the canvas (bottom right) or press `Ctrl` + `+`/`-` in your browser.

### Q: Nothing happens when I click "Find Path"
**A:** Make sure you have:
   1. Set a start node (green) ✅
   2. Set an end node (red) ✅
   3. Connected them with edges ✅

## Try These Presets!

In the left sidebar, find the **"Load Preset..."** dropdown:

1. **Simple Network** - Perfect for learning
2. **City Transit** - Realistic urban transport
3. **Regional Network** - Multi-city connections
4. **Complex Grid** - Challenge mode!

## Performance Tips

**If the animation is too slow:**
- Drag the "Speed" slider to the left (lower = faster)

**If the animation is too fast:**
- Drag the "Speed" slider to the right (higher = slower)

**If you want instant results:**
- Uncheck "Animate Search" box
- Click "Find Path" - results appear immediately

## Troubleshooting

### Issue: "The file won't open"
**Fix:**
1. Right-click `index.html`
2. Choose "Open with"
3. Select your browser (Edge, Chrome, or Firefox)

### Issue: "The page is blank"
**Fix:**
1. Press `F12` to open developer tools
2. Click "Console" tab
3. If you see errors, make sure all files are in the same folder
4. Try refreshing (`F5`)

### Issue: "I can't see the grid/canvas"
**Fix:**
- Make your browser window larger (maximize it)
- Click the "⊙" button (bottom right) to reset view
- Try zooming out with mouse wheel

### Issue: "Performance is slow"
**Fix:**
- Close other browser tabs
- Use Chrome or Edge (fastest)
- Disable animation (uncheck "Animate Search")
- Reduce network size (fewer nodes)

## Need More Help?

1. Read the full **README.md** for detailed documentation
2. Press the **?** button (top right of the app) for help
3. Check the browser console (`F12`) for error messages

## Pro Tips for Windows 11

### Create a Desktop Shortcut:
1. Right-click `index.html`
2. Click "Create shortcut"
3. Drag shortcut to Desktop
4. Now you can launch with one double-click!

### Pin to Taskbar (if using Edge):
1. Open `index.html` in Edge
2. Click the `...` menu (top right)
3. Choose "Pin to taskbar"
4. Now it's always one click away!

### Set Default Browser:
1. Right-click `index.html`
2. Choose "Open with" → "Choose another app"
3. Select your preferred browser
4. Check "Always use this app"
5. Click OK

## Have Fun! 🎉

You're all set to explore pathfinding algorithms! Try creating different networks and comparing Dijkstra vs A* algorithms.

**Happy pathfinding!** 🚂🚌🛣️

---

**Quick Reference Card:**
```
🖱️ Left Click      = Select/Add/Delete (depends on mode)
🖱️ Middle Click    = Pan canvas
🖱️ Mouse Wheel    = Zoom
⌨️ Space          = Find Path
⌨️ S              = Select Mode
⌨️ N              = Add Node Mode
⌨️ E              = Add Edge Mode
⌨️ D              = Delete Mode
⌨️ Esc            = Clear Selection
⌨️ Delete         = Delete Selected Item
```
