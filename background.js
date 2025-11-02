// Background service worker for Chrome extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('E-Commerce Automation Extension installed');
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Forward automation updates to popup if open
  if (message.type === 'automation-update' || 
      message.type === 'automation-complete' || 
      message.type === 'automation-error') {
    // The popup will receive this via onMessage listener
    return true;
  }
  return true;
});

