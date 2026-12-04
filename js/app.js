'use strict';

// Навчальні дані: не є реальним меню будь-якого закладу.
const DISHES = [
  { name: 'Борщ український', category: 'Перша страва', vegetarian: false, price: 38, emoji: '🥣' },
  { name: 'Суп овочевий', category: 'Перша страва', vegetarian: true, price: 34, emoji: '🍲' },
  { name: 'Суп курячий', category: 'Перша страва', vegetarian: false, price: 46, emoji: '🥣' },
  { name: 'Котлета куряча', category: 'Основна страва', vegetarian: false, price: 65, emoji: '🍗' },
  { name: 'Омлет', category: 'Основна страва', vegetarian: true, price: 44, emoji: '🍳' },
  { name: 'Рис з овочами', category: 'Основна страва', vegetarian: true, price: 52, emoji: '🍚' },
  { name: 'Картопляне пюре', category: 'Гарнір', vegetarian: true, price: 32, emoji: '🥔' },
  { name: 'Гречка', category: 'Гарнір', vegetarian: true, price: 28, emoji: '🌾' },
  { name: 'Салат овочевий', category: 'Салат', vegetarian: true, price: 29, emoji: '🥗' },
  { name: 'Салат з куркою', category: 'Салат', vegetarian: false, price: 58, emoji: '🥗' },
  { name: 'Компот ягідний', category: 'Напій', vegetarian: true, price: 18, emoji: '🫐' },
  { name: 'Чай', category: 'Напій', vegetarian: true, price: 12, emoji: '🍵' }
];

const STORAGE_KEY = 'canteenFilters';

const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const priceSelect = document.getElementById('priceSelect');
const vegCheck = document.getElementById('vegCheck');
const loadBtn = document.getElementById('loadBtn');
const errorBtn = document.getElementById('errorBtn');
const resetBtn = document.getElementById('resetBtn');
const resultsElement = document.getElementById('menuResults');
const countText = document.getElementById('countText');
const emptyText = document.getElementById('emptyText');
const statusText = document.getElementById('statusText');
const errorPanel = document.getElementById('errorPanel');

let loadedMenu = [];
let isLoading = false;

// Promise імітує мережевий запит; жоден сервер не використовується.
function fetchMenuDemo(shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error('Демонстраційна помилка отримання меню.'));
      } else {
        resolve(DISHES);
      }
    }, 1200);
  });
}

function setFiltersDisabled(disabled) {
  searchInput.disabled = disabled;
  categorySelect.disabled = disabled;
  priceSelect.disabled = disabled;
  vegCheck.disabled = disabled;
  resetBtn.disabled = disabled;
}

function saveFilters() {
  const data = {
    query: searchInput.value,
    category: categorySelect.value,
    price: priceSelect.value,
    veg: vegCheck.checked
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function restoreFilters() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    searchInput.value = typeof data.query === 'string' ? data.query : '';
    categorySelect.value = data.category || 'all';
    priceSelect.value = data.price || 'all';
    vegCheck.checked = Boolean(data.veg);
    if (!categorySelect.value) categorySelect.value = 'all';
    if (!priceSelect.value) priceSelect.value = 'all';
  } catch (e) {}
}

function renderMenu(items) {
  resultsElement.replaceChildren();
  for (const item of items) {
    const article = document.createElement('article');
    article.className = 'dish';

    const emoji = document.createElement('span');
    emoji.className = 'dish-emoji';
    emoji.setAttribute('aria-hidden', 'true');
    emoji.textContent = item.emoji;

    const heading = document.createElement('h3');
    heading.textContent = item.name;

    const description = document.createElement('p');
    description.textContent = `${item.category} · ${
      item.vegetarian ? 'Вегетаріанське' : 'Містить продукти тваринного походження'
    }`;

    const price = document.createElement('span');
    price.className = 'dish-price';
    price.textContent = `${item.price} грн`;

    article.append(emoji, heading, description, price);
    resultsElement.append(article);
  }
}

// Усі чотири умови зчитуються заново і поєднуються через && для повного списку.
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  const maxPrice = priceSelect.value === 'all' ? Infinity : Number(priceSelect.value);
  const onlyVeg = vegCheck.checked;

  const result = loadedMenu.filter((dish) =>
    dish.name.toLowerCase().includes(query) &&
    (category === 'all' || dish.category === category) &&
    dish.price <= maxPrice &&
    (!onlyVeg || dish.vegetarian)
  );

  renderMenu(result);
  countText.textContent = `Знайдено ${result.length} із ${loadedMenu.length}`;
  emptyText.hidden = result.length !== 0;
  saveFilters();
}

function resetFilters() {
  searchInput.value = '';
  categorySelect.value = 'all';
  priceSelect.value = 'all';
  vegCheck.checked = false;
  applyFilters();
}

async function loadMenu(shouldFail = false) {
  if (isLoading) return;
  isLoading = true;
  loadBtn.disabled = true;
  errorBtn.disabled = true;
  setFiltersDisabled(true);
  errorPanel.hidden = true;
  emptyText.hidden = true;
  resultsElement.setAttribute('aria-busy', 'true');
  statusText.className = 'status loading';
  statusText.textContent = 'Завантажуємо меню…';

  try {
    loadedMenu = await fetchMenuDemo(shouldFail);
    setFiltersDisabled(false);
    applyFilters();
    statusText.className = 'status';
    statusText.textContent = 'Меню завантажено.';
  } catch (error) {
    // Фільтри вимкнені, але вибрані значення лишаються в полях і в localStorage.
    loadedMenu = [];
    resultsElement.replaceChildren();
    countText.textContent = '';
    errorPanel.hidden = false;
    statusText.className = 'status error';
    statusText.textContent = error instanceof Error ? error.message : 'Невідома помилка.';
  } finally {
    isLoading = false;
    loadBtn.disabled = false;
    errorBtn.disabled = false;
    resultsElement.setAttribute('aria-busy', 'false');
  }
}

searchInput.addEventListener('input', applyFilters);
categorySelect.addEventListener('change', applyFilters);
priceSelect.addEventListener('change', applyFilters);
vegCheck.addEventListener('change', applyFilters);
resetBtn.addEventListener('click', resetFilters);
loadBtn.addEventListener('click', () => loadMenu(false));
errorBtn.addEventListener('click', () => loadMenu(true));

// Старт: відновлюємо збережені фільтри і завантажуємо меню.
restoreFilters();
loadMenu(false);