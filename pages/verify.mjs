import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';

const preview = 'target/preview/Zoo04Lab/';
const root = new URL('https://denisecase.github.io/Zoo04Lab/');
const repo = 'https://github.com/denisecase/Zoo04Lab/';
const pkg = 'edu/nwmissouri/zoo04lab/';
const read = path => readFileSync(path, 'utf8');

function demo(html, file) {
    const text = html.match(/class="animal-demo"[^>]*>([^<]*)</)?.[1];
    assert(text?.trim(), 'Missing escaped output in ' + file);
    return text;
}

// ZooSiteTest checks the MVC preview against independent Java group execution.
// Compare the published links and text, allowing for the two URL layouts.
export function verifySite(site, rendered) {
    const menu = [...read(preview + 'index.html').matchAll(/href="\/Zoo04Lab\/animals\/(\d+)\/"[^>]*>\s*\d+-([^<]+)</g)];
    assert.equal(menu.length, 60);
    const labels = menu.map(([, id, name]) => [id, id + '-' + name.trim()]);
    const info = ['about', 'games', 'persons', 'rides', 'vehicles'];
    const files = ['index.html', ...info.map(name => name + '.html'),
        ...menu.map(([, id]) => 'animal-' + id + '.html')];
    assert.deepEqual(rendered, new Set(files));

    for (const file of ['index.html', ...files.map(name => 'zoo/' + name)]) {
        const html = read(site + '/' + file);
        const links = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
        assert.equal(html.match(/<h1\b/g)?.length, 1, file);
        for (const link of links) {
            const url = new URL(link, new URL(file, root));
            if (url.href.startsWith(root.href)) {
                assert(!link.startsWith('/'), link);
                assert(statSync(site + '/' + url.pathname.slice(root.pathname.length)).isFile(), link);
                if (url.hash) assert(html.includes('id="' + url.hash.slice(1) + '"'), link);
            } else if (link.startsWith(repo + 'blob/main/') || link.startsWith(repo + 'commits/main/')) {
                assert(statSync(link.slice(link.indexOf('/main/') + '/main/'.length)).isFile(), link);
            } else {
                assert(link.startsWith('https://'), link);
            }
        }
        if (file === 'index.html') {
            assert(links.includes('zoo/index.html') && links.includes(pkg + 'package-summary.html'));
            continue;
        }
        assert(links.includes('index.html'), file);
        if (info.some(name => file === 'zoo/' + name + '.html')) {
            assert(html.includes('<article>') && !html.includes('To edit this file'), file);
            continue;
        }
        for (const name of info) assert(links.includes(name + '.html'), file);
        const choices = [...html.matchAll(/<a\b[^>]*href="animal-(\d+)\.html"[^>]*>([^<]+)</g)];
        assert.deepEqual(choices.map(([, id, label]) => [id, label.trim()]), labels, file);
        const id = file.match(/animal-(\d+)/)?.[1];
        if (!id) continue;
        const name = menu[Number(id) - 1][2].trim();
        assert.deepEqual(choices.filter(([tag]) => tag.includes('aria-current="page"'))
            .map(([, key]) => key), [id], file);
        assert.equal(demo(html, file), demo(read(preview + 'animals/' + id + '/index.html'), file), file);
        assert(links.includes('../' + pkg + name + '.html'), file);
        for (const type of [name, name + 'Group', 'Animal']) {
            assert(links.includes(repo + 'blob/main/src/main/java/' + pkg + type + '.java'), file);
        }
        for (const type of [name, name + 'Group']) {
            const test = 'src/test/java/' + pkg + type + 'Test.java';
            assert.equal(links.includes(repo + 'blob/main/' + test), existsSync(test), test);
        }
    }
    console.log('Verified landing page and ' + rendered.size + ' Zoo pages in ' + site);
}
