// Shared by the home, sponsor and giveaway pages. No remote dependencies.
(() => {
    const one = selector => document.querySelector(selector);
    const all = selector => document.querySelectorAll(selector);
    const menu = one('#navLinks'), toggle = one('#navToggle');
    if (menu && toggle) {
        const close = () => {
            menu.classList.remove('open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        };
        document.addEventListener('click', e => {
            if (!menu.contains(e.target) && !toggle.contains(e.target)) close();
            toggle.setAttribute('aria-expanded', String(menu.classList.contains('open')));
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                close();
                toggle.focus();
            }
        });
        menu.addEventListener('focusout', e => {
            if (e.relatedTarget && !menu.contains(e.relatedTarget) && !toggle.contains(e.relatedTarget)) close();
        });
        matchMedia('(max-width:1200px)').addEventListener('change', close);
    }

    const tier = one('#sponsorship-type');
    all('[data-package]').forEach(link => link.addEventListener('click', () => {
        tier.value = link.dataset.package;
        tier.dispatchEvent(new Event('change', {bubbles:true}));
        one('#sponsorshipForm input:not([type=hidden])').focus({preventScroll:true});
    }));

    const item = one('#order-item'), size = one('#order-size'), qty = one('#order-qty');
    if (item && size && qty) {
        function price() {
            const unit = Number(size.value.match(/\$(\d+)/)?.[1]);
            const count = qty.valueAsNumber;
            const total = item.value === 'Team Sticker'
                ? Math.floor(count / 2) * 12 + count % 2 * unit : count * unit;
            one('#rr-total').textContent = unit && qty.validity.valid && Number.isSafeInteger(total)
                ? 'Estimated subtotal $' + total.toLocaleString('en-US') + ' · Shipping excluded' : '';
        }
        all('.merch-info').forEach(card => {
            const name = card.querySelector('h3').textContent.trim();
            if (![...item.options].some(o => o.value === name)) return;
            const link = document.createElement('a');
            link.className = 'rr-action';
            link.href = '#order';
            link.textContent = 'Order ' + name;
            link.onclick = () => {
                if (item.value !== name) {
                    item.value = name;
                    item.dispatchEvent(new Event('change', {bubbles:true}));
                }
                size.focus({preventScroll:true});
            };
            card.append(link);
        });
        const form = one('#orderForm');
        form.addEventListener('change', price);
        qty.addEventListener('input', price);
        form.addEventListener('reset', () => setTimeout(() => item.dispatchEvent(new Event('change',{bubbles:true})),0));
        if (item.value && !size.options[1]) item.dispatchEvent(new Event('change'));
        price();
    }

    all('[data-track-date]').forEach(row => {
        const date = row.dataset.trackDate.replaceAll('-', '');
        const link = document.createElement('a');
        link.textContent = 'Save date';
        link.className = 'rr-action';
        link.setAttribute('aria-label','Save tentative track date ' + row.dataset.trackDate);
        link.download = 'Woodlawn-' + date + '.ics';
        const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rainey Racing//Schedule//EN',
            // Same UID rule as the race center's schedule, so saving a date in
            // both places leaves one calendar entry instead of two.
            'BEGIN:VEVENT','UID:adjoining-hearts-raceway-' + date + '@raineymotorsports.com',
            'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z',
            'DTSTART;VALUE=DATE:' + date, 'STATUS:TENTATIVE','TRANSP:TRANSPARENT',
            'SUMMARY:Adjoining Hearts Raceway - Rainey Racing attendance pending',
            'LOCATION:2635 Liverpool Rd\\, Woodlawn\\, TN',
            'DESCRIPTION:Track date only. Check team attendance before travel.',
            'URL:https://raineymotorsports.com/#schedule','END:VEVENT','END:VCALENDAR',''];
        link.href = URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
        row.append(link);
    });

    const promo = one('a[href="giveaway/"]');
    if (promo) {
        function refreshPromo() {
            const left = Date.parse('2027-01-01T00:00:00-06:00') - Date.now();
            if (left > 0) return setTimeout(refreshPromo, Math.min(left, 86400000));
            promo.parentElement.remove();
            all('.ticker-item').forEach(el => {
                if (el.textContent.includes('Fan Pack Giveaway')) el.remove();
            });
        }
        refreshPromo();
    }

    // Existing click handlers populate the overlays before focus moves inside.
    for (const [selector, id] of [['.gallery-item','#lightbox'],['.bio-btn','#bioModal']]) {
        const dialog = one(id);
        if (!dialog) continue;
        let opener;
        all(selector).forEach(el => {
            if (el.tagName === 'FIGURE') {
                el.tabIndex = 0;
                el.setAttribute('role','button');
                el.setAttribute('aria-label',el.querySelector('img')?.alt || 'Open photo');
                el.onkeydown = e => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
                };
            }
            el.addEventListener('click', () => { opener = el; });
        });
        new MutationObserver(() => {
            if (dialog.classList.contains('open')) dialog.querySelector('button').focus();
            else opener?.focus({preventScroll:true});
        }).observe(dialog,{attributes:true,attributeFilter:['class']});
        dialog.addEventListener('keydown', e => {
            if (e.key !== 'Tab') return;
            const nodes = dialog.querySelectorAll('button,a[href],[tabindex="0"]');
            const first = nodes[0], last = nodes[nodes.length-1];
            if (document.activeElement === (e.shiftKey ? first : last)) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            }
        });
    }
})();
