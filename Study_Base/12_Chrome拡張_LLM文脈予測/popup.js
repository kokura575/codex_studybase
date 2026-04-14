// Popup UI Script

// ステータス要素
const aiIndicator = document.getElementById('ai-indicator');
const aiStatus = document.getElementById('ai-status');
const predictionCount = document.getElementById('prediction-count');
const enableToggle = document.getElementById('enable-toggle');
const toggleSwitch = enableToggle.querySelector('.toggle-switch');

// 設定を読み込む
chrome.storage.local.get(['enabled', 'predictionCount'], (result) => {
    const enabled = result.enabled !== undefined ? result.enabled : true;

    if (enabled) {
        toggleSwitch.classList.add('active');
    } else {
        toggleSwitch.classList.remove('active');
    }

    // 予測生成数を表示
    predictionCount.textContent = result.predictionCount || 0;
});

// 有効/無効の切り替え
enableToggle.addEventListener('click', () => {
    const isActive = toggleSwitch.classList.toggle('active');

    chrome.storage.local.set({ enabled: isActive }, () => {
        console.log('Extension', isActive ? 'enabled' : 'disabled');
    });

    // Content Scriptに通知
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                type: 'TOGGLE_EXTENSION',
                enabled: isActive
            });
        }
    });
});

// window.aiのステータスをチェック
async function checkAIStatus() {
    try {
        // Content Scriptにステータスを問い合わせ
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    type: 'GET_AI_STATUS'
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        aiStatus.textContent = '利用不可';
                        aiIndicator.classList.remove('active');
                        aiIndicator.classList.add('inactive');
                        return;
                    }

                    if (response && response.available) {
                        aiStatus.textContent = '利用可能';
                        aiIndicator.classList.remove('inactive');
                        aiIndicator.classList.add('active');
                    } else {
                        aiStatus.textContent = '利用不可';
                        aiIndicator.classList.remove('active');
                        aiIndicator.classList.add('inactive');
                    }
                });
            }
        });
    } catch (error) {
        console.error('Error checking AI status:', error);
        aiStatus.textContent = 'エラー';
        aiIndicator.classList.remove('active');
        aiIndicator.classList.add('inactive');
    }
}

// ポップアップ表示時にステータスをチェック
checkAIStatus();

// 定期的にカウントを更新
setInterval(() => {
    chrome.storage.local.get(['predictionCount'], (result) => {
        predictionCount.textContent = result.predictionCount || 0;
    });
}, 1000);
