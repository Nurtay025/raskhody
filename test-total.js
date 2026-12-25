// Запускает настоящий скрипт из index.html в Node с простыми заглушками DOM и localStorage.
// Известный ответ: сегодня декабрь 2026; 2026-12-01 (100) в декабре, 2026-11-30 (10) и 2027-01-01 (1) нет;
// старая ISO-запись (1000) — декабрь по Бишкеку, ноябрь по Нью-Йорку. Ждём 1 100 и 100.
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const els = {};
const el = (id) => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', children: [],
  appendChild(c) { this.children.push(c); }, addEventListener() {} });
const document = { getElementById: el, createElement: () => ({ innerHTML: '', appendChild() {} }) };
const store = { expenses: JSON.stringify([
  { amount: 100, comment: 'первое число', date: '2026-12-01', category: 'еда' },
  { amount: 10, comment: 'прошлый месяц', date: '2026-11-30', category: 'еда' },
  { amount: 1, comment: 'следующий год', date: '2027-01-01', category: 'еда' },
  // старая запись урока 5 с временем: 1 декабря 00:00 по Бишкеку = 30 ноября 18:00 UTC
  { amount: 1000, comment: 'старая ISO', date: '2026-11-30T18:00:00.000Z', category: 'еда' },
]) };
const expectByTz = { 'Asia/Bishkek': '1 100 сом', 'America/New_York': '100 сом' };
const localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
new Function('document', 'localStorage', code)(document, localStorage);
const total = els.total.innerHTML.replace('<small>Итог за месяц</small>', '').replace(/[\u00a0\u202f]/g, ' ');
const want = expectByTz[process.env.TZ];
const ok = total === want;
console.log(`${process.env.TZ}: итог за декабрь = ${total}; ждём ${want} → ${ok ? 'ДА' : 'НЕТ'}`);
process.exitCode = ok ? 0 : 1;
