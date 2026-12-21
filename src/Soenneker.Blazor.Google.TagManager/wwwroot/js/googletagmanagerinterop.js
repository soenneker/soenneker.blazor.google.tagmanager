function getDataLayer() {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
}

function toConsentState(settings, includeWaitForUpdate) {
    const state = {
        ad_storage: settings.adStorage ? "granted" : "denied",
        analytics_storage: settings.analyticsStorage ? "granted" : "denied",
        ad_user_data: settings.adUserData ? "granted" : "denied",
        ad_personalization: settings.adPersonalization ? "granted" : "denied"
    };

    if (includeWaitForUpdate && Number.isInteger(settings.waitForUpdateMilliseconds) && settings.waitForUpdateMilliseconds > 0) {
        state.wait_for_update = settings.waitForUpdateMilliseconds;
    }

    return state;
}

function gtag() {
    getDataLayer().push(arguments);
}

function pushConsent(command, settings, includeWaitForUpdate) {
    gtag("consent", command, toConsentState(settings, includeWaitForUpdate));
}

export function init(gtmId) {
    const scripts = document.scripts;
    for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src;
        if (!src) {
            continue;
        }

        const url = new URL(src, document.baseURI);
        if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtm.js" && url.searchParams.get("id") === gtmId) {
            return;
        }
    }

    getDataLayer().push({
        "gtm.start": Date.now(),
        event: "gtm.js"
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId);

    const firstScript = document.getElementsByTagName("script")[0];
    if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
    } else {
        document.head.appendChild(script);
    }
}

export function setDefaultConsent(settings) {
    pushConsent("default", settings, true);
}

export function updateConsent(settings) {
    pushConsent("update", settings, false);
}

export function pushEvent(eventData) {
    getDataLayer().push(eventData);
}
