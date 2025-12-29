chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
    // This allows the content script (running in MAIN world) to talk to us
    if (request.type === "LOOKUP_IP") {
        fetch(`https://ipwhois.app/json/${request.ip}`)
            .then(r => r.json())
            .then(data => sendResponse(data))
            .catch(err => sendResponse({success: false, error: err}));
        return true; // Keep channel open for async response
    }
});

// Since MAIN world scripts can't use chrome.runtime.sendMessage easily, 
// we'll use a standard internal message listener too.
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === "LOOKUP_IP") {
        fetch(`https://ipwhois.app/json/${request.ip}`)
            .then(r => r.json())
            .then(sendResponse);
        return true;
    }
});