'use strict';

const form = document.querySelector('#service-form');
const service = document.querySelector('#service');
const vehicle = document.querySelector('#vehicle');
const year = document.querySelector('#year');
const engine = document.querySelector('#engine');
const day = document.querySelector('#day');
const time = document.querySelector('#time');
const problem = document.querySelector('#problem');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const sms = document.querySelector('#sms');
const copyStatus = document.querySelector('#copy-status');
const sarajevoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Sarajevo', year: 'numeric', month: '2-digit', day: '2-digit',
});

function updateDate() {
  const parts = Object.fromEntries(sarajevoDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  day.min = `${parts.year}-${parts.month}-${parts.day}`;
  year.max = Number(parts.year) + 1;
  time.disabled = !day.value;
  if (time.disabled) time.value = '';
}

function showForm() {
  form.hidden = false;
  draft.hidden = true;
}

document.querySelectorAll('[data-service]').forEach((link) => link.addEventListener('click', () => {
  service.value = link.dataset.service;
  showForm();
}));
for (const input of [vehicle, problem]) input.addEventListener('input', () => input.setCustomValidity(''));
day.addEventListener('change', updateDate);
day.addEventListener('focus', updateDate);
updateDate();
document.querySelector('#form-card').hidden = false;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateDate();
  const car = vehicle.value.trim();
  const description = problem.value.trim();
  vehicle.setCustomValidity(car ? '' : 'Unesite marku i model vozila.');
  problem.setCustomValidity(description ? '' : 'Opišite problem koji primjećujete.');
  if (!form.reportValidity()) return;

  const vehicleInfo = [car, engine.value.trim(), year.value].filter(Boolean).join(' · ');
  const lines = ['Pozdrav, želim dogovoriti pregled vozila.', `Usluga: ${service.value}`, `Vozilo: ${vehicleInfo}`, `Problem: ${description}`];
  if (day.value) {
    const [dateYear, month, dateDay] = day.value.split('-');
    const desired = `${dateDay}.${month}.${dateYear}.`;
    lines.push(`Željeni termin: ${desired}${time.value ? ' u ' + time.value : ''}`);
  }
  lines.push('Možete li potvrditi termin ili predložiti drugi? Hvala.');
  const message = lines.join('\n');
  const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  sms.href = `sms:+38761552168${appleMobile ? '&' : '?'}body=${encodeURIComponent(message)}`;
  draftText.textContent = message;
  copyStatus.textContent = '';
  form.hidden = true;
  draft.hidden = false;
  draft.querySelector('h3').focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  showForm();
  service.focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.textContent);
    copyStatus.textContent = 'Poruka je kopirana.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draftText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Tekst je označen za kopiranje.';
  }
});

const map = document.querySelector('#map');
const mapCanvas = document.querySelector('#map-canvas');
map.addEventListener('toggle', () => {
  if (!map.open || mapCanvas.childElementCount) return;
  const iframe = document.createElement('iframe');
  iframe.title = 'Mapa adrese Safeta Zajke 100, Sarajevo';
  iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.3477%2C43.8490%2C18.3591%2C43.8553&layer=mapnik&marker=43.8521523%2C18.353354';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  mapCanvas.append(iframe);
});
