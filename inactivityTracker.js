const lastCheckedMessage = document.getElementById("last-checked");
const lastCheckedKey = "moneywise:last-checked-at";
const now = Date.now();
const previousCheck = Number(localStorage.getItem(lastCheckedKey));

if (Number.isFinite(previousCheck) && previousCheck > 0) {
    lastCheckedMessage.textContent = `You last checked this website ${formatElapsedTime(now - previousCheck)} ago.`;
} else {
    lastCheckedMessage.textContent = "This is your first visit.";
}

localStorage.setItem(lastCheckedKey, String(now));

function formatElapsedTime(milliseconds) {
    const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
    if (seconds < 60) {
        return "less than a minute";
    }

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours} ${hours === 1 ? "hour" : "hours"}`;
    }

    const days = Math.floor(hours / 24);
    return `${days} ${days === 1 ? "day" : "days"}`;
}
