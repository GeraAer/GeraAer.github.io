(() => {
  const section = document.querySelector('#feedback[data-api]');
  if (!section) return;
  const form = document.getElementById('lena-feedback-form');
  const status = document.getElementById('lena-feedback-status');
  const board = document.getElementById('lena-feedback-board');
  const boardStatus = document.getElementById('lena-board-status');
  const more = document.getElementById('lena-feedback-more');
  const submit = form.querySelector('[type=submit]');
  const topic = 'lena-nightshift';
  let cursor = '';

  async function request(query, options) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 15000);
    try {
      const response = await fetch(section.dataset.api + query, { ...options, credentials: 'omit', signal: abort.signal });
      if (!response.ok) throw new Error(String(response.status));
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadFeedback() {
    more.disabled = true;
    boardStatus.textContent = '正在读取反馈…';
    try {
      const data = await request(cursor ? '?cursor=' + encodeURIComponent(cursor) : '');
      if (!Array.isArray(data.posts)) throw new Error('invalid');
      for (const post of data.posts.filter(post => post.topic === topic)) {
        const card = document.createElement('article');
        const credit = document.createElement('small');
        const message = document.createElement('p');
        const date = new Date(post.createdAt);
        credit.textContent = post.nickname + (Number.isFinite(date.getTime()) ? ' · ' + date.toLocaleDateString('zh-CN') : '');
        message.textContent = post.message;
        card.append(credit, message);
        board.append(card);
      }
      cursor = data.nextCursor || '';
      boardStatus.textContent = board.children.length ? '' : (cursor ? '本页还没有 Lena 反馈。' : '目前还没有公开的 Lena 反馈。');
      more.textContent = '继续读取';
      more.hidden = !cursor;
    } catch {
      boardStatus.textContent = '暂时读不到公开反馈。';
      more.hidden = false;
      more.textContent = '重新读取';
    } finally {
      more.disabled = false;
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const fields = form.elements;
    const message = fields.message.value.trim();
    if (!message) {
      status.textContent = '请写下问题或建议，再提交。';
      fields.message.focus();
      return;
    }
    submit.disabled = true;
    status.dataset.error = 'false';
    status.textContent = '正在提交…';
    try {
      const result = await request('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          nickname: fields.nickname.value.trim(),
          email: fields.email.value.trim(),
          website: fields.website.value,
          message: '【' + fields.category.value + ' · ' + fields.platform.value + '】\n' + message
        })
      });
      if (result.status !== 'pending' || !result.id) throw new Error('invalid');
      status.textContent = '已收到，正在等待审核。你的工单编号为 ' + result.id + '。';
      form.reset();
    } catch (error) {
      status.dataset.error = 'true';
      status.textContent = error.message === '429' ? '提交频率较高，请稍后再试。填写的内容已保留。'
        : error.name === 'AbortError' ? '服务尚未确认收件。填写的内容仍在，请稍等片刻再试。'
        : '暂时无法确认提交，请稍后重试。填写的内容已保留。';
    } finally {
      submit.disabled = false;
    }
  });
  form.hidden = false;
  more.addEventListener('click', loadFeedback);
  loadFeedback();
})();
