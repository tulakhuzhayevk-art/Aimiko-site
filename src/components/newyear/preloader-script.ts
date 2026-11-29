export const PRELOADER_KEY = "aimiko-ny-preloader-shown";

/**
 * Конец новогоднего сезона: 15 января 2027, 00:00 по Москве (UTC+3).
 * После этого момента всё оформление скрывается само, без нового деплоя.
 */
export const NY_END = Date.UTC(2027, 0, 14, 21, 0, 0);

export const isNewYearOver = () => Date.now() >= NY_END;

/**
 * Выполняется в <head> до отрисовки страницы:
 * - после NY_END ставит на <html> класс ny-off, и CSS прячет оформление;
 * - если заставку уже показывали в этой сессии, ставит ny-pl-seen.
 */
export const newYearHeadScript = `try{var d=document.documentElement;if(Date.now()>=${NY_END})d.classList.add("ny-off");if(sessionStorage.getItem("${PRELOADER_KEY}"))d.classList.add("ny-pl-seen")}catch(e){}`;
