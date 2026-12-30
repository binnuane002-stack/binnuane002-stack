const DRAFT_KEY = 'chin-hoc-phieu';
const form = document.querySelector('#inquiry-form');
const carbon = document.querySelector('#carbon');
const messageBox = document.querySelector('#message');
const statusBox = document.querySelector('#status');
const navToggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#main-nav');

/* Liên hệ */
function showContactLinks(urls) {
  for (const link of document.querySelectorAll('[data-contact]')) {
    const url = urls[link.dataset.contact];
    if (!url) continue;
    link.href = url;
    link.hidden = false;
  }
  if (!urls.zalo && !urls.messenger) return;
  for (const group of document.querySelectorAll('[data-contact-group]')) group.hidden = false;
  document.body.classList.add('has-contact');
}

/* Menu điện thoại */
function setMenuOpen(isOpen) {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.textContent = isOpen ? 'Đóng' : 'Menu';
}

navToggle.addEventListener('click', () => setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || navToggle.getAttribute('aria-expanded') !== 'true') return;
  setMenuOpen(false);
  navToggle.focus();
});

/* Phiếu và bản than */
function readSheet() {
  const data = new FormData(form);
  return { ...Object.fromEntries(data), services: data.getAll('services'), askPrice: data.has('askPrice') };
}

function serviceBox(service) {
  return [...form.elements.services].find(box => box.value === service);
}

function syncTickets() {
  for (const button of document.querySelectorAll('[data-toggle-service]')) {
    const isKept = serviceBox(button.dataset.toggleService).checked;
    const ticket = button.closest('.ticket');
    button.setAttribute('aria-pressed', String(isKept));
    button.textContent = isKept ? 'Gạch phiếu này' : 'Giữ lại phiếu này';
    ticket.classList.toggle('is-void', !isKept);
    ticket.querySelector('.stamp').textContent = isKept ? 'Đã chọn' : 'Đã gạch';
  }
  for (const slip of document.querySelectorAll('[data-slip]')) {
    slip.classList.toggle('is-void', !serviceBox(slip.dataset.slip).checked);
  }
}

function refreshSheet() {
  messageBox.textContent = buildMessage(readSheet());
  carbon.classList.remove('is-torn');
  statusBox.textContent = '';
  syncTickets();
  saveDraft();
}

function saveDraft() {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify([...new FormData(form)]));
  } catch (error) {
    console.warn('Không lưu được bản nháp', error);
  }
}

function restoreDraft() {
  try {
    const saved = sessionStorage.getItem(DRAFT_KEY);
    if (!saved) return;
    const entries = JSON.parse(saved);
    for (const field of form.querySelectorAll('input, select, textarea')) {
      const values = entries.filter(([name]) => name === field.name).map(([, value]) => value);
      if (field.type === 'checkbox' || field.type === 'radio') field.checked = values.includes(field.value);
      else if (values.length) field.value = values[0];
    }
  } catch (error) {
    console.warn('Không đọc được bản nháp', error);
  }
}

function todayLocal() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function validateSheet() {
  const { date, guests } = form.elements;
  date.setCustomValidity(date.value && date.value < date.min ? 'Ngày tổ chức cần từ hôm nay trở đi.' : '');
  guests.setCustomValidity('');
  if (!guests.validity.valid) guests.setCustomValidity('Nhập số nguyên từ 1 đến 5000, hoặc để trống.');
}

function selectMessage() {
  const range = document.createRange();
  range.selectNodeContents(messageBox);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  messageBox.focus();
}

form.addEventListener('input', () => {
  validateSheet();
  refreshSheet();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(messageBox.textContent);
    carbon.classList.add('is-torn');
    statusBox.textContent = 'Đã chép, nhưng chưa gửi. Dán vào khung chat với Chín Học Wedding nhé.';
  } catch {
    selectMessage();
    statusBox.textContent = 'Trình duyệt không cho chép tự động. Tin nhắn đã được bôi đen, bạn chép rồi dán vào khung chat.';
  }
});

for (const button of document.querySelectorAll('[data-toggle-service]')) {
  button.addEventListener('click', () => {
    const box = serviceBox(button.dataset.toggleService);
    box.checked = !box.checked;
    refreshSheet();
  });
}

for (const link of document.querySelectorAll('[data-menu]')) {
  link.addEventListener('click', () => {
    form.elements.menu.value = link.dataset.menu;
    refreshSheet();
  });
}

/* Ba thực đơn */
const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(selected) {
  for (const tab of tabs) {
    const isSelected = tab === selected;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

const contactUrls = buildContactUrls(CONTACT);
if (CONTACT.zaloPhone && !contactUrls.zalo) console.warn('contact.js: số Zalo không đúng dạng, nút Zalo đang ẩn.');
if (CONTACT.facebookPage && !contactUrls.messenger) console.warn('contact.js: trang Facebook không đúng dạng, nút Facebook đang ẩn.');
showContactLinks(contactUrls);
selectTab(tabs[0]);
form.elements.date.min = todayLocal();
restoreDraft();
validateSheet();
refreshSheet();
