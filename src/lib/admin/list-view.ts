/** Где человек был в списке товаров: вернувшись из карточки, он видит те же поиск, раздел и место */
const start = { query: "", cat: "", filter: "all", limit: 50, scroll: 0 };

// Живёт, пока открыта вкладка. Меняется только в браузере, на сервере всегда начальное значение
const view = { ...start };

export const listView = {
  get: () => view,
  set: (patch: Partial<typeof start>) => void Object.assign(view, patch),
  /** После добавления товара показываем начало списка: новый товар там первый */
  reset: () => void Object.assign(view, start),
};
