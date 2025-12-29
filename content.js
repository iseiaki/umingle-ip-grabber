(function() {
    const seenIPs = new Set();
    const cf = ['104.16','104.17','104.18','104.19','104.20','104.21','104.22','104.24','104.25','104.26','104.27','104.28','104.29','104.30','104.31','172.64','172.65','172.66','172.67','172.68','172.69','172.70','172.71'];

    function handleIP(ip) {
        if (!ip || ip.includes(':')) return;
        const isLocal = ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('127.') || ip.startsWith('172.16.') || ip.startsWith('169.254.');
        const isCF = cf.some(range => ip.startsWith(range));

        if (!isLocal && !isCF && !seenIPs.has(ip)) {
            seenIPs.add(ip);
            // "Shout" the IP so the bridge.js can hear it
            window.dispatchEvent(new CustomEvent("NEW_PEER_IP", { detail: { ip: ip } }));
        }
    }

    // Hook RTCPeerConnection to catch IPs instantly
    const OriginalPC = window.RTCPeerConnection;
    window.RTCPeerConnection = function(...args) {
        const pc = new OriginalPC(...args);
        pc.addEventListener('icecandidate', e => {
            if (e.candidate && e.candidate.candidate) {
                const match = e.candidate.candidate.match(/([0-9]{1,3}(\.[0-9]{1,3}){3})/);
                if (match) handleIP(match[1]);
            }
        });
        // High-speed stats polling (every 500ms)
        setInterval(async () => {
            try {
                const stats = await pc.getStats();
                stats.forEach(report => {
                    if (report.type === 'remote-candidate' && report.address) handleIP(report.address);
                });
            } catch(e){}
        }, 500);
        return pc;
    };
    console.log("Hook active. Bridge ready.");
})();