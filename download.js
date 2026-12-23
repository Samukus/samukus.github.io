// Builds the CV from the text of this page when a button is pressed,
// so the files always match the page.
{
  const FILE = 'Alexey_Skrobotov_CV';
  // Contacts that go into the files but are not shown on the page. They are only
  // scrambled against simple address-collecting bots: anyone can still decode them.
  const plain = s => atob([...s].reverse().join(''));
  const EMAIL = plain('t92YuwWah12ZAlWZztWZsFmL29GdvJ2byt2c');
  const PHONE = plain('==AN2YDM3ETO5UTN5kzK');
  // Links for each game, by its name on the page. The portfolio page shows the same ones with pictures.
  const LINKS = {
    'UFL': [
      ['Launch trailer', 'https://www.youtube.com/watch?v=-k2Vz0KEmnQ'],
      ['PlayStation Store', 'https://store.playstation.com/en-us/concept/10004289'],
      ['Xbox Store', 'https://www.xbox.com/en-us/games/store/ufl/9nbbqk8pr7d6'],
    ],
    'Atone': [
      ['Case study', 'https://www.gs-studio.eu/work/atone'],
      ['Postmortem', 'https://www.gs-studio.eu/blog/atone-five-year-postmortem'],
    ],
    'Blood of Heroes': [
      ['Open beta trailer', 'https://www.youtube.com/watch?v=0pPPmLy7G8c'],
      ['Developer diary', 'https://www.youtube.com/watch?v=5XIysZpvJSY'],
    ],
    'Manor Matters': [
      ['Video', 'https://www.youtube.com/watch?v=Rn1HF_55VrQ'],
      ['Google Play', 'https://play.google.com/store/apps/details?id=com.playrix.manormatters'],
      ['App Store', 'https://apps.apple.com/us/app/manor-matters-adventure-games/id1455953893'],
    ],
  };
  const status = document.getElementById('save-status');
  const text = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  const shortLink = cv => cv.link.replace(/^https:\/\/(www\.)?/, '');

  function readPage() {
    const talk = document.getElementById('speaking'), edu = document.getElementById('education');
    const link = document.querySelector('#contact a').href;
    return {
      name: text(document.querySelector('h1')),
      title: text(document.querySelector('.lead')),
      link, email: EMAIL, phone: PHONE,
      about: all('.about p').map(text),
      skills: all('#skills dl > div').map(d => [text(d.querySelector('dt')), text(d.querySelector('dd'))]),
      jobs: all('.job').map(job => ({
        company: text(job.querySelector('.firm')),
        site: job.querySelector('.firm a').href,
        role: [text(job.querySelector('h3')), text(job.querySelector('.game'))].filter(Boolean).join(' · '),
        when: [`${text(job.querySelector('.time'))} (${text(job.querySelector('.total'))})`, text(job.querySelector('.place'))].filter(Boolean).join(' · '),
        links: LINKS[text(job.querySelector('.game'))] || [],
        items: all('li', job).map(text),
      })),
      talk: { title: text(talk.querySelector('h3')), where: text(talk.querySelector('.where')), url: talk.querySelector('a').href },
      edu: { school: text(edu.querySelector('.school')), degree: `${text(edu.querySelector('h3'))}, ${text(edu.querySelector('.years'))}` },
    };
  }

  function toMarkdown(cv) {
    const out = [`# ${cv.name}`, cv.title,
      `- LinkedIn: [${shortLink(cv)}](${cv.link})\n- Email: [${cv.email}](mailto:${cv.email})\n- Phone: ${cv.phone}`, '## Summary', ...cv.about,
      '## Skills', cv.skills.map(([k, v]) => `- **${k}:** ${v}`).join('\n'), '## Experience'];
    for (const j of cv.jobs) out.push(`### [${j.company}](${j.site})`, [j.role, j.when, j.links.map(([k, v]) => `[${k}](${v})`).join(' · ')].filter(Boolean).join('  \n'), j.items.map(i => `- ${i}`).join('\n'));
    out.push('## Speaking', `**[${cv.talk.title}](${cv.talk.url})**  \n${cv.talk.where}`,
      '## Education', `**${cv.edu.school}**  \n${cv.edu.degree}`);
    return out.join('\n\n') + '\n';
  }

  function toPdf(cv) {
    const h = t => ({ text: t, style: 'h2', headlineLevel: 1 });
    return {
      pageSize: 'A4', pageMargins: [48, 44, 48, 44],
      info: { title: `${cv.name} – CV`, author: cv.name },
      defaultStyle: { fontSize: 10, lineHeight: 1.2, color: '#333332' },
      styles: { h2: { fontSize: 13, bold: true, color: '#333332', margin: [0, 14, 0, 5] } },
      // Never leave a heading alone at the foot of a page
      pageBreakBefore: (node, after) => node.headlineLevel === 1 && after.length === 0,
      content: [
        { text: cv.name, fontSize: 24, bold: true },
        { text: cv.title, fontSize: 12 },
        { text: shortLink(cv), link: cv.link, decoration: 'underline', margin: [0, 4, 0, 0] },
        { text: cv.email, link: `mailto:${cv.email}`, decoration: 'underline' },
        cv.phone,
        h('Summary'), ...cv.about.map(t => ({ text: t, margin: [0, 0, 0, 3] })),
        h('Skills'), ...cv.skills.map(([k, v]) => ({ text: [{ text: `${k}: `, bold: true }, v], margin: [0, 0, 0, 2] })),
        h('Experience'),
        ...cv.jobs.map(j => ({
          unbreakable: true, margin: [0, 0, 0, 9],
          stack: [
            { columns: [{ text: [{ text: j.company, link: j.site, decoration: 'underline' }], bold: true, fontSize: 11 }, { text: j.when, alignment: 'right', width: 'auto', color: '#73736f' }] },
            { text: j.role, margin: [0, 0, 0, 2] },
            ...(j.links.length ? [{ text: j.links.flatMap(([k, v], i) => [i ? '  ·  ' : '', { text: k, link: v, decoration: 'underline' }]), margin: [0, 0, 0, 2] }] : []),
            { ul: j.items },
          ],
        })),
        { unbreakable: true, stack: [h('Speaking'), { text: cv.talk.title, bold: true }, cv.talk.where,
          { text: cv.talk.url.replace('https://', ''), link: cv.talk.url, decoration: 'underline' }] },
        { unbreakable: true, stack: [h('Education'), { text: cv.edu.school, bold: true }, cv.edu.degree] },
      ],
    };
  }

  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  const load = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok;
    s.onerror = () => { s.remove(); fail(new Error(`Could not load ${src}`)); };
    document.head.append(s);
  });

  async function make(kind) {
    const cv = readPage();
    if (kind === 'md') return new Blob([toMarkdown(cv)], { type: 'text/markdown;charset=utf-8' });
    // The PDF library is about 2 MB, so it is loaded only on the first press
    if (!window.pdfMake) await load('vendor/pdfmake.min.js');
    if (!window.pdfMake.vfs) await load('vendor/vfs_fonts.js');
    return new Promise((ok, fail) => {
      window.pdfMake.createPdf(toPdf(cv)).getBlob(ok);
      setTimeout(() => fail(new Error('PDF took too long')), 30000);
    });
  }

  for (const b of all('[data-save]')) b.addEventListener('click', async () => {
    const kind = b.dataset.save;
    b.disabled = true;
    status.textContent = '';
    try {
      save(await make(kind), `${FILE}.${kind}`);
    } catch (e) {
      console.error(e);
      status.textContent = 'The file could not be created. Please reload the page and try again.';
    }
    b.disabled = false;
  });
}
