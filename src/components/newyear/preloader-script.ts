export const PRELOADER_KEY = "aimiko-ny-preloader-shown";

/** Ставит класс до отрисовки страницы, если заставку уже видели в этой сессии */
export const preloaderSeenScript = `try{if(sessionStorage.getItem("${PRELOADER_KEY}"))document.documentElement.classList.add("ny-pl-seen")}catch(e){}`;
