let isDragging = false;
let currentX;
let currentY;
let initialX;
let initialY;

// Make button draggable
const makeDraggable = (button) => {
    button.addEventListener('mousedown', (e) => {
        // Only allow dragging from certain areas to avoid interfering with clicks
        if (e.target.tagName === 'SPAN' || e.target.tagName === 'SVG') {
            isDragging = true;
            button.style.cursor = 'grabbing';

            const rect = button.getBoundingClientRect();
            initialX = e.clientX - rect.left;
            initialY = e.clientY - rect.top;
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            button.style.left = (e.clientX - initialX) + 'px';
            button.style.top = (e.clientY - initialY) + 'px';
            button.style.right = 'auto';
            button.style.bottom = 'auto';
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        button.style.cursor = 'move';
    });
};

// Create and inject floating button
const createFloatingButton = () => {
    // Remove existing button if any
    const existingBtn = document.getElementById('page-summary-btn');
    if (existingBtn) {
        existingBtn.remove();
    }

    const button = document.createElement('button');
    button.id = 'page-summary-btn';
    button.className = 'page-summary-floating-btn';
    button.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="12" y1="18" x2="12" y2="12"></line>
      <line x1="9" y1="15" x2="15" y2="15"></line>
    </svg>
    <span>Summarize Page</span>
  `;

    // Add click handler that doesn't interfere with dragging
    button.addEventListener('click', async (e) => {
        if (!isDragging) {
            // Send message to open popup
            chrome.runtime.sendMessage({ action: 'openSummaryOverlay' });
        }
    });

    // Make it draggable
    makeDraggable(button);

    document.body.appendChild(button);
};

// Create button when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFloatingButton);
} else {
    createFloatingButton();
}

// Listen for overlay messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'showSummaryOverlay') {
        // Create overlay div
        const overlay = document.createElement('div');
        overlay.id = 'page-summary-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 2147483646;
            display: flex;
            justify-content: center;
            align-items: center;
        `;

        // Create resizable container for popup
        const container = document.createElement('div');
        container.id = 'summary-container';
        container.style.cssText = `
            width: 70vw;
            height: 70vh;
            min-width: 400px;
            min-height: 400px;
            max-width: 90vw;
            max-height: 90vh;
            position: relative;
            background: rgba(255, 255, 255, 0.75);
            backdrop-filter: blur(20px) saturate(180%);
            -webkit-backdrop-filter: blur(20px) saturate(180%);
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
            border: 1px solid rgba(0, 0, 0, 0.1);
            resize: both;
            overflow: auto;
        `;

        // Load popup content in iframe
        const iframe = document.createElement('iframe');
        iframe.src = chrome.runtime.getURL('popup.html');
        iframe.style.cssText = `
            width: 100%;
            height: 100%;
            border: none;
            border-radius: 8px;
        `;

        container.appendChild(iframe);
        overlay.appendChild(container);
        document.body.appendChild(overlay);

        // Close on click outside
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.remove();
            }
        });

        // Listen for close message from iframe
        window.addEventListener('message', (event) => {
            if (event.data && event.data.action === 'closeOverlay') {
                overlay.remove();
            }
        });
    }

    if (request.action === 'closeOverlay') {
        const overlay = document.getElementById('page-summary-overlay');
        if (overlay) {
            overlay.remove();
        }
    }
});
