# Quick Start Guide

## 🚀 Installation Steps

1. **Open Chrome Extensions**
   - Type `chrome://extensions/` in your address bar
   - Or: Menu (⋮) → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle switch in top-right corner

3. **Load Extension**
   - Click "Load unpacked"
   - Select this folder: `automaition`

4. **Add Icons (Optional)**
   - Create or download 3 PNG icons (16x16, 48x48, 128x128)
   - Place them in the `icons` folder
   - Or ignore this step (extension works without icons)

## 📝 How to Use

1. Click the extension icon in Chrome toolbar
2. Enter an e-commerce website URL (e.g., `amazon.com`)
3. Click "Navigate" to open the site
4. Configure automation steps (check/uncheck as needed)
5. (Optional) Enter a product search term
6. Click "Start Automation"
7. Watch the automation in action!

## 🎯 Example Workflow

```
1. Enter URL: "amazon.com"
2. Navigate → Opens Amazon in new tab
3. Search term: "laptop" (optional)
4. Check: ✓ Auto-find product
          ✓ Auto-add to cart
          ✓ Auto-checkout
5. Start Automation
```

## ⚠️ Important Notes

- Use only on test/staging websites
- Some sites may need manual intervention
- Adjust delays if automation is too fast/slow
- Check the log output for detailed status

## 🛠️ Troubleshooting

**Extension not loading?**
- Make sure all files are in the same folder
- Check that manifest.json is valid JSON

**Automation not working?**
- Ensure you're on an e-commerce page
- Check browser console (F12) for errors
- Try increasing the delay setting

**Need help?**
- Check the main README.md for detailed documentation

