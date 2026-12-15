// Finds file-name CAPITAL LETTER problems that Windows hides but Linux (your VPS) does not.
//   run from the AFewHorrorStories folder:     node tools/check-names.js
//
//   1) every require('./x') / import / <script src> / <link href> must match the real file name EXACTLY
//   2) the names git has stored must match the names on your disk (git on Windows ignores case-only renames!)
//   3) files that exist on your disk but are not in git at all (they never reach the VPS)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const problems = [];

// does this path exist with EXACTLY this spelling, every folder and the file (what Linux sees)?
function exactExists(abs) {
    const parts = path.relative(ROOT, abs).split(path.sep);
    let dir = ROOT;
    for (const part of parts) {
        if (!fs.existsSync(dir) || !fs.readdirSync(dir).includes(part)) return false;
        dir = path.join(dir, part);
    }
    return true;
}
// the real spelling on disk, ignoring capitals (or null)
function realName(abs) {
    const dir = path.dirname(abs);
    if (!fs.existsSync(dir)) return null;
    return fs.readdirSync(dir).find((f) => f.toLowerCase() === path.basename(abs).toLowerCase()) || null;
}

// ---- all our own source files
function walk(dir, out = []) {
    for (const f of fs.readdirSync(dir)) {
        if (['node_modules', '.git', 'assets', 'data'].includes(f)) continue;
        const abs = path.join(dir, f);
        if (fs.statSync(abs).isDirectory()) walk(abs, out); else if (/\.(js|html)$/.test(f)) out.push(abs);
    }
    return out;
}

// ---- 1) references inside the code
function resolveRef(from, ref) {
    let p = path.resolve(path.dirname(from), ref);
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return path.join(p, 'index.js');   // require('./sockets') = sockets/index.js
    if (!path.extname(p)) p += '.js';
    return p;
}
for (const file of walk(ROOT)) {
    if (file === __filename) continue;                 // this script mentions require('./x') in its own comments
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const isHtml = file.endsWith('.html');
    lines.forEach((line, i) => {
        const refs = [];
        if (isHtml) { for (const m of line.matchAll(/(?:src|href)="([^"#?]+)"/g)) if (!/^(https?:|\/|data:)/.test(m[1])) refs.push(m[1]); }
        else { for (const m of line.matchAll(/(?:require\(|from\s+)'(\.{1,2}\/[^']*)'/g)) refs.push(m[1]); }
        for (const ref of refs) {
            const target = resolveRef(file, ref);
            if (exactExists(target)) continue;
            const rel = path.relative(ROOT, file) + ':' + (i + 1);
            const real = realName(target);
            if (real) problems.push(`${rel}  '${ref}'  ->  the file is really called "${real}" (capital letters differ). Change the name in this line, or rename the file.`);
            else problems.push(`${rel}  '${ref}'  ->  no such file: ${path.relative(ROOT, target)}`);
        }
    });
}

// ---- 2) + 3) git
try {
    const git = (cmd) => execSync('git ' + cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
    const flagged = new Set();    // names git has in the wrong case (lower-cased)
    const prefix = execSync('git rev-parse --show-prefix', { cwd: ROOT, encoding: 'utf8' }).trim();   // this folder, relative to the repo root
    for (const tracked of git('ls-files')) {
        const abs = path.join(ROOT, tracked);
        if (exactExists(abs)) continue;
        const real = realName(abs);
        if (real) {
            const to = path.join(path.dirname(tracked), real).split(path.sep).join('/');
            flagged.add(tracked.toLowerCase());
            problems.push(`GIT has "${tracked}" but your disk has "${to}".  Fix:  git rm --cached "${prefix}${tracked}"  and then  git add "${prefix}${to}"`);
        } else problems.push(`GIT has "${tracked}" but the file is not on your disk.`);
    }
    for (const file of git('ls-files --others --exclude-standard')) {
        if (/^(data\/|node_modules\/)/.test(file) || flagged.has(file.toLowerCase())) continue;
        problems.push(`NOT IN GIT (it will never reach the VPS): ${file}   Fix:  git add "${prefix}${file}"`);
    }
} catch (e) { console.log('(git was not available here - only the code references were checked)\n'); }

if (!problems.length) console.log('All good: every name matches exactly, and git has everything.');
else { console.log(problems.length + ' problem(s):\n\n' + problems.map((p) => '  - ' + p).join('\n')); process.exitCode = 1; }