/* Builds the 2027 tracker from races.js. No results are typed here. */
function renderSeason() {
    var RACES = (window.RACES_2027 || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var FINAL = window.FINAL_POINTS_2027 || {};

    // One card per kart + class. "last" = the same class in 2026, from the 2026 season record.
    var ENTRIES = [
        { kart: '14',  cls: 'Box Stock', driver: 'Travis Rainey', tone: 'red',
          label: 'Box Stock', sub: '#14 Phantom',
          last: { wins: 2, top3: 6, heatWins: 2, standing: '🏆 Champion — 294 pts' } },
        { kart: '10X', cls: 'RWYB', driver: 'Travis Rainey', tone: 'yellow',
          label: 'Run What You Brung', sub: '#10X',
          last: { wins: 0, top3: 1, heatWins: 0, standing: '3rd in points' } },
        { kart: '3',   cls: 'Clone', driver: 'Ronnie Rainey', tone: 'blue',
          label: 'Clone', sub: '#3',
          last: { wins: 0, top3: 3, heatWins: 0, standing: '4th in points' } },
        { kart: '3',   cls: 'RWYB', driver: 'Ronnie Rainey', tone: 'blue',
          label: 'Run What You Brung', sub: '#3',
          last: { wins: 0, top3: 2, heatWins: 0, standing: '4th in points' } }
    ];

    function isNum(v) { return typeof v === 'number' && isFinite(v); }
    function ord(n) {
        var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }
    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }
    function fmtDate(iso) {
        var p = iso.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]);
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });
    }
    function clsName(c) { return c === 'RWYB' ? 'Run What You Brung' : c; }
    function medal(f) { return f === 1 ? '🥇' : f === 2 ? '🥈' : f === 3 ? '🥉' : ''; }

    function statsFor(e) {
        var s = { days: 0, feats: 0, wins: 0, top3: 0, heatWins: 0, gained: 0, dnf: 0, best: null, sum: 0, n: 0 };
        RACES.forEach(function (r) {
            (r.results || []).forEach(function (x) {
                if (String(x.kart) !== e.kart || x.cls !== e.cls) return;
                s.days++;
                if (x.heat === 1) s.heatWins++;
                if (isNum(x.feat)) {
                    s.feats++; s.sum += x.feat; s.n++;
                    if (x.feat === 1) s.wins++;
                    if (x.feat <= 3) s.top3++;
                    if (s.best === null || x.feat < s.best) s.best = x.feat;
                    if (isNum(x.featStart) && x.featStart > x.feat) s.gained += x.featStart - x.feat;
                } else if (x.feat === 'DNF') { s.feats++; s.dnf++; }
            });
        });
        s.avg = s.n ? (s.sum / s.n) : null;
        return s;
    }

    // ---- team totals ----
    var team = { wins: 0, top3: 0, heatWins: 0, gained: 0 };
    var all = ENTRIES.map(function (e) {
        var s = statsFor(e);
        team.wins += s.wins; team.top3 += s.top3; team.heatWins += s.heatWins; team.gained += s.gained;
        return { e: e, s: s };
    });
    function setText(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
    setText('tDays', new Set(RACES.map(r=>r.date)).size);
    setText('tWins', team.wins);
    setText('tTop3', team.top3);
    setText('tHeat', team.heatWins);
    setText('tGained', team.gained);
    setText('through', RACES.length
        ? 'Through ' + fmtDate(RACES[RACES.length - 1].date) + ' · ' + RACES.length + ' event' + (RACES.length === 1 ? '' : 's')
        : 'Waiting for the first final result');

    // ---- class cards ----
    function cmp(now, then) {
        if (!RACES.length) return '';
        if (now > then) return ' <em class="tk-up">▲ beat 2026</em>';
        if (now === then && then > 0) return ' <em class="tk-even">= tied 2026</em>';
        return '';
    }
    var cards = all.map(function (o) {
        var e = o.e, s = o.s, fin = FINAL[e.kart + '|' + e.cls];
        var standing = fin
            ? '🏁 Final 2027 points: <strong>' + ord(fin.place) + (fin.points ? ' — ' + fin.points + ' pts' : '') + '</strong>'
            : 'Official points come out at the end of the season';
        return '<article class="tk-card tk-' + e.tone + '">' +
            '<header class="tk-card-head"><span class="tk-num">#' + esc(e.kart) + '</span>' +
            '<div><h3>' + esc(e.label) + '</h3><p>' + esc(e.driver) + ' · ' + esc(e.sub) + '</p></div></header>' +
            '<div class="tk-stats">' +
                stat(s.wins, 'Feature Wins') + stat(s.top3, 'Top-3s') + stat(s.heatWins, 'Heat Wins') +
                stat(s.avg === null ? '–' : s.avg.toFixed(1), 'Avg Finish') +
            '</div>' +
            '<ul class="tk-lines">' +
                '<li><span>Features run</span><b>' + s.feats + (s.dnf ? ' <small>(' + s.dnf + ' DNF)</small>' : '') + '</b></li>' +
                '<li><span>Best finish</span><b>' + (s.best ? ord(s.best) + ' ' + medal(s.best) : '–') + '</b></li>' +
                '<li><span>Spots gained in features</span><b>' + s.gained + '</b></li>' +
            '</ul>' +
            '<div class="tk-last"><span class="tk-last-tag">Mark to beat · 2026</span>' +
                '<p>' + e.last.wins + ' wins' + cmp(s.wins, e.last.wins) + ' · ' +
                e.last.top3 + ' top-3s' + cmp(s.top3, e.last.top3) + ' · ' + esc(e.last.standing) + '</p></div>' +
            '<p class="tk-standing">' + standing + '</p>' +
        '</article>';
    });
    function stat(v, l) { return '<div class="tk-stat"><span>' + v + '</span><small>' + l + '</small></div>'; }
    var grid = document.getElementById('tkGrid');
    if (grid) grid.innerHTML = cards.join('');

    // ---- race-by-race log, newest first ----
    function run(start, fin) {
        if (fin === undefined || fin === null) return '';
        var f = isNum(fin) ? ord(fin) + ' ' + medal(fin) : (fin === 'DNF' ? 'DNF' : 'did not start');
        return (isNum(start) ? 'started ' + ord(start) + ', ' : '') + (isNum(fin) ? 'finished ' : '') + f;
    }
    var log = document.getElementById('tkLog');
    if (log) {
        if (!RACES.length) {
            log.innerHTML = '<div class="tk-empty"><span>🏁</span><h3>No races yet</h3>' +
                '<p>The 2027 season hasn\'t started. After every race day, the heat and feature results show up here — ' +
                'and the numbers above add themselves up.</p></div>';
        } else {
            log.innerHTML = RACES.slice().reverse().map(function (r) {
                var rows = (r.results || []).map(function (x) {
                    var parts = [];
                    var h = run(x.heatStart, x.heat), f = run(x.featStart, x.feat);
                    if (h) parts.push('<span class="tk-leg">Heat</span> ' + h);
                    if (f) parts.push('<span class="tk-leg">Feature</span> ' + f);
                    return '<li><div class="tk-row-head"><span class="tk-chip">#' + esc(x.kart) + '</span>' + esc(clsName(x.cls)) + '</div>' +
                        '<div class="tk-row-body">' + parts.join('<span class="tk-dot">·</span>') + '</div>' +
                        (x.note ? '<div class="tk-row-note">' + esc(x.note) + '</div>' : '') + '</li>';
                }).join('');
                return '<article class="tk-day"><header><time>' + esc(fmtDate(r.date)) + '</time><span>' + esc(r.track || 'Camden Speedway') + '</span></header>' +
                    (r.note ? '<p class="tk-day-note">' + esc(r.note) + '</p>' : '') + '<ul>' + rows + '</ul></article>';
            }).join('');
        }
    }
}
renderSeason();
window.addEventListener('rr-results',renderSeason);
