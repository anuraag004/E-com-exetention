# E-Commerce Testing Automation Chrome Extension

A Chrome extension for automated testing of e-commerce websites. This extension allows you to navigate to any e-commerce site and automate the product purchase flow for testing purposes.

## Features

- 🛒 **Navigate to any e-commerce website**
- 🔍 **Automated product search**
- 🛍️ **Automatic "Add to Cart" functionality**
- 💳 **Automated checkout process**
- ⚙️ **Configurable automation steps**
- 📊 **Real-time status updates and logging**

## Installation

1. **Clone or download this repository**

2. **Open Chrome Extensions page**
   - Open Chrome and navigate to `chrome://extensions/`
   - Or go to: Menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

5. **Add Icons (Optional)**
   - Create an `icons` folder in the extension directory
   - Add three PNG files:
     - `icon16.png` (16x16 pixels)
     - `icon48.png` (48x48 pixels)
     - `icon128.png` (128x128 pixels)
   - Or you can use any online icon generator

## Usage

1. **Open the Extension**
   - Click the extension icon in your Chrome toolbar
   - The popup will open

2. **Navigate to E-Commerce Site**
   - Enter the URL of the e-commerce website
   - Click "Navigate" to open the site in a new tab

3. **Configure Automation**
   - Select which automation steps to enable:
     - ✅ Auto-find product
     - ✅ Auto-add to cart
     - ✅ Auto-checkout
   - (Optional) Enter a product search term
   - Set delay between steps (default: 2000ms)

4. **Start Automation**
   - Make sure you're on the e-commerce website tab
   - Click "Start Automation"
   - Watch the real-time status and log updates

5. **Stop Automation**
   - Click "Stop Automation" at any time to halt the process

## How It Works

The extension uses content scripts to interact with web pages. It automatically detects common e-commerce elements like:

- Search inputs and buttons
- Product links
- "Add to Cart" buttons
- Cart icons
- Checkout buttons

The automation follows these steps:
1. Search for products (if search term provided)
2. Find and click on a product
3. Add the product to cart
4. Proceed to checkout

## Supported Websites

The extension is designed to work with most e-commerce websites including:
- Amazon
- eBay
- Shopify stores
- WooCommerce sites
- Custom e-commerce platforms

*Note: Some websites may have unique element structures. The extension tries to handle common patterns, but manual intervention may be needed for some sites.*

## Configuration

You can customize the automation by:
- Enabling/disabling specific automation steps
- Setting custom delays between actions
- Providing product search terms
- Adjusting the timing based on website response speed

## Important Notes

⚠️ **This extension is for testing purposes only**
- Always use in a controlled testing environment
- Do not use for actual purchases without proper authorization
- Test on staging/test sites when possible
- Be mindful of rate limiting and website policies

## Troubleshooting

**Extension not working?**
- Make sure you're on an e-commerce page
- Check the browser console for errors
- Verify the extension has proper permissions

**Automation not finding elements?**
- Some sites may use custom selectors
- Try manually navigating closer to the target page first
- Check the log output for specific error messages

**Slow automation?**
- Increase the delay between steps
- Check your internet connection
- Some sites may have heavy JavaScript that needs time to load

## File Structure

```
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── content.js            # Page automation script
├── background.js         # Background service worker
├── styles.css            # Popup styling
├── icons/                # Extension icons (create this folder)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md            # This file
```

## Development

To modify or extend the extension:

1. Edit the relevant files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test your changes

## License

This project is provided as-is for testing and educational purposes.

## Contributing

Feel free to fork and modify this extension for your specific testing needs.

