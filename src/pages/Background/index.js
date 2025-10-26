// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'openSummaryOverlay') {
        // Send message to content script to show overlay
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { action: 'showSummaryOverlay' });
            }
        });

        sendResponse({ success: true });
        return true;
    }

    if (request.action === 'extractPageContent') {
        // Extract page content
        chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
            if (tabs[0]) {
                try {
                    const results = await chrome.scripting.executeScript({
                        target: { tabId: tabs[0].id },
                        function: () => {
                            // Create a clone to avoid modifying the original page
                            const clone = document.cloneNode(true);

                            // Remove script and style elements from the clone
                            const scripts = clone.querySelectorAll('script, style, noscript, iframe, embed, object');
                            scripts.forEach(el => el.remove());

                            // Get main content from clone
                            let content = '';
                            const article = clone.querySelector('article');
                            const main = clone.querySelector('main');
                            const body = clone.body;

                            if (article) {
                                content = article.innerText;
                            } else if (main) {
                                content = main.innerText;
                            } else if (body) {
                                content = body.innerText;
                            } else {
                                content = '';
                            }

                            return {
                                text: content.trim().replace(/\s+/g, ' ')
                            };
                        }
                    });

                    sendResponse({
                        text: results[0].result.text,
                        title: tabs[0].title,
                        url: tabs[0].url
                    });
                } catch (err) {
                    sendResponse({
                        error: 'Cannot access page content. ' + err.message
                    });
                }
            }
        });

        return true; // Keep channel open for async response
    }

    if (request.action === 'summarize') {
        // This will be handled by the popup
        sendResponse({ success: true });
        return true;
    }
});
