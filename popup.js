let isAutomationRunning = false;

document.addEventListener('DOMContentLoaded', () => {
  const navigateBtn = document.getElementById('navigate-btn');
  const startBtn = document.getElementById('start-automation');
  const stopBtn = document.getElementById('stop-automation');
  const websiteUrlInput = document.getElementById('website-url');
  const productSearchInput = document.getElementById('product-search');
  const delayInput = document.getElementById('delay');
  const statusDiv = document.getElementById('status');
  const logDiv = document.getElementById('log');

  // Load saved settings
  chrome.storage.local.get(['websiteUrl', 'productSearch', 'delay'], (result) => {
    if (result.websiteUrl) websiteUrlInput.value = result.websiteUrl;
    if (result.productSearch) productSearchInput.value = result.productSearch;
    if (result.delay) delayInput.value = result.delay;
  });

  // Navigate to URL
  navigateBtn.addEventListener('click', async () => {
    const url = websiteUrlInput.value.trim();
    if (!url) {
      updateStatus('Please enter a valid URL', 'error');
      return;
    }

    try {
      // Ensure URL has protocol
      const fullUrl = url.startsWith('http') ? url : `https://${url}`;
      const tab = await chrome.tabs.create({ url: fullUrl });
      updateStatus(`Navigated to ${fullUrl}`, 'success');
      chrome.storage.local.set({ websiteUrl: fullUrl });
    } catch (error) {
      updateStatus(`Error: ${error.message}`, 'error');
    }
  });

  // Start automation
  startBtn.addEventListener('click', async () => {
    if (isAutomationRunning) return;

    const url = websiteUrlInput.value.trim();
    if (!url) {
      updateStatus('Please enter a website URL first', 'error');
      return;
    }

    isAutomationRunning = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;

    const settings = {
      autoFindProduct: document.getElementById('auto-find-product').checked,
      autoAddToCart: document.getElementById('auto-add-to-cart').checked,
      autoCheckout: document.getElementById('auto-checkout').checked,
      productSearch: productSearchInput.value.trim(),
      delay: parseInt(delayInput.value) || 2000
    };

    // Save settings
    chrome.storage.local.set({
      websiteUrl: url,
      productSearch: settings.productSearch,
      delay: settings.delay
    });

    try {
      // Get current active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        updateStatus('No active tab found', 'error');
        resetControls();
        return;
      }

      // Send message to content script to start automation
      updateStatus('Starting automation...', 'info');
      addLog('🚀 Automation started');
      
      chrome.tabs.sendMessage(tab.id, {
        action: 'start-automation',
        settings: settings
      }, (response) => {
        if (chrome.runtime.lastError) {
          updateStatus('Error: Make sure you are on an e-commerce page', 'error');
          addLog('❌ ' + chrome.runtime.lastError.message);
          resetControls();
        } else if (response && response.success) {
          updateStatus('Automation started successfully', 'success');
          addLog('✅ ' + response.message);
        }
      });

      // Listen for automation updates
      chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'automation-update') {
          updateStatus(message.status, message.statusType || 'info');
          addLog(message.log);
        } else if (message.type === 'automation-complete') {
          updateStatus('Automation completed', 'success');
          addLog('✅ ' + message.message);
          resetControls();
        } else if (message.type === 'automation-error') {
          updateStatus('Automation error', 'error');
          addLog('❌ ' + message.message);
          resetControls();
        }
      });

    } catch (error) {
      updateStatus(`Error: ${error.message}`, 'error');
      addLog('❌ ' + error.message);
      resetControls();
    }
  });

  // Stop automation
  stopBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) {
        chrome.tabs.sendMessage(tab.id, { action: 'stop-automation' });
      }
      resetControls();
      updateStatus('Automation stopped', 'info');
      addLog('⏹️ Automation stopped by user');
    } catch (error) {
      updateStatus(`Error stopping: ${error.message}`, 'error');
    }
  });

  function resetControls() {
    isAutomationRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }

  function updateStatus(message, type = 'info') {
    statusDiv.textContent = message;
    statusDiv.className = `status status-${type}`;
  }

  function addLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.textContent = `[${timestamp}] ${message}`;
    logDiv.appendChild(logEntry);
    logDiv.scrollTop = logDiv.scrollHeight;
    
    // Keep only last 20 log entries
    while (logDiv.children.length > 20) {
      logDiv.removeChild(logDiv.firstChild);
    }
  }

  // Allow Enter key to navigate
  websiteUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      navigateBtn.click();
    }
  });
});

