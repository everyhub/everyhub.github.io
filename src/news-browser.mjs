const controls = document.querySelector('[data-news-controls]');
const buttons = [...document.querySelectorAll('[data-news-filter]')];
const articles = [...document.querySelectorAll('[data-news-source]')];
const list = document.querySelector('[data-news-list]');
const search = document.querySelector('[data-news-search]');
const period = document.querySelector('[data-news-period]');
const sort = document.querySelector('[data-news-sort]');
let source = '';

controls.hidden = false;
function update() {
  const query = search.value.trim().normalize('NFKC').toLocaleLowerCase();
  const cutoff = Number(period.value) ? Date.now() - Number(period.value) * 86_400_000 : -Infinity;
  const ordered = [...articles];
  if (sort.value !== 'default') {
    ordered.sort((first, second) => (sort.value === 'newest' ? -1 : 1) * first.dataset.newsDate.localeCompare(second.dataset.newsDate));
  }
  let count = 0;
  for (const article of ordered) {
    const sources = [article.dataset.newsSource, ...article.dataset.newsRelated.split(' ')];
    article.hidden = Boolean((source && !sources.includes(source)) ||
      Date.parse(article.dataset.newsDate) < cutoff ||
      !article.textContent.normalize('NFKC').toLocaleLowerCase().includes(query));
    if (!article.hidden) count++;
    list.append(article);
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.newsFilter === source));
  document.querySelector('[data-news-count]').textContent = `${count} / ${articles.length}건`;
  document.querySelector('[data-news-empty]').hidden = count !== 0;
}

function applyFragment() {
  source = buttons.find(button => location.hash === '#source-' + button.dataset.newsFilter)?.dataset.newsFilter ?? '';
  update();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    source = button.dataset.newsFilter;
    history.replaceState(null, '', location.pathname + location.search + (source ? '#source-' + source : ''));
    update();
  });
}
search.addEventListener('input', update);
period.addEventListener('change', update);
sort.addEventListener('change', update);
document.querySelector('[data-news-reset]').addEventListener('click', () => {
  source = '';
  search.value = '';
  period.value = '0';
  sort.value = 'default';
  history.replaceState(null, '', location.pathname + location.search);
  update();
});
addEventListener('hashchange', applyFragment);
applyFragment();
