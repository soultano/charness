// Topic switcher demo and copy buttons.
const scenes = {
  code: {
    title: 'shop-api', folder: '~/projects/shop-api',
    msgs: [
      ['me', 'Почему падает тест оплаты? Найди причину и почини.'],
      ['bot', 'Принял, смотрю.'],
      ['tool', 'Запустил тесты: 1 из 48 падает, payments.test.ts'],
      ['tool', 'Причина: сумма округляется до копеек раньше, чем считается скидка.'],
      ['bot', 'Поправил порядок расчёта, все 48 тестов проходят. Коммит готов, пушить?'],
    ],
  },
  voice: {
    title: 'Ассистент', folder: '~/projects/notes',
    msgs: [
      ['voice', '0:09', 'Голосовое: напомни завтра в девять позвонить бухгалтеру'],
      ['bot', 'Поставил на завтра, 9:00 по Ташкенту. В это время пришлю напоминание и закреплю его.'],
    ],
  },
  watch: {
    title: 'Сервер', folder: '~/projects/server',
    msgs: [
      ['tool', 'Сторож: проверка сайта каждые 10 минут. Код выхода 1, ответ 502.'],
      ['bot', 'Сайт не отвечает. Смотрю логи.'],
      ['tool', 'Диск заполнен на 100%: старые логи nginx, 14 ГБ.'],
      ['bot', 'Очистил старые логи, перезапустил nginx. Сайт отвечает 200.'],
    ],
  },
  content: {
    title: 'Блог', folder: '~/projects/blog',
    msgs: [
      ['me', 'Напиши пост про запуск нашей игры, коротко.'],
      ['bot', 'Черновик готов, 320 знаков, картинку взял со скриншота игры.'],
      ['file', 'post.md'],
      ['ask', 'Публиковать в канал?', ['Да', 'Поправить']],
    ],
  },
};

function render(list, msgs) {
  list.replaceChildren();
  msgs.forEach((m, i) => {
    const li = document.createElement('li');
    const [kind] = m;
    li.className = 'msg ' + ({ me: 'me', voice: 'me voice', bot: 'bot', tool: 'bot tool', file: 'bot file', ask: 'bot ask' })[kind];
    li.style.setProperty('--i', i);
    if (kind === 'voice') {
      li.innerHTML = '<span class="wave" aria-hidden="true"></span>';
      const d = document.createElement('span'); d.className = 'dur'; d.textContent = m[1];
      const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = m[2];
      li.append(d, sr);
    } else if (kind === 'file') {
      li.innerHTML = '<span class="file-icon" aria-hidden="true"></span>';
      const n = document.createElement('span'); n.textContent = m[1]; li.append(n);
    } else if (kind === 'ask') {
      const q = document.createElement('span'); q.textContent = m[1]; li.append(q);
      const row = document.createElement('span'); row.className = 'ask-row';
      m[2].forEach(t => { const b = document.createElement('span'); b.className = 'ask-btn'; b.textContent = t; row.append(b); });
      li.append(row);
    } else {
      li.textContent = m[1];
    }
    list.append(li);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const tabs = [...document.querySelectorAll('.topics [role=tab]')];
  const panel = document.getElementById('panel');
  const list = document.getElementById('panel-chat');
  const title = document.getElementById('panel-title');
  const folder = document.getElementById('panel-folder');

  function select(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    const s = scenes[tab.dataset.scene];
    title.textContent = s.title;
    folder.textContent = s.folder;
    panel.setAttribute('aria-labelledby', tab.id);
    render(list, s.msgs);
    if (focus) tab.focus();
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = e.key;
      let n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % tabs.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') n = 0;
      if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(tabs[n], true); }
    });
  });
  if (tabs.length) select(tabs[0]);

  document.querySelectorAll('.copy').forEach(b => {
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Скопировано';
      } catch {
        b.textContent = 'Не вышло';
      }
      setTimeout(() => { b.textContent = 'Копировать'; }, 1600);
    });
  });
});
