(() => {
  const panel = document.getElementById('pixel-media');
  if (!panel) return;
  const el = name => panel.querySelector('[data-' + name + ']');
  const say = text => { el('status').textContent = text; };
  let attachment;
  el('provider').onchange = () => {
    el('key').value = el('id').value = '';
    el('result').hidden = true;
    say('');
  };
  async function run(resume) {
    const provider = el('provider').value;
    const key = el('key').value.trim();
    const prompt = el('prompt').value.trim();
    const ratio = el('ratio').value;
    if (!key || !(resume ? el('id').value.trim() : prompt)) return say('Enter a key and ' + (resume ? 'job ID.' : 'prompt.'));
    if (!window.isSecureContext) return say('Open the admin over HTTPS.');
    if (!resume && !key.startsWith('pr_test_') && !confirm('Send this prompt and spend credits on one ' + provider + ' image?')) return;
    const inputs = panel.querySelectorAll('input,select,button,textarea');
    inputs.forEach(item => { item.disabled = true; });
    el('result').hidden = true;
    async function request(data) {
      const res = await fetch(window.ajaxurl, {
        method:'POST', redirect:'error',
        body:new URLSearchParams({action:'pixel_media', token:panel.dataset.token, provider, key, ...data})
      });
      const row = await res.json();
      if (!row.success) throw Error(typeof row.data === 'string' ? row.data : 'Refresh the page and resume using the job ID.');
      return row.data;
    }
    try {
      if (!resume) {
        el('id').value = '';
        say('Requesting image…');
        const row = await request({mode:'submit', prompt, ratio, approved:'yes', request_id:crypto.randomUUID()});
        el('id').value = row.id;
      }
      const id = el('id').value.trim();
      say('Generating and importing… Job ' + id);
      for (let n = 0; n < 120; n++) {
        const result = await request({mode:'poll', id});
        if (result.attachment) {
          attachment = result.attachment;
          el('preview').src = result.src;
          el('link').href = result.edit;
          el('result').hidden = false;
          say('Saved to Media Library.');
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      say('Still processing. Resume with the job ID.');
    } catch (err) {
      say((err.constructor === Error ? err.message : 'Connection interrupted. Check activity before retrying.') +
        (el('id').value ? ' Job ' + el('id').value : ''));
    } finally {
      inputs.forEach(item => { item.disabled = false; });
    }
  }
  el('run').onclick = () => run(false);
  el('resume').onclick = () => run(true);
  if (el('use')) el('use').onclick = () => {
    const featured = window.wp?.media?.featuredImage;
    if (!featured || !document.querySelector('#postimagediv')) return say('Choose the saved image in Product image.');
    featured.set(attachment);
    say('Check the product image preview, then save your product.');
  };
})();
