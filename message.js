// Hàm thuần: dựng link liên hệ và nội dung tin nhắn, không đụng tới giao diện.
// Nhận tên trang, @tên-trang, link facebook.com/m.me hoặc link profile.php?id=...
function parseFacebookPage(input) {
  const page = input.trim()
    .replace(/^(https?:\/\/)?((www|m|web)\.)?(facebook\.com|fb\.com|m\.me)\//i, '')
    .replace(/^profile\.php\?(?:.*&)?id=(\d+).*$/, '$1')
    .replace(/^@/, '')
    .replace(/\/?([?#].*)?$/, '');
  return /^[A-Za-z0-9.-]{5,}$/.test(page) ? page : '';
}

function buildContactUrls({ zaloPhone, facebookPage }) {
  const phone = zaloPhone.replace(/[\s.-]/g, '');
  const page = parseFacebookPage(facebookPage);
  return {
    zalo: /^(0|\+?84)\d{9}$/.test(phone) ? `https://zalo.me/${phone.replace('+', '')}` : '',
    messenger: page ? `https://m.me/${page}` : ''
  };
}

function formatDate(isoDate) {
  return isoDate.split('-').reverse().join('/');
}

function buildMessage({ occasion, services, menu, date, guests, unit, place, name, notes, askPrice }) {
  const line = (label, value) => (value ? `${label}: ${value}` : null);
  const purpose = occasion === 'Dịp khác' ? 'đặt tiệc' : `cho ${occasion.toLowerCase()}`;
  return [
    `Chào Chín Học Wedding, mình muốn được tư vấn ${purpose}.`,
    '',
    line('Dịch vụ', services.join(' + ') || 'Cần tư vấn thêm'),
    line('Ngày dự kiến', date && formatDate(date)),
    line('Thực đơn', menu),
    line('Số lượng', guests && `${guests} ${unit}`),
    line('Nơi tổ chức', place.trim()),
    line('Tên', name.trim()),
    line('Ghi thêm', notes.trim()),
    askPrice ? 'Nhờ Chín Học Wedding báo giá và cho mình biết có phục vụ khu vực này không.' : null
  ].filter(text => text !== null).join('\n');
}

if (typeof module !== 'undefined') module.exports = { buildContactUrls, formatDate, buildMessage };
