import {$, el, getJSON, LOCAL, localRequest, ROOT} from './core.js?v=20261017-types1';

const preview = LOCAL && new URLSearchParams(location.search).has('homepagePreview');
let homepage;

function localized(value, lang) {
    return value[lang] || value.zh;
}

export function renderHomepage(lang) {
    if (!homepage) return;
    const name = localized(homepage.name, lang);
    $('#site-name').textContent = name;
    document.title = name;
    $('meta[property="og:title"]').content = name;
    $('#team-title').textContent = localized(homepage.heading, lang);
    const members = $('#team-members');
    members.replaceChildren();
    for (const member of homepage.members) {
        const article = el('article', null, 'team-member');
        article.append(el('h3', localized(member.name, lang)));
        const role = localized(member.role, lang);
        if (role) article.append(el('p', role, 'team-role'));
        for (const paragraph of localized(member.bio, lang).split('\n').filter(line => line.trim())) {
            article.append(el('p', paragraph, 'team-bio'));
        }
        if (member.url) {
            const url = URL.canParse(member.url) ? new URL(member.url) : null;
            if (url?.protocol === 'https:' && !url.username && !url.password) {
                const link = el('a', localized(member.link, lang) || (lang === 'en' ? 'Contact ↗' : '联系 ↗'), 'text-link');
                link.href = url.href;
                link.target = '_blank';
                link.rel = 'noopener';
                article.append(link);
            }
        }
        members.append(article);
    }
}

function previewBanner(loaded) {
    const banner = el('div', null, 'preview-banner');
    const label = el('span');
    label.dataset.zh = loaded ? '本地首页草稿预览' : '无法读取首页草稿';
    label.dataset.en = loaded ? 'Local homepage draft preview' : 'Could not load the homepage draft';
    const section = el('a');
    section.href = '#about';
    section.dataset.zh = '查看团队介绍';
    section.dataset.en = 'View the team';
    const back = el('a');
    back.href = new URL('admin/?homepage=1', ROOT).href;
    back.dataset.zh = '返回首页编辑 →';
    back.dataset.en = 'Back to homepage editor →';
    banner.append(label, ' · ', section, ' · ', back);
    document.body.prepend(banner);
    document.body.classList.add('homepage-preview');
}

export async function loadHomepage() {
    try {
        homepage = preview ? (await localRequest('homepage')).homepage : await getJSON('data/homepage.json');
        if (preview) previewBanner(true);
    } catch {
        if (preview) previewBanner(false);
        const error = el('p');
        error.dataset.zh = '团队介绍暂时无法加载，请刷新页面重试。';
        error.dataset.en = 'The team introduction could not load. Please refresh to try again.';
        $('#team-members').replaceChildren(error);
    }
}
