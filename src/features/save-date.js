import { $ } from '../shared/dom.js';
import { wedding } from '../data/wedding.js';
import { celebrateDate } from './celebration.js';
export function initSaveDate() {
  function unroll() {
    if ($('#scroll-shell').classList.contains('unrolled')) return;
    $('#scroll-shell').classList.add('unrolled');
    $('#date-paper').setAttribute('aria-hidden', 'false');
    $('#tassel').setAttribute('aria-expanded', 'true');
    $('#pull-hint').textContent = 'A beautiful day, a forever promise.';
    celebrateDate();
  }
  $('#tassel').onclick = unroll;
  let pull = 0;
  $('#tassel').onpointerdown = (e) => {
    pull = e.clientY;
    $('#tassel').setPointerCapture(e.pointerId);
  };
  $('#tassel').onpointermove = (e) => {
    if (e.buttons && e.clientY - pull > 25) unroll();
  };
  const weddingDate = new Date(wedding.date);
  function countdown() {
    let s = Math.max(0, Math.floor((weddingDate - Date.now()) / 1000));
    const d = Math.floor(s / 86400);
    s %= 86400;
    const h = Math.floor(s / 3600);
    s %= 3600;
    $('#countdown').textContent =
      `${d} days · ${String(h).padStart(2, '0')} hrs · ${String(Math.floor(s / 60)).padStart(2, '0')} min · ${String(s % 60).padStart(2, '0')} sec`;
  }
  countdown();
  setInterval(() => {
    if (!document.hidden) countdown();
  }, 1000);
  $('#calendar').onclick = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Siva and Lucky//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:siva-lucky-20270128@wedding.invite',
      'DTSTAMP:20261201T000000Z',
      'DTSTART:' + wedding.calendarStart,
      'DTEND:' + wedding.calendarEnd,
      'SUMMARY:Siva Shankar & Lucky — Wedding',
      'LOCATION:' + wedding.venue,
      'DESCRIPTION:Pheras at 12 noon IST. Celebrate with the Mahapatro & Sahu families.',
      'URL:' + wedding.mapsUrl,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Siva-and-Lucky-Wedding.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
}
