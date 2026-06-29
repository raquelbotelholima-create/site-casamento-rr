const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];

const API_URL = 'https://script.google.com/macros/s/AKfycbzQ37Tu3gA1ZiSRsaGrm1Qw5JqL9Tc8GEKPB8Dq0HdTIokkNARiCE68vK4mWW82NipC/exec';

const menuBtn = $('.menu-toggle');
const nav = $('.nav');
menuBtn?.addEventListener('click', () => nav.classList.toggle('open'));
$$('.nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
}, { threshold: .14 });
$$('.reveal').forEach(el => observer.observe(el));

const giftGrid = $('#giftGrid');
const modal = $('#giftModal');
const modalGiftName = $('#modalGiftName');
const guestName = $('#guestName');
const confirmGift = $('#confirmGift');
let selectedGift = null;
let giftsCache = [];

const emojiMap = {
  cafeteira: '☕', cafe: '☕', cápsula: '☕', capsula: '☕',
  edredom: '🛏️', lençol: '🛏️', lencol: '🛏️', cama: '🛏️',
  toalha: '🛁', banho: '🛁',
  faqueiro: '🍴', talher: '🍴', panela: '🍳', travessa: '🍽️', assadeira: '🍽️',
  chaleira: '🫖', térmica: '🫖', termica: '🫖',
  taça: '🍷', taca: '🍷', vinho: '🍷',
  manta: '🛋️', almofada: '🛋️'
};

function normalizeText(text = '') {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function getEmoji(gift) {
  if (gift.emoji) return gift.emoji;
  const haystack = normalizeText(`${gift.nome || ''} ${gift.categoria || ''}`);
  const found = Object.keys(emojiMap).find(key => haystack.includes(normalizeText(key)));
  return found ? emojiMap[found] : '🏡';
}

function isReserved(gift) {
  return normalizeText(gift.status) === 'reservado' || Boolean(gift.reservado_por);
}

function escapeHTML(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function giftCard(gift) {
  const reserved = isReserved(gift);
  const reservedBy = gift.reservado_por ? `Reservado por ${escapeHTML(gift.reservado_por)}` : 'Reservado';
  const card = document.createElement('article');
  card.className = 'gift-card reveal' + (reserved ? ' reserved' : '');
  card.innerHTML = `
    <div class="gift-emoji">${getEmoji(gift)}</div>
    <p class="chapter">${escapeHTML(gift.categoria || 'Nosso Novo Lar')}</p>
    <h3>${escapeHTML(gift.nome)}</h3>
    <p>${escapeHTML(gift.descricao || 'Para fazer parte da nossa nova história.')}</p>
    <button type="button" ${reserved ? 'disabled' : ''}>${reserved ? reservedBy : 'Quero presentear'}</button>
  `;
  const btn = card.querySelector('button');
  btn.addEventListener('click', () => {
    if (reserved) return;
    selectedGift = gift;
    modalGiftName.textContent = gift.nome;
    guestName.value = '';
    modal.showModal();
    setTimeout(() => guestName.focus(), 100);
  });
  observer.observe(card);
  return card;
}

function renderGifts(gifts) {
  giftsCache = gifts;
  giftGrid.innerHTML = '';
  if (!gifts.length) {
    giftGrid.innerHTML = '<p class="gift-empty">A lista de presentes ainda não foi cadastrada na planilha.</p>';
    return;
  }
  gifts.forEach(g => giftGrid.appendChild(giftCard(g)));
}

function setGiftLoading(message = 'Carregando lista de presentes...') {
  giftGrid.innerHTML = `<p class="gift-empty">${message}</p>`;
}

async function loadGifts() {
  setGiftLoading();
  try {
    const response = await fetch(`${API_URL}?t=${Date.now()}`, { cache: 'no-store' });
    const data = await response.json();
    renderGifts(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error(error);
    setGiftLoading('Não foi possível carregar a lista agora. Tente novamente em alguns instantes.');
  }
}

async function reserveGift(id, nome) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ id, nome })
  });
  return response.json();
}

confirmGift?.addEventListener('click', async (event) => {
  event.preventDefault();
  const name = guestName.value.trim();
  if (!name) { guestName.focus(); return; }
  if (!selectedGift) return;

  confirmGift.disabled = true;
  confirmGift.textContent = 'Reservando...';

  try {
    const result = await reserveGift(selectedGift.id, name);
    alert(result.message || (result.success ? 'Presente reservado com sucesso.' : 'Não foi possível reservar.'));
    modal.close();
    await loadGifts();
  } catch (error) {
    console.error(error);
    alert('Não foi possível reservar agora. Tente novamente em alguns instantes.');
  } finally {
    confirmGift.disabled = false;
    confirmGift.textContent = 'Confirmar reserva';
    selectedGift = null;
  }
});

loadGifts();
