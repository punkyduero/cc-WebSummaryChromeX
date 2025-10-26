# Page Summary AI - Chrome Extension

A powerful Chrome extension that uses OpenAI to generate comprehensive summaries of any web page you're browsing. Features a modern glassmorphism UI with animated overlays, structured content display, and intelligent topic extraction.

## 🌟 Features

- 🎨 **Modern Glassmorphism UI** - Beautiful glass-effect overlay with smooth animations
- 🤖 **AI-Powered Summaries** - Uses OpenAI GPT-4o-mini for intelligent content analysis
- 📊 **Structured Summaries** - Automatically organizes content with sections, bullet points, bold text, and underlined key terms
- 🔗 **Topic Links** - Automatically extracts and links to relevant topics on the page
- 🎯 **Draggable Floating Button** - Red gradient button that sits in the upper left corner
- 📱 **Responsive Design** - Resizable 70% overlay window that adapts to page size
- ⚡ **Auto-Generate** - Summaries generate automatically when you open the overlay
- 🔒 **Secure** - API keys stored locally in browser storage
- 🎭 **Rich Text Formatting** - Beautifully formatted summaries with headers, bullets, emphasis, and colors

## 📸 Preview

- Floating red gradient button in upper left corner
- Click to open a resizable glass-effect overlay
- Summary section with organized, formatted content
- Key topics section with clickable topic cards

## 🚀 Installation

### Prerequisites

- Node.js and npm installed
- An OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/page-summary-ai.git
   cd page-summary-ai
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Extension**
   ```bash
   npm run build
   ```

4. **Load the Extension**
   - Open Chrome/Brave and navigate to `chrome://extensions/` or `brave://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `build` folder from this project

5. **Configure Your API Key**
   - Right-click the extension icon and select "Options"
   - Enter your OpenAI API key
   - Click "Save API Key"
   - Alternatively, enter it when prompted on first use

## 💻 Usage

1. Navigate to any web page you want to summarize
2. A floating red button appears in the upper left corner
3. Click the button to open the summary overlay
4. The summary generates automatically with:
   - Main summary with organized sections and bullet points
   - Bold text for key concepts
   - Underlined terms for important information
   - Links to key topics extracted from the page
5. Topics are clickable cards that link to relevant content
6. Resize the overlay window by dragging the bottom-right corner

## 🛠️ Development

### Start Development Server

```bash
npm run start
```

This starts a webpack dev server with hot reloading.

### Build for Production

```bash
npm run build
```

The built extension is output to the `build` folder.

## 📁 Project Structure

```
src/
├── pages/
│   ├── Popup/          # Main overlay UI (React component)
│   │   ├── Popup.jsx   # Component with AI integration
│   │   └── Popup.css   # Glassmorphism styling
│   ├── Options/        # Settings page for API key
│   │   ├── Options.tsx
│   │   └── Options.css
│   ├── Background/     # Service worker
│   │   └── index.js    # Message handling & content extraction
│   ├── Content/        # Content scripts
│   │   ├── index.js    # Floating button & overlay creation
│   │   └── content.styles.css
│   └── index.css       # Global styles
├── manifest.json        # Extension configuration
└── assets/             # Icons and images
```

## 🔧 How It Works

### Content Extraction
- Content script injects a floating button on all web pages
- On click, extracts main content (article, main, or body)
- Filters out scripts, styles, and navigation elements

### AI Processing
- Sends content to OpenAI GPT-4o-mini API
- Requests structured JSON with summary and topic links
- Applies formatting with markdown parsing (headers, bullets, bold, underline)

### Rich Display
- Formats content with animations (fade-in, slide-in)
- Uses glassmorphism design with backdrop blur
- Organizes topics into grid cards with hover effects
- Displays with color coding and typography

### Data Flow
1. User clicks floating button
2. Content script creates overlay
3. Popup requests page content from background
4. Background extracts content via scripting API
5. Popup sends to OpenAI API
6. Response formatted and displayed

## 🎨 UI/UX Features

- **Glass Effect**: Semi-transparent background with blur
- **Animations**: Smooth fade-in and slide-in effects
- **Responsive**: 70% initial size, fully resizable
- **Scrollable**: Summary section scrolls when content is long
- **Draggable**: Button can be moved around the page
- **Auto-close**: Click outside overlay to close
- **Close Button**: X button in header for easy closing

## 🔐 Permissions

- `activeTab`: Access current tab's content
- `storage`: Save API key locally
- `scripting`: Inject content extraction scripts
- `host_permissions`: Call OpenAI API and access page content

## 🔒 Security

- OpenAI API key stored locally in Chrome's sync storage
- No data sent to third-party servers except OpenAI
- All content extraction happens locally in your browser
- Secure message passing between components
- Web accessible resources properly configured

## 🐛 Troubleshooting

**"Please set your OpenAI API key"**
- Go to extension options and enter your API key
- Or enter it when prompted on first use

**"Unable to extract content from this page"**
- Some pages have security restrictions
- Try a different page or website
- Ensure extension has proper permissions

**Summary taking too long**
- Large pages take time to process
- Check OpenAI API usage and billing
- Model uses gpt-4o-mini for cost efficiency

**Button not appearing**
- Reload the extension
- Refresh the page
- Check browser console for errors

## 📝 Technical Details

### Technology Stack
- **React**: UI framework
- **Webpack**: Module bundler
- **OpenAI API**: GPT-4o-mini for text generation
- **Chrome Extension APIs**: Manifest V3
- **Modern CSS**: Animations, glassmorphism, flexbox

### Models Used
- Primary: `gpt-4o-mini` (cost-effective, high quality)
- Max tokens: 2500
- Temperature: 0.7
- Structured output: JSON format

### Performance
- Fast content extraction
- Efficient API calls
- Cached storage for API keys
- Smooth animations with CSS

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for any purpose

## 🙏 Credits

Built with:
- React
- OpenAI API
- Chrome Extension APIs
- Modern CSS (Glassmorphism, Animations)

---

**Made with ❤️ for better web browsing**
