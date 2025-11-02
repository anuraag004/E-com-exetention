let automationInterval = null;
let currentStep = 0;
let isAutomationRunning = false;
let automationSettings = {};

// Common selectors for e-commerce sites
const commonSelectors = {
  // Product search
  searchInput: [
    'input[type="search"]',
    'input[name="search"]',
    'input[name="q"]',
    '#search',
    '.search-input',
    'input[placeholder*="search" i]',
    'input[placeholder*="Search" i]'
  ],
  searchButton: [
    'button[type="submit"]',
    'button[aria-label*="search" i]',
    '.search-button',
    'button:has(svg.search-icon)'
  ],
  
  // Product selection
  productLink: [
    'a[href*="/product"]',
    'a[href*="/p/"]',
    '.product-link',
    '.product-item a',
    'a.product-title'
  ],
  addToCartButton: [
    'button:contains("Add to Cart")',
    'button[aria-label*="add to cart" i]',
    '#add-to-cart',
    '.add-to-cart',
    'button[name="add"]',
    'input[value*="Add to Cart" i]',
    'button:has-text("Add to Cart")'
  ],
  
  // Cart & Checkout
  cartIcon: [
    '.cart-icon',
    '[aria-label*="cart" i]',
    '.shopping-cart',
    '#cart',
    'a[href*="/cart"]'
  ],
  checkoutButton: [
    'button:contains("Checkout")',
    'a:contains("Checkout")',
    '#checkout',
    '.checkout-button',
    'button[aria-label*="checkout" i]',
    'a[href*="/checkout"]'
  ],
  
  // Forms
  emailInput: [
    'input[type="email"]',
    'input[name="email"]',
    '#email'
  ],
  continueButton: [
    'button:contains("Continue")',
    'button[type="submit"]',
    'input[type="submit"]'
  ]
};

// Helper function to find element by multiple selectors
function findElement(selectors) {
  for (const selector of selectors) {
    try {
      // Try exact selector match first
      const element = document.querySelector(selector);
      if (element && isVisible(element)) {
        return element;
      }
      
      // Try case-insensitive text search for buttons
      if (selector.includes(':contains') || selector.includes('has-text')) {
        const allElements = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
        const searchText = selector.match(/"([^"]+)"/)?.[1] || '';
        for (const el of allElements) {
          if (el.textContent.toLowerCase().includes(searchText.toLowerCase()) && isVisible(el)) {
            return el;
          }
        }
      }
    } catch (e) {
      // Invalid selector, continue to next
      continue;
    }
  }
  
  // Fallback: search by text content
  return findElementByText(selectors);
}

function findElementByText(selectors) {
  const searchTerms = selectors.map(s => {
    const match = s.match(/:contains\("([^"]+)"\)/) || s.match(/has-text\("([^"]+)"\)/);
    return match ? match[1].toLowerCase() : null;
  }).filter(Boolean);

  if (searchTerms.length === 0) return null;

  const allClickable = document.querySelectorAll('button, a, input[type="button"], input[type="submit"], div[role="button"]');
  
  for (const element of allClickable) {
    const text = element.textContent.toLowerCase();
    for (const term of searchTerms) {
      if (text.includes(term) && isVisible(element)) {
        return element;
      }
    }
  }
  return null;
}

