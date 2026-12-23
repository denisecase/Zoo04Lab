import { spawn } from 'node:child_process';
import { cpSync, copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

const site = 'target/pages';
mkdirSync(site, { recursive: true });
cpSync('docs', site, { recursive: true });
copyFileSync('pages/index.html', site + '/index.html');
mkdirSync(site + '/zoo', { recursive: true });

const server = spawn('java', ['-jar', process.argv[2], '--server.address=127.0.0.1',
    '--server.port=0'], { stdio: ['ignore', 'pipe', 'inherit'] });

async function render(base, route) {
    const response = await fetch(base + route, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(route + ' returned ' + response.status);
    return response.text();
}

try {
    const base = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(Error('Zoo startup timed out')), 60000);
        server.once('exit', () => {
            clearTimeout(timeout);
            reject(Error('Zoo stopped during startup'));
        });
        let log = '';
        server.stdout.on('data', chunk => {
            process.stdout.write(chunk);
            log += chunk;
            const port = log.match(/Tomcat started on port(?:\(s\):)? (\d+)/);
            if (port) {
                clearTimeout(timeout);
                resolve('http://127.0.0.1:' + port[1]);
            }
        });
    });

    const routes = new Map([['/', 'index.html']]);
    // Iterating the map also visits routes discovered in each rendered page.
    for (const [route, file] of routes) {
        const html = (await render(base, route))
            .replace(/href="\/(?:\?id=(\d+)|([a-z]+))?"/g, (match, id, name) => {
                const target = id ? 'animal-' + id : name || 'index';
                routes.set(match.slice(6, -1), target + '.html');
                return 'href="' + target + '.html"';
            })
            .replace('https://zooweb.herokuapp.com/', '../index.html')
            .replace('Deployed free on Heroku', 'Zoo home');
        writeFileSync(site + '/zoo/' + file, html);
    }
    if (![...routes.keys()].some(route => route.startsWith('/?id='))) {
        throw Error('No animal links found');
    }
    console.log('Rendered ' + routes.size + ' Zoo pages');
} finally {
    server.kill();
}
