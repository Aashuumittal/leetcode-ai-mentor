chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    let endpoint = '';
    let responseKey = '';

    if (request.type === "getHint") {
        endpoint = 'http://localhost:9092/get-hint';
        responseKey = 'hint';
    } else if (request.type === "getSolution") {
        endpoint = 'http://localhost:9092/get-solution';
        responseKey = 'solution';
    } else if (request.type === "getComplexity") {
        endpoint = 'http://localhost:9092/get-complexity';
        responseKey = 'complexity';
    }

    if (!endpoint) return true;

    chrome.storage.local.get("currentProblem", (data) => {
        if (data.currentProblem) {
            fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ problem: data.currentProblem }),
            })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(data => {
                let responseObject = {};
                responseObject[responseKey] = data[responseKey] || data[Object.keys(data)[0]];
                sendResponse(responseObject);
            })
            .catch(error => {
                console.error("Background Script Error:", error);
                sendResponse({ [responseKey]: `Error: ${error.message}` });
            });
        } else {
            sendResponse({ [responseKey]: "Could not find the current problem." });
        }
    });

    return true; // Important for async sendResponse
});