function isVisible(element) {
  if (!element) return false;
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && 
         style.visibility !== 'hidden' && 
         style.opacity !== '0' &&
         element.offsetWidth > 0 &&
         element.offsetHeight > 0;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function sendUpdate(status, log, statusType = 'info') {
  chrome.runtime.sendMessage({
    type: 'automation-update',
    status: status,
    log: log,
    statusType: statusType
  });
}

async function findAndClickProduct() {
  sendUpdate('Searching for products...', '🔍 Looking for products');
  
  // Try to find product links
  const productSelectors = [
    ...commonSelectors.productLink,
    'a[href*="/product"]',
    'a[href*="/item"]',
    '.product a',
    '[data-product-id] a'
  ];
  
  const productLink = findElement(productSelectors);
  if (productLink) {
    sendUpdate('Product found', `✅ Found product: ${productLink.textContent.trim()}`);
    productLink.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(automationSettings.delay);
    productLink.click();
    await sleep(automationSettings.delay * 2);
    return true;
  }
  
  sendUpdate('No product found on this page', '⚠️ Could not find a product link');
  return false;
}

async function searchForProduct(searchTerm) {
  if (!searchTerm) return false;
  
  sendUpdate(`Searching for: ${searchTerm}`, `🔍 Searching for "${searchTerm}"`);
  
  const searchInput = findElement(commonSelectors.searchInput);
  if (searchInput) {
    searchInput.value = searchTerm;
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    searchInput.dispatchEvent(new Event('change', { bubbles: true }));
    
    await sleep(500);
    
    const searchButton = findElement(commonSelectors.searchButton);
    if (searchButton) {
      searchButton.click();
      await sleep(automationSettings.delay * 2);
      return true;
    } else if (searchInput.form) {
      searchInput.form.submit();
      await sleep(automationSettings.delay * 2);
      return true;
    }
  }
  
  sendUpdate('Search input not found', '⚠️ Could not find search input');
  return false;
}

async function addToCart() {
  sendUpdate('Adding to cart...', '🛒 Attempting to add product to cart');
  
  await sleep(automationSettings.delay);
  
  const addButton = findElement(commonSelectors.addToCartButton);
  if (addButton) {
    addButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(500);
    addButton.click();
    sendUpdate('Added to cart', '✅ Clicked "Add to Cart" button');
    await sleep(automationSettings.delay * 2);
    return true;
  }
  
  sendUpdate('Add to Cart button not found', '⚠️ Could not find "Add to Cart" button');
  return false;
}

async function proceedToCheckout() {
  sendUpdate('Proceeding to checkout...', '💳 Looking for checkout option');
  
  // Try to find cart/checkout buttons
  const checkoutSelectors = [
    ...commonSelectors.checkoutButton,
    'a[href*="/checkout"]',
    'button:contains("Proceed")',
    'a:contains("View Cart")'
  ];
  
  await sleep(automationSettings.delay);
  
  // First try to go to cart
  const cartLink = findElement(commonSelectors.cartIcon);
  if (cartLink) {
    cartLink.click();
    sendUpdate('Navigated to cart', '✅ Clicked cart icon');
    await sleep(automationSettings.delay * 2);
  }
  
  // Then try checkout
  const checkoutButton = findElement(commonSelectors.checkoutButton);
  if (checkoutButton) {
    checkoutButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(500);
    checkoutButton.click();
    sendUpdate('Proceeded to checkout', '✅ Clicked checkout button');
    await sleep(automationSettings.delay * 2);
    return true;
  }
  
  sendUpdate('Checkout button not found', '⚠️ Could not find checkout button');
  return false;
}

async function runAutomationSteps() {
  if (!isAutomationRunning) return;
  
  try {
    currentStep++;
    
    if (automationSettings.autoFindProduct && currentStep === 1) {
      // Step 1: Search for product if search term provided
      if (automationSettings.productSearch) {
        await searchForProduct(automationSettings.productSearch);
        await sleep(automationSettings.delay * 2);
      }
      
      // Step 2: Find and click a product
      const found = await findAndClickProduct();
      if (!found && !automationSettings.productSearch) {
        sendUpdate('Waiting for product selection...', '⏳ Please manually select a product', 'info');
      }
    }
    
    if (automationSettings.autoAddToCart && currentStep >= 2) {
      // Step 3: Add to cart
      await addToCart();
    }
    
    if (automationSettings.autoCheckout && currentStep >= 3) {
      // Step 4: Proceed to checkout
      await proceedToCheckout();
      
      // Automation complete
      isAutomationRunning = false;
      chrome.runtime.sendMessage({
        type: 'automation-complete',
        message: 'Automation flow completed successfully!'
      });
      return;
    }
    
    // Continue automation if not complete
    if (isAutomationRunning && currentStep < 10) {
      automationInterval = setTimeout(runAutomationSteps, automationSettings.delay * 2);
    }
    
  } catch (error) {
    isAutomationRunning = false;
    chrome.runtime.sendMessage({
      type: 'automation-error',
      message: `Error: ${error.message}`
    });
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'start-automation') {
    if (isAutomationRunning) {
      sendResponse({ success: false, message: 'Automation already running' });
      return;
    }
    
    isAutomationRunning = true;
    automationSettings = request.settings;
    currentStep = 0;
    
    sendResponse({ success: true, message: 'Automation started' });
    
    // Start automation steps
    setTimeout(() => {
      runAutomationSteps();
    }, 1000);
    
  } else if (request.action === 'stop-automation') {
    isAutomationRunning = false;
    if (automationInterval) {
      clearTimeout(automationInterval);
      automationInterval = null;
    }
    sendResponse({ success: true, message: 'Automation stopped' });
  }
  
  return true; // Keep channel open for async response
});

// Show indicator when automation is ready
console.log('E-Commerce Automation Extension loaded');

