(() => {
    'use strict';

    const format = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 10 });
    const display = (value) => format.format(value);
    const currentFormat = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    function decimalParts(number) {
        const [coefficient, exponent = '0'] = String(number).split('e');
        const [whole, fraction = ''] = coefficient.split('.');
        return [BigInt(whole + fraction), Number(exponent) - fraction.length];
    }

    function minimumBatteries(rows, capacityWh) {
        // Compare exact decimal watt-hours to the capacity before rounding up.
        const terms = rows.map(({ watts, quantity, hours }) => {
            const [wattDigits, wattExponent] = decimalParts(watts);
            const [hourDigits, hourExponent] = decimalParts(hours);
            return [wattDigits * BigInt(quantity) * hourDigits, wattExponent + hourExponent];
        });
        const scale = Math.min(0, ...terms.map(([, exponent]) => exponent));
        const total = terms.reduce((sum, [digits, exponent]) => sum + digits * 10n ** BigInt(exponent - scale), 0n);
        const capacity = BigInt(capacityWh) * 10n ** BigInt(-scale);
        return Number((total + capacity - 1n) / capacity);
    }

    function calculate(rows, capacityWh, voltages) {
        const rowTotals = rows.map(({ watts, quantity, hours }) => {
            const draw = watts * quantity;
            return { draw, wattHours: draw * hours };
        });
        const watts = rowTotals.reduce((total, row) => total + row.draw, 0);
        const wattHours = rowTotals.reduce((total, row) => total + row.wattHours, 0);
        const batteries = minimumBatteries(rows, capacityWh);
        if (!Number.isFinite(watts) || !Number.isFinite(wattHours) || !Number.isSafeInteger(batteries)) {
            return null;
        }
        return {
            rowEnergy: rowTotals.map((row) => row.wattHours / 1000),
            energy: wattHours / 1000,
            batteries,
            watts,
            current: voltages.map((voltage) => watts > 0 ? watts / voltage : null),
        };
    }

    function wireCalculator(root) {
        const form = root.querySelector('[data-calculation]');
        const resultSection = root.querySelector('[data-results]');
        const contact = root.querySelector('[data-contact]');
        const error = form.querySelector('[data-error]');
        const status = form.querySelector('[data-status]');
        const current = [...resultSection.querySelectorAll('[data-current]')];
        const capacity = Number(root.dataset.capacity);
        const voltages = root.dataset.voltages.split(',').map(Number);
        const rows = [...form.querySelectorAll('[data-load-row]')].map((row) => ({
            name: row.querySelector('.umlc-appliance').textContent,
            watts: row.querySelector('[data-field=watts]'),
            quantity: row.querySelector('[data-field=quantity]'),
            hours: row.querySelector('[data-field=hours]'),
            energy: row.querySelector('[data-row-energy]'),
        }));

        function readRows() {
            let firstError;
            const values = rows.map((row) => {
                const quantity = row.quantity.valueAsNumber;
                const active = quantity > 0;
                const entries = {};
                for (const key of ['watts', 'quantity', 'hours']) {
                    const field = row[key];
                    const number = field.valueAsNumber;
                    const missing = field.value === '' && active && key !== 'quantity';
                    const invalid = !field.validity.valid || missing ||
                        (field.value !== '' && (!Number.isFinite(number) ||
                        (key === 'quantity' && !Number.isSafeInteger(number))));
                    if (invalid) {
                        field.setAttribute('aria-invalid', 'true');
                        if (!firstError) {
                            const guidance = {
                                watts: 'enter watts as zero or a positive number.',
                                quantity: 'enter a whole quantity of zero or more.',
                                hours: 'enter runtime hours as zero or a positive number.',
                            };
                            firstError = { field, message: row.name + ' · ' + guidance[key] };
                        }
                    } else {
                        field.removeAttribute('aria-invalid');
                    }
                    entries[key] = field.value === '' ? 0 : number;
                }
                row.energy.textContent = [row.watts, row.quantity, row.hours].some(
                    (field) => field.hasAttribute('aria-invalid')
                ) ? '–' : display(entries.watts * entries.quantity * entries.hours / 1000);
                return entries;
            });
            return { values, firstError };
        }

        function invalidateResults() {
            if (!resultSection.hidden) {
                resultSection.hidden = true;
                contact.hidden = true;
                status.textContent = 'Inputs changed. Calculate again to refresh your results.';
            }
        }

        form.addEventListener('input', () => {
            invalidateResults();
            const { firstError } = readRows();
            if (!error.hidden) {
                error.hidden = !firstError;
                error.textContent = firstError?.message ?? '';
            }
        });

        form.addEventListener('reset', () => {
            invalidateResults();
            error.hidden = true;
            error.textContent = '';
            status.textContent = '';
            queueMicrotask(readRows);
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const { values, firstError } = readRows();
            const result = firstError ? null : calculate(values, capacity, voltages);
            if (!result) {
                error.textContent = firstError?.message ?? 'The total is too large. Reduce the quantities, watts, or runtime and try again.';
                error.hidden = false;
                firstError?.field.focus();
                return;
            }
            error.hidden = true;
            status.textContent = '';
            resultSection.querySelector('[data-result=energy]').textContent = display(result.energy) + ' kWh';
            resultSection.querySelector('[data-result=batteries]').textContent = result.batteries.toLocaleString('en-US');
            resultSection.querySelector('[data-result=watts]').textContent = display(result.watts) + ' W';
            current.forEach((output, index) => {
                const amps = result.current[index];
                output.textContent = amps === null ? '–' : currentFormat.format(amps) + ' Amps';
            });
            resultSection.hidden = false;
            contact.hidden = false;
            resultSection.querySelector('h3').focus();
        });

        const contactForm = root.querySelector('[data-contact-demo]');
        const postal = contactForm.querySelector('[data-postal]');
        const demoStatus = contactForm.querySelector('[data-demo-status]');
        contactForm.addEventListener('change', (event) => {
            if (event.target.name !== 'path') return;
            const installer = event.target.value === 'installer';
            postal.hidden = !installer;
            postal.querySelector('input').required = installer;
        });
        contactForm.addEventListener('input', () => { demoStatus.textContent = ''; });
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            contactForm.reset();
            postal.hidden = true;
            postal.querySelector('input').required = false;
            demoStatus.textContent = 'Demo complete. Your request was cleared.';
        });
        contactForm.querySelector('[data-demo-button]').addEventListener('click', () => contactForm.requestSubmit());

        readRows();
        form.querySelector('[type=submit]').disabled = false;
    }

    if (typeof module === 'object' && module.exports) {
        module.exports = calculate;
    } else {
        document.querySelectorAll('[data-um-load-calc]').forEach(wireCalculator);
    }
})();
