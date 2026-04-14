// Background Service Worker
// window.aiの初期化とセッション管理

console.log('LLM Context Predict Extension - Background Service Worker loaded');

// window.aiの利用可能性チェック
async function checkWindowAI() {
  try {
    // Service Workerではwindow.aiに直接アクセスできないため、
    // Content Scriptからのメッセージを待つ
    console.log('Background: Waiting for window.ai availability check from content script');
  } catch (error) {
    console.error('Background: Error checking window.ai:', error);
  }
}

// Content Scriptからのメッセージを受信
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background: Received message:', request);
  
  if (request.type === 'WINDOW_AI_STATUS') {
    console.log('Background: window.ai status -', request.available ? 'Available' : 'Not available');
    if (request.available) {
      console.log('Background: window.ai capabilities:', request.capabilities);
    }
    sendResponse({ received: true });
  }
  
  if (request.type === 'PREDICTION_REQUEST') {
    console.log('Background: Prediction requested for text:', request.text);
    // 現時点ではログのみ。実際の予測はContent Scriptで処理
    sendResponse({ status: 'logged' });
  }
  
  return true; // 非同期レスポンスを有効化
});

// 拡張機能のインストール時
chrome.runtime.onInstalled.addListener((details) => {
  console.log('LLM Context Predict Extension installed:', details.reason);
  
  // デフォルト設定を保存
  chrome.storage.local.set({
    enabled: true,
    debounceMs: 150,
    maxContextLength: 2000
  }, () => {
    console.log('Default settings saved');
  });
});

checkWindowAI();
