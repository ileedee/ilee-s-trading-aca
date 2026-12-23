if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js")
            .then(() => console.log("Trading Made Easy app ready"))
            .catch((err) => console.log("Service worker failed", err));
    });
}

let deferredPrompt;
const installBtn = document.getElementById("installBtn");

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = "inline-block";
});

installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) {
        alert("On iPhone: Tap the Share button, then tap 'Add to Home Screen'");
        return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log("Install choice:", outcome);

    deferredPrompt = null;
    installBtn.style.display = "none";
});

window.addEventListener("appinstalled", () => {
    installBtn.style.display = "none";
    alert("Trading Made Easy installed successfully");
});

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isInstalled = window.matchMedia("(display-mode: standalone)").matches;

if (isIOS && !isInstalled) {
    installBtn.style.display = "inline-block";
}