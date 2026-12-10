/**
 * Runs in <head> before first paint: stored choice -> system preference -> light.
 * Also follows the system while no explicit choice is stored. Kept tiny and dependency-free.
 */
export const themeScript = `(function(){var d=document.documentElement,m=window.matchMedia('(prefers-color-scheme: dark)');function s(){try{var t=localStorage.getItem('theme');return t==='light'||t==='dark'?t:null}catch(e){return null}}d.dataset.theme=s()||(m.matches?'dark':'light');m.addEventListener('change',function(e){if(!s())d.dataset.theme=e.matches?'dark':'light'})})()`
