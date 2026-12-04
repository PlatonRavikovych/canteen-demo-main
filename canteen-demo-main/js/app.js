'use strict';

// Навчальні дані: не є реальним меню будь-якого закладу.
const DEMO_MENU = [
  { name: 'Борщ український', category: 'Перша страва', description: 'Перша страва · 250 мл', price: '38 грн', emoji: '🥣' },
  { name: 'Картопляне пюре', category: 'Гарнір', description: 'Гарнір · 180 г', price: '32 грн', emoji: '🥔' },
  { name: 'Овочевий салат', category: 'Салат', description: 'Свіжі овочі · 120 г', price: '29 грн', emoji: '🥗' },
  { name: 'Компот ягідний', category: 'Напій', description: 'Напій · 200 мл', price: '18 грн', emoji: '🫐' }
];

const loadButton = document.getElementById('loadMenuBtn');
const errorButton = document.getElementById('errorBtn');
const statusElement = document.getElementById('menuStatus');
const resultsElement = document.getElementById('menuResults');
const errorElement = document.getElementById('menuError');
const filterElement = document.getElementById('categoryFilter');
const searchElement = document.getElementById('searchInput');
const STORAGE_KEY = 'canteenCategory';
let isLoading = false;
let loadedMenu = [];
let selectedCategory = 'all';

// Відновлюємо збережений вибір категорії (після F5).
try {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) selectedCategory = saved;
} catch (e) {}
filterElement.value = selectedCategory;
if (filterElement.value !== selectedCategory) selectedCategory = 'all';

// Promise імітує мережевий запит; жоден сервер чи API не використовується.
function fetchMenuDemo(shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error('Демонстраційна помилка отримання меню.'));
      } else {
        resolve(DEMO_MENU);
      }
    }, 1500);
  });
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
    description.textContent = item.description;
    const price = document.createElement('span');
    price.className = 'dish-price';
    price.textContent = item.price;
    article.append(emoji, heading, description, price);
    resultsElement.append(article);
  }
}

function applyFilter() {
  const query = searchElement.value.trim().toLowerCase();
  const items = loadedMenu.filter((item) =>
    (selectedCategory === 'all' || item.category === selectedCategory) &&
    item.name.toLowerCase().includes(query)
  );
  renderMenu(items);
  statusElement.className = 'status';
  statusElement.textContent = items.length
    ? `Готово! Показано страв: ${items.length}.`
    : 'Нічого не знайдено.';
}

async function loadMenu(shouldFail = false) {
  if (isLoading) return;
  isLoading = true;
  loadButton.disabled = true;
  errorButton.disabled = true;
  filterElement.disabled = true;
  searchElement.disabled = true;
  resultsElement.setAttribute('aria-busy', 'true');
  errorElement.hidden = true;
  statusElement.className = 'status loading';
  statusElement.textContent = 'Завантажуємо меню…';

  try {
    const menu = await fetchMenuDemo(shouldFail);
    loadedMenu = menu;
    applyFilter();
    filterElement.disabled = false;
    searchElement.disabled = false;
  } catch (error) {
    resultsElement.replaceChildren();
    loadedMenu = [];
    filterElement.disabled = true;
    searchElement.disabled = true;
    errorElement.hidden = false;
    statusElement.className = 'status error';
    statusElement.textContent = error instanceof Error ? error.message : 'Невідома помилка.';
  } finally {
    isLoading = false;
    loadButton.disabled = false;
    errorButton.disabled = false;
    resultsElement.setAttribute('aria-busy', 'false');
  }
}

filterElement.addEventListener('change', () => {
  selectedCategory = filterElement.value;
  try { sessionStorage.setItem(STORAGE_KEY, selectedCategory); } catch (e) {}
  applyFilter();
});

searchElement.addEventListener('input', applyFilter);

loadButton.addEventListener('click', () => loadMenu(false));
errorButton.addEventListener('click', () => loadMenu(true));