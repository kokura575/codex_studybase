// Content Script - Phase 1: Prototype
// window.aiとの連携とテキスト予測の基本実装

console.log('LLM Context Predict - Content Script loaded');

// グローバル変数
let aiSession = null;
let isWindowAIAvailable = false;
let isExtensionEnabled = true;
let predictionCount = 0;

// 既に監視済みの要素を追跡するためのWeakSet
const observedInputs = new WeakSet();

// window.aiの利用可能性チェック
async function initializeWindowAI() {
    console.log('Checking window.ai availability...');

    try {
        // window.aiの存在確認
        if (!window.ai || !window.ai.languageModel) {
            console.warn('window.ai is not available in this browser');
            isWindowAIAvailable = false;

            // Background Scriptに通知
            chrome.runtime.sendMessage({
                type: 'WINDOW_AI_STATUS',
                available: false,
                error: 'window.ai not found'
            }).catch(() => {
                // エラーを無視（Background Scriptが応答しない場合）
            });

            return false;
        }

        // Capabilitiesのチェック
        const capabilities = await window.ai.languageModel.capabilities();
        console.log('window.ai capabilities:', capabilities);

        if (capabilities.available === 'no') {
            console.warn('Language model is not available');
            isWindowAIAvailable = false;

            chrome.runtime.sendMessage({
                type: 'WINDOW_AI_STATUS',
                available: false,
                error: 'Language model not available'
            }).catch(() => { });

            return false;
        }

        if (capabilities.available === 'after-download') {
            console.log('Language model needs to be downloaded first');
            // ダウンロードが必要な場合でも、セッション作成を試みる
        }

        // セッション作成
        console.log('Creating AI session...');
        aiSession = await window.ai.languageModel.create({
            temperature: 0.7,
            topK: 3
        });

        console.log('✓ window.ai session created successfully');
        isWindowAIAvailable = true;

        // Background Scriptに通知
        chrome.runtime.sendMessage({
            type: 'WINDOW_AI_STATUS',
            available: true,
            capabilities: capabilities
        }).catch(() => { });

        return true;

    } catch (error) {
        console.error('Error initializing window.ai:', error);
        isWindowAIAvailable = false;

        chrome.runtime.sendMessage({
            type: 'WINDOW_AI_STATUS',
            available: false,
            error: error.message
        }).catch(() => { });

        return false;
    }
}

// テキスト予測を生成
async function generatePrediction(context) {
    if (!isExtensionEnabled) {
        return null;
    }

    if (!isWindowAIAvailable || !aiSession) {
        console.warn('AI session not available');
        return null;
    }

    try {
        // プロンプトの構築
        const prompt = `以下のテキストの続きを、自然な日本語で1〜5単語程度予測してください。続きの部分だけを出力してください。\n\nテキスト: ${context}`;

        console.log('Generating prediction for:', context);

        // 予測生成
        const result = await aiSession.prompt(prompt);

        console.log('Prediction result:', result);

        // 予測生成数をカウント
        predictionCount++;
        chrome.storage.local.set({ predictionCount: predictionCount }).catch(() => { });

        return result.trim();

    } catch (error) {
        console.error('Error generating prediction:', error);
        return null;
    }
}

// テキスト入力要素を監視
function observeTextInputs() {
    // textareaとinput[type="text"]を取得
    const textInputs = document.querySelectorAll('textarea, input[type="text"], input[type="search"]');

    console.log(`Found ${textInputs.length} text input elements`);

    textInputs.forEach(input => {
        // 既に監視済みかチェック
        if (observedInputs.has(input)) {
            return;
        }

        // 監視済みとしてマーク
        observedInputs.add(input);

        // 入力イベントリスナーを追加
        input.addEventListener('input', async (event) => {
            if (!isExtensionEnabled) {
                return;
            }

            const text = event.target.value;

            // 最低限の長さチェック
            if (text.length < 3) {
                return;
            }

            console.log('Input detected:', text);

            // 予測を生成
            const prediction = await generatePrediction(text);

            if (prediction) {
                console.log('📝 Prediction:', prediction);

                // Phase 1ではコンソールに出力のみ
                // Phase 2でUIを実装する

                // Background Scriptに通知
                chrome.runtime.sendMessage({
                    type: 'PREDICTION_REQUEST',
                    text: text,
                    prediction: prediction
                }).catch(() => { });
            }
        });
    });
}

// ポップアップUIからのメッセージを受信
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_AI_STATUS') {
        sendResponse({ available: isWindowAIAvailable });
    }

    if (request.type === 'TOGGLE_EXTENSION') {
        isExtensionEnabled = request.enabled;
        console.log('Extension', isExtensionEnabled ? 'enabled' : 'disabled');
        sendResponse({ success: true });
    }

    return true;
});

// 初期化
(async function initialize() {
    console.log('Initializing LLM Context Predict...');

    // 設定を読み込む
    chrome.storage.local.get(['enabled', 'predictionCount'], (result) => {
        isExtensionEnabled = result.enabled !== undefined ? result.enabled : true;
        predictionCount = result.predictionCount || 0;
        console.log('Settings loaded:', { isExtensionEnabled, predictionCount });
    });

    // window.aiの初期化
    const aiReady = await initializeWindowAI();

    if (aiReady) {
        console.log('✓ AI ready, observing text inputs...');

        // テキスト入力の監視を開始
        observeTextInputs();

        // 動的に追加される要素も監視
        const observer = new MutationObserver(() => {
            observeTextInputs();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        console.log('✓ LLM Context Predict initialized successfully');
    } else {
        console.error('✗ Failed to initialize AI');
        console.log('Please make sure:');
        console.log('1. You are using Chrome 122 or later');
        console.log('2. window.ai API is enabled in your browser');
        console.log('3. Gemini Nano model is available');
    }
})();

