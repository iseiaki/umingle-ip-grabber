// This script has access to chrome.runtime
window.addEventListener("NEW_PEER_IP", (event) => {
    const ip = event.detail.ip;
    chrome.runtime.sendMessage({type: "LOOKUP_IP", ip: ip}, (data) => {
        if (data && data.success) {
            console.log(`%c [PEER DETECTED] `, 'background: #27ae60; color: #fff; font-weight: bold; padding: 2px 5px;');
            console.table({
                "IP": ip,
                "Location": `${data.city}, ${data.country}`,
                "ISP": data.isp
            });
        }
    });
});