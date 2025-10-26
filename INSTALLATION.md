# Installation Guide

Follow these steps to install and use the Page Summary AI Chrome extension.

## Step 1: Install Dependencies

Open a terminal in the project directory and run:

```bash
npm install
```

This will install all required dependencies including React, OpenAI SDK, and webpack.

## Step 2: Build the Extension

Build the extension for Chrome:

```bash
npm run build
```

This creates a `build` folder with all the compiled extension files.

## Step 3: Load Extension in Chrome

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle switch in the top-right corner)
4. Click **Load unpacked**
5. Select the `build` folder from this project
6. The extension should now appear in your extensions list

## Step 4: Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Navigate to API Keys section
4. Click **Create new secret key**
5. Copy the API key (starts with `sk-`)

⚠️ **Important**: Keep your API key secure and never share it publicly.

## Step 5: Configure the Extension

1. Right-click the extension icon in Chrome's toolbar
2. Select **Options** from the context menu
3. Enter your OpenAI API key in the input field
4. Click **Save API Key**

You should see a "✓ Saved!" confirmation.

## Step 6: Use the Extension

1. Navigate to any web page you want to summarize
2. Click the extension icon in your Chrome toolbar
3. The glass drawer will slide in from the right
4. Click **Summarize Page**
5. Wait for the AI to process the page
6. Read your summary!

## Troubleshooting

### "Please set your OpenAI API key"
- Make sure you've completed Step 5 and saved your API key

### "Unable to extract content from this page"
- Some pages have security restrictions
- Try refreshing the page and clicking again
- Try a different website

### Summary takes too long
- Large pages may take 10-30 seconds to process
- Check your OpenAI API usage dashboard
- Verify your API key is valid and has credits

### Extension not appearing
- Make sure Developer mode is enabled
- Try refreshing the `chrome://extensions/` page
- Check that you selected the correct `build` folder

## Development

To develop and test with hot reloading:

```bash
npm run start
```

This starts a development server that watches for file changes.

## Update the Extension

After making changes:

1. Rebuild: `npm run build`
2. Go to `chrome://extensions/`
3. Click the reload icon on the extension card
4. Test your changes

## Uninstall

To remove the extension:

1. Go to `chrome://extensions/`
2. Find "Page Summary AI"
3. Click **Remove**

Your API key will be removed from Chrome storage.

