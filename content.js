async function main() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('chatbot.css');
    document.head.appendChild(link);

    const response = await fetch(chrome.runtime.getURL('chatbot.html'));
    const html = await response.text();
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    initializeChatbot();
}

function initializeChatbot() {
    const url = window.location.href;
    const match = url.match(/problems\/(.*?)\//);
    if (match && match[1]) {
        chrome.storage.local.set({ currentProblem: match[1] });
    }

    const hintBtn = document.getElementById('hint-btn');
    const solutionBtn = document.getElementById('solution-btn');
    const complexityBtn = document.getElementById('complexity-btn');
    const responseContent = document.querySelector('#mentor-response .response-content');
    const mentorBox = document.getElementById('mentor-box');
    const closeBtn = document.getElementById('close-btn');
    const minimizeBtn = document.getElementById('minimize-btn');
    const mainContent = [document.getElementById('mentor-response'), document.getElementById('mentor-buttons')];

    const handleApiCall = (messageType, responseKey) => {
        responseContent.innerHTML = `
            <div class="spinner-container" style="display: flex;">
                <div class="spinner"></div>
            </div>`;

        chrome.runtime.sendMessage({ type: messageType }, (response) => {
            // ** THE FIX IS HERE **
            // First, check if a communication error occurred.
            if (chrome.runtime.lastError) {
                console.error("Communication error:", chrome.runtime.lastError.message);
                responseContent.innerHTML = `<p>Error: Could not connect to the background script. Make sure the extension is installed correctly.</p>`;
                return;
            }

            // Now, handle the response as usual.
            if (response && response[responseKey]) {
                const fullText = response[responseKey];
                if (fullText.includes('[CODE_START]')) {
                    const parts = fullText.split('[CODE_START]');
                    const explanation = parts[0];
                    const code = parts[1].split('[CODE_END]')[0].trim();
                    
                    responseContent.innerHTML = '';
                    const explanationEl = document.createElement('p');
                    const codeContainer = document.createElement('pre');
                    const codeEl = document.createElement('code');
                    codeContainer.className = 'code-block';
                    codeContainer.appendChild(codeEl);
                    responseContent.appendChild(explanationEl);
                    responseContent.appendChild(codeContainer);
                    
                    typewriterEffect(explanationEl, explanation.trim());
                    typewriterEffect(codeEl, code, true);
                    addCopyButton(codeContainer, code);
                } else {
                    const pTag = document.createElement('p');
                    responseContent.innerHTML = '';
                    responseContent.appendChild(pTag);
                    typewriterEffect(pTag, fullText);
                }
            } else {
                responseContent.innerHTML = '<p>Sorry, an error occurred. Is the backend server running?</p>';
            }
        });
    };

    if(hintBtn) hintBtn.addEventListener('click', () => handleApiCall("getHint", "hint"));
    if(solutionBtn) solutionBtn.addEventListener('click', () => handleApiCall("getSolution", "solution"));
    if(complexityBtn) complexityBtn.addEventListener('click', () => handleApiCall("getComplexity", "complexity"));
    if(closeBtn) closeBtn.addEventListener('click', () => mentorBox.style.display = 'none');
    if(minimizeBtn) minimizeBtn.addEventListener('click', () => mainContent.forEach(el => el.style.display = el.style.display === 'none' ? '' : 'none'));

    makeDraggable();
}

function typewriterEffect(element, text, isCode = false) {
    let i = 0;
    element.textContent = '';
    const speed = isCode ? 15 : 30;
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

function addCopyButton(container, codeToCopy) {
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    container.appendChild(copyBtn);
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(codeToCopy);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
    });
}

function typewriterEffect(element, text, isCode = false) { /* ... ye function same rahega ... */ }
function addCopyButton(container, codeToCopy) { /* ... ye function same rahega ... */ }

function makeDraggable() {
    const mentorBox = document.getElementById('mentor-box');
    const mentorHeader = document.getElementById('mentor-header');
    let isDragging = false, hasBeenDragged = false, offsetX, offsetY;

    if (!mentorHeader || !mentorBox) return;

    mentorHeader.addEventListener('mousedown', (e) => {
        if (!hasBeenDragged) {
            const rect = mentorBox.getBoundingClientRect();
            mentorBox.style.top = `${rect.top}px`;
            mentorBox.style.left = `${rect.left}px`;
            mentorBox.style.right = 'auto';
            mentorBox.style.bottom = 'auto';
            hasBeenDragged = true;
        }
        isDragging = true;
        offsetX = e.clientX - mentorBox.offsetLeft;
        offsetY = e.clientY - mentorBox.offsetTop;
        mentorHeader.style.cursor = 'grabbing';
    });
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        mentorBox.style.left = `${e.clientX - offsetX}px`;
        mentorBox.style.top = `${e.clientY - offsetY}px`;
    });
    document.addEventListener('mouseup', () => {
        isDragging = false;
        mentorHeader.style.cursor = 'move';
    });
}



// NAYA FUNCTION RESIZING KE LIYE
function makeResizable() {
    const mentorBox = document.getElementById('mentor-box');
    const resizeHandle = document.getElementById('resize-handle');
    let isResizing = false;
    let originalMouseX, originalMouseY, originalWidth, originalHeight;

    if (!resizeHandle || !mentorBox) return;

    resizeHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        isResizing = true;
        originalMouseX = e.clientX;
        originalMouseY = e.clientY;
        originalWidth = mentorBox.offsetWidth;
        originalHeight = mentorBox.offsetHeight;

        document.addEventListener('mousemove', resize);
        document.addEventListener('mouseup', stopResize);
    });

    function resize(e) {
        if (!isResizing) return;
        const width = originalWidth + (e.clientX - originalMouseX);
        const height = originalHeight + (e.clientY - originalMouseY);
        // Minimum size set karein
        if (width > 350) {
            mentorBox.style.width = `${width}px`;
        }
        if (height > 250) {
            mentorBox.style.height = `${height}px`;
        }
    }

    function stopResize() {
        isResizing = false;
        document.removeEventListener('mousemove', resize);
        document.removeEventListener('mouseup', stopResize);
    }
}

main();

// In functions ko neeche paste kar dein taaki upar ka code saaf dikhe
function typewriterEffect(element, text, isCode = false) {
    let i = 0;
    element.textContent = '';
    const speed = isCode ? 15 : 30;
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

function addCopyButton(container, codeToCopy) {
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    container.appendChild(copyBtn);
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(codeToCopy);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
    });
}