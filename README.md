# 📸 Photo Finish Generator

A complete web application for generating professional photo-finish images from race videos. Perfect for analyzing races, sports competitions, or any activity where precise timing and positioning matters.

## 🎯 Overview

Photo-finish photography is traditionally used in racing to determine the exact order and timing of competitors crossing the finish line. This application brings that technology to anyone with a video of a race, using advanced web technologies to extract and compose individual frames into a single, continuous image.

## ✨ Features

### Core Functionality
- **Video Input Options**
  - Upload video files (MP4, WebM, and other formats)
  - Direct webcam recording with built-in MediaRecorder
  - Instant video preview with standard playback controls

- **Interactive Scan Line Selector**
  - Draggable vertical or horizontal scan line overlay
  - Real-time position updates with visual feedback
  - Precise positioning with slider control or drag-and-drop
  - Percentage display for exact placement

- **Advanced Photo-Finish Generation**
  - Uses `requestVideoFrameCallback()` API for frame-perfect extraction (with automatic fallback)
  - Extracts single pixel columns/rows from each frame at the scan line position
  - Composes columns side-by-side to create the photo-finish effect
  - Real-time progress tracking during generation

- **Flexible Controls**
  - Scan line position slider with live preview
  - Frame skip control (process every Nth frame) for performance tuning
  - Horizontal scan line mode for vertical movement analysis
  - Start/Stop/Reset functionality
  - Keyboard shortcuts for efficient operation

- **Professional Export**
  - High-quality PNG export
  - Download functionality with timestamped filenames
  - Display of output image dimensions

### User Experience
- Clean, modern interface with professional styling
- Fully responsive design (mobile, tablet, and desktop)
- Clear visual feedback for all interactive elements
- Comprehensive keyboard shortcuts
- Graceful error handling with user-friendly messages

## 🚀 Getting Started

### Quick Start

**Option 1: Direct File Access**
1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. That's it! No build process or dependencies required.

**Option 2: Local Server (Recommended for Phone Access)**
1. Clone or download this repository
2. Run the built-in HTTP server:
   ```bash
   node server.js [port]
   ```
   Default port is 8080 if not specified.
3. The server will display URLs you can use to access the app:
   - From your computer: `http://localhost:8080`
   - From your phone: `http://[your-ip]:8080` (shown in the terminal)
4. Make sure your phone and computer are on the same WiFi network

### Usage Instructions

1. **Load a Video**
   - Click "Upload Video" to select a video file from your device, or
   - Click "Record Webcam" to capture video directly from your camera
   - The video will appear in the left panel with playback controls

2. **Position the Scan Line**
   - A red vertical line appears on the video preview
   - Drag the circular handle to position the line at the finish line
   - Use the slider below for fine-tuned positioning
   - Use arrow keys (← →) for pixel-perfect adjustments
   - The position is shown as a percentage

3. **Configure Settings (Optional)**
   - Adjust "Frame Skip" to process every Nth frame (higher = faster, lower quality)
   - Enable "Horizontal scan line" for analyzing vertical movement
   - Use keyboard shortcuts for quick control

4. **Generate Photo-Finish**
   - Click "Generate Photo-Finish" button (or press 'G')
   - Watch the progress bar as frames are processed
   - The result appears in the right panel when complete

5. **Download Your Result**
   - Click "Download PNG" to save the photo-finish image
   - File is saved with timestamp for easy organization

## 🛠️ Technical Details

### Architecture

The application follows a modular architecture with separation of concerns:

```
index.html          - Main HTML structure and layout
css/
  styles.css        - Complete styling with responsive design
js/
  app.js            - Main application coordinator
  videoHandler.js   - Video upload and webcam capture
  photoFinish.js    - Photo-finish generation algorithm
  ui.js             - UI controls and user interactions
```

### Algorithm Explanation

The photo-finish generation works as follows:

1. **Initialization**: Create an output canvas with dimensions based on video duration and frame rate
   - For vertical scan line: width = duration × fps, height = video height
   - For horizontal scan line: width = video width, height = duration × fps

2. **Frame Processing**: For each frame in the video:
   - Draw the frame to a temporary canvas
   - Extract the pixel data at the scan line position (1 pixel wide column or row)
   - Draw this column/row to the output canvas at the current position
   - Increment position and continue

3. **Export**: Convert the final canvas to PNG format for download

### Browser APIs Used

- **Canvas API**: Frame extraction and image composition
- **MediaRecorder API**: Webcam video recording
- **File API**: Video file upload
- **requestVideoFrameCallback**: Precise frame extraction (with fallback to `seeked` event)
- **Blob API**: Video and image data handling

### Browser Compatibility

**Supported Browsers:**
- Chrome/Edge 88+
- Firefox 90+
- Safari 14.1+
- Opera 74+

**Key Requirements:**
- HTML5 Video support
- Canvas API support
- ES6+ JavaScript support
- MediaRecorder API (for webcam recording)

The application includes feature detection and graceful fallbacks:
- Falls back to seek-based frame extraction if `requestVideoFrameCallback` is unavailable
- Provides clear error messages for unsupported features
- Responsive design adapts to different screen sizes

## ⌨️ Keyboard Shortcuts

- **Space**: Play/Pause video
- **← →**: Move scan line left/right (or up/down in horizontal mode)
- **G**: Start generation (when video is loaded)

## 🎨 Customization

### Styling
The application uses CSS custom properties for easy theme customization. Edit the `:root` variables in `css/styles.css`:

```css
:root {
    --primary-color: #2563eb;      /* Main accent color */
    --scan-line-color: #ef4444;    /* Scan line color */
    --bg-color: #f8fafc;           /* Background */
    /* ... more variables */
}
```

### Performance Tuning
Adjust the frame skip setting to balance between quality and processing speed:
- Frame Skip = 1: Process all frames (highest quality, slowest)
- Frame Skip = 2-3: Good balance for most uses
- Frame Skip = 5-10: Fast processing (lower quality)

## 🔮 Future Enhancement Ideas

- [ ] Multiple scan lines for comparative analysis
- [ ] Video trimming to process only specific segments
- [ ] Advanced zoom/pan controls for precision positioning
- [ ] Batch processing for multiple videos
- [ ] Timeline scrubbing with frame preview
- [ ] Custom color schemes for scan lines
- [ ] Export in multiple formats (JPEG, WebP)
- [ ] Save/load scan line positions for reprocessing
- [ ] Analysis tools (measure distances, add annotations)
- [ ] Integration with video analysis tools

## 📝 Use Cases

- **Sports Racing**: Determine exact finish order in track races, swimming, cycling, etc.
- **Photo Analysis**: Study motion patterns in time-lapse videos
- **Scientific Research**: Analyze movement and velocity in experiments
- **Art Projects**: Create unique visual effects from video
- **Quality Control**: Inspect continuous manufacturing processes
- **Event Photography**: Capture the decisive moments from event videos

## 🤝 Contributing

Contributions are welcome! This is a pure client-side application with no backend, making it easy to modify and extend.

## 📄 License

This project is open source and available for personal and educational use.

## 🙏 Credits

Built with vanilla JavaScript, HTML5, and CSS3. No frameworks or dependencies required.

---

**Note**: For best results, use high-quality video with good lighting and a stable camera. The scan line should be positioned where subjects cross through the frame (typically the finish line in a race).
