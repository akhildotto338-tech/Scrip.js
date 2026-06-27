// ==UserScript==
// @name         Aincrad Mods Ad-Bypass Script
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Bypass ads and shorteners for Aincrad Mods key generation
// @author       Manus
// @match        https://aincradmods.com/*
// @match        https://aincrad.decryptvpn.xyz/*
// @match        https://precisosaberinvestir.com.br/*
// @match        https://encurtarapido.com/*
// @match        *://*encurtarapido.com/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const CONFIG = {
        CLICK_COOLDOWN: 2000, // 2 seconds between clicks
        TIMER_WAIT_SECONDS: 15, // Default wait for timers
        MAX_ATTEMPTS: 60
    };

    const CLICK_KEYWORDS = [
        "clique aqui para continuar", "prosseguir", "click here to continue",
        "continue", "next", "proximo", "claim", "submit", "get key"
    ];

    const FINAL_BUTTON_KEYWORDS = [
        "obter link", "get link", "final link", "ir para o link"
    ];

    const TIMER_INDICATORS = [
        "seu link está quase pronto", "your link is almost ready",
        "please wait", "por favor aguarde", "#timer", ".countdown"
    ];

    let lastClickTime = 0;
    let timerPhaseActive = false;

    function simulateHumanClick(el) {
        if (!el || el.offsetParent === null) return;
        console.log("Manus Bypass: Clicking element", el);
        const rect = el.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const opts = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y };
        el.dispatchEvent(new MouseEvent('mousedown', opts));
        el.dispatchEvent(new MouseEvent('mouseup', opts));
        el.dispatchEvent(new MouseEvent('click', opts));
        if (typeof el.click === 'function') el.click();
    }

    function showToast(message) {
        let toast = document.getElementById('manus-bypass-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'manus-bypass-toast';
            toast.style = "position: fixed; bottom: 20px; right: 20px; background: #333; color: #fff; padding: 10px 20px; border-radius: 5px; z-index: 99999; font-family: sans-serif; box-shadow: 0 0 10px rgba(0,0,0,0.5);";
            document.body.appendChild(toast);
        }
        toast.textContent = "Manus Bypass: " + message;
    }

    function automationLoop() {
        const bodyText = (document.body?.innerText || '').toLowerCase();

        // Check for Cloudflare
        if (bodyText.includes("checking your browser") || bodyText.includes("cloudflare")) {
            showToast("Waiting for Cloudflare...");
            return;
        }

        // Check for Timer
        const isTimerPage = TIMER_INDICATORS.some(indicator => {
            if (indicator.startsWith('.') || indicator.startsWith('#')) {
                return document.querySelector(indicator) !== null;
            }
            return bodyText.includes(indicator);
        });

        if (isTimerPage) {
            showToast("Timer detected, waiting...");
            timerPhaseActive = true;
            // Often these timers just need a bit of time then the button appears
            setTimeout(findFinalAndClick, 5000);
            return;
        }

        // Search for clickable buttons
        const elements = document.querySelectorAll('button, a, .btn, .button, div[role="button"]');
        for (const el of elements) {
            const text = (el.innerText || el.textContent || '').trim().toLowerCase();
            if (CLICK_KEYWORDS.some(kw => text.includes(kw))) {
                const now = Date.now();
                if (now - lastClickTime > CONFIG.CLICK_COOLDOWN) {
                    lastClickTime = now;
                    showToast("Clicking " + text);
                    simulateHumanClick(el);
                    break;
                }
            }
        }
    }

    function findFinalAndClick() {
        const elements = document.querySelectorAll('button, a, .btn, .button');
        for (const el of elements) {
            const text = (el.innerText || el.textContent || '').trim().toLowerCase();
            if (FINAL_BUTTON_KEYWORDS.some(kw => text.includes(kw))) {
                showToast("Clicking Final Link!");
                simulateHumanClick(el);
                break;
            }
        }
    }

    function init() {
        console.log("Manus Bypass: Script Initialized");
        setInterval(automationLoop, 2000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
