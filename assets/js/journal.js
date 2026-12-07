const filterButtons = [...document.querySelectorAll('[data-filter]')];
const tool = new URLSearchParams(location.search).get('tool');
function filterRecords(selected = '全部') {
  let count = 0;
  for (const row of document.querySelectorAll('[data-record-type]')) {
    const matchesType = selected === '全部' || row.dataset.recordType === selected;
    const matchesTool = !tool || row.dataset.tools.split('|').some(tag => tag.toLowerCase() === tool.toLowerCase());
    row.hidden = !(matchesType && matchesTool); if (!row.hidden) count++;
  }
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === selected));
  const status = document.querySelector('.filter-status');
  if (status) status.textContent = tool || selected !== '全部' ? `${tool ? `工具：${tool} · ` : ''}${selected} · ${count} 篇记录${count ? '' : '，相关内容待整理'}` : '';
}
filterButtons.forEach(button => button.addEventListener('click', () => filterRecords(button.dataset.filter)));
if (filterButtons.length) filterRecords();
const menuButton = document.querySelector('.mobile-menu'), menu = document.getElementById('main-menu');
menuButton?.addEventListener('click', () => { const open = menu.classList.toggle('is-open'); menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? '收起导航' : '展开导航'); });
const imageDialog = document.getElementById('image-dialog');
if (imageDialog?.showModal) {
  document.querySelectorAll('a.media-link').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault(); const img = link.querySelector('img');
    imageDialog.querySelector('img').src = link.href;
    imageDialog.querySelector('img').alt = img?.alt ?? '';
    imageDialog.querySelector('p').textContent = img?.alt ?? '';
    imageDialog.showModal();
  }));
  imageDialog.querySelector('.image-close').addEventListener('click', () => imageDialog.close());
  imageDialog.addEventListener('click', e => { if (e.target === imageDialog) imageDialog.close(); });
}
