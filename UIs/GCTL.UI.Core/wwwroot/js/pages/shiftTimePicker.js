/* ============================================================================
 * Shared 12-Hour TimePicker (.tp) — Same as Shift Setup (/HRMATDShifts/)
 * ============================================================================ */
(function (window) {
    'use strict';

    function injectStyles() {
        if (document.getElementById('shift-tp-styles')) return;
        var st = document.createElement('style');
        st.id = 'shift-tp-styles';
        st.textContent = `
            .tp {
                display: inline-flex;
                align-items: center;
                gap: 2px;
                background: #ffffff;
                border: 1px solid #ced4da;
                border-radius: 6px;
                padding: 4px 6px;
                width: fit-content;
                user-select: none;
            }
            .tp.readonly {
                opacity: 0.6;
                pointer-events: none;
                background: #f1f5f9;
                border-color: #cbd5e1;
            }
            .tp .seg {
                padding: 2px 4px;
                border-radius: 3px;
                min-width: 24px;
                text-align: center;
                font-variant-numeric: tabular-nums;
                cursor: default;
                outline: 0;
                font-size: 13.5px;
                font-weight: 600;
                color: #1f2937;
            }
            .tp .seg:focus {
                background: #3b6fd8;
                color: #fff;
            }
            .tp .sp {
                display: flex;
                flex-direction: column;
                margin-left: 5px;
                gap: 1px;
            }
            .tp .sp i {
                font-style: normal;
                width: 16px;
                height: 10px;
                background: #d8dbe3;
                border: 1px solid #aab;
                border-radius: 2px;
                font-size: 7px;
                line-height: 8px;
                text-align: center;
                cursor: pointer;
                color: #1f2937;
            }
            .tp .sp i:hover {
                background: #c3cdee;
            }
        `;
        document.head.appendChild(st);
    }

    function to12HourString(val) {
        if (!val) {
            var now = new Date();
            return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        }
        if (val instanceof Date) {
            if (isNaN(val.getTime())) val = new Date();
            return val.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        }
        var s = String(val).trim();
        var m12 = s.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?\s*(AM|PM)$/i);
        if (m12) {
            var h = parseInt(m12[1], 10);
            var m = parseInt(m12[2], 10);
            var sec = m12[3] ? parseInt(m12[3], 10) : 0;
            var p = m12[4].toUpperCase();
            return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + ' ' + p;
        }
        var m24 = s.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
        if (m24) {
            var h24 = parseInt(m24[1], 10);
            var min = parseInt(m24[2], 10);
            var sec24 = m24[3] ? parseInt(m24[3], 10) : 0;
            var ap = h24 >= 12 ? 'PM' : 'AM';
            var h12 = h24 % 12;
            if (h12 === 0) h12 = 12;
            return String(h12).padStart(2, '0') + ':' + String(min).padStart(2, '0') + ':' + String(sec24).padStart(2, '0') + ' ' + ap;
        }
        var parsed = new Date(s);
        if (!isNaN(parsed.getTime())) {
            return parsed.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        }
        return '09:00:00 AM';
    }

    function paint(el) {
        var p = function (n) { return String(n).padStart(2, '0'); };
        el.querySelector('[data-k=h]').textContent = p(el.v.h);
        el.querySelector('[data-k=m]').textContent = p(el.v.m);
        el.querySelector('[data-k=s]').textContent = p(el.v.s);
        el.querySelector('[data-k=p]').textContent = el.v.p;
    }

    function getTP(el) {
        if (!el || !el.v) return '09:00:00 AM';
        var p = function (n) { return String(n).padStart(2, '0'); };
        return p(el.v.h) + ':' + p(el.v.m) + ':' + p(el.v.s) + ' ' + el.v.p;
    }

    function syncInputs(el, input, hiddenInput) {
        var val = getTP(el);
        if (input) input.value = val;
        if (hiddenInput) hiddenInput.value = val;
    }

    function setTP(el, str) {
        if (!el) return;
        var s = to12HourString(str);
        var m = s.match(/(\d+):(\d+):(\d+)\s*(AM|PM)/i);
        el.v = m ? { h: +m[1], m: +m[2], s: +m[3], p: m[4].toUpperCase() } : { h: 9, m: 0, s: 0, p: 'AM' };
        paint(el);
    }

    function bump(el, k, d, input, hiddenInput) {
        var v = el.v;
        if (k === 'h') v.h = ((v.h - 1 + d + 12) % 12) + 1;
        else if (k === 'm') v.m = (v.m + d + 60) % 60;
        else if (k === 's') v.s = (v.s + d + 60) % 60;
        else v.p = v.p === 'AM' ? 'PM' : 'AM';
        paint(el);
        syncInputs(el, input, hiddenInput);
    }

    function buildTP(el, val, input, hiddenInput) {
        if (!el) return;
        el.className = 'tp';
        el.innerHTML = '<span class="seg" tabindex="0" data-k="h"></span>:<span class="seg" tabindex="0" data-k="m"></span>:<span class="seg" tabindex="0" data-k="s"></span> <span class="seg" tabindex="0" data-k="p"></span><span class="sp"><i data-d="1">▲</i><i data-d="-1">▼</i></span>';
        el.active = 'h';
        setTP(el, val);
        syncInputs(el, input, hiddenInput);

        var segs = Array.from(el.querySelectorAll('.seg'));
        segs.forEach(function (s, i) {
            s.onfocus = function () { el.active = s.dataset.k; };
            s.onkeydown = function (e) {
                var k = s.dataset.k;
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    bump(el, k, e.key === 'ArrowUp' ? 1 : -1, input, hiddenInput);
                } else if (e.key === 'ArrowRight' && segs[i + 1]) {
                    e.preventDefault();
                    segs[i + 1].focus();
                } else if (e.key === 'ArrowLeft' && segs[i - 1]) {
                    e.preventDefault();
                    segs[i - 1].focus();
                } else if (/^\d$/.test(e.key) && k !== 'p') {
                    e.preventDefault();
                    var max = k === 'h' ? 12 : 59;
                    var t = el.buf && el.bk === k ? +(el.buf + e.key) : +e.key;
                    if (t <= max && !(k === 'h' && t === 0 && el.buf)) {
                        el.v[k] = k === 'h' && t === 0 ? 12 : t;
                        paint(el);
                        syncInputs(el, input, hiddenInput);
                    }
                    if ((el.buf && el.bk === k) || (+e.key > (k === 'h' ? 1 : 5))) {
                        el.buf = '';
                        if (segs[i + 1]) segs[i + 1].focus();
                    } else {
                        el.buf = e.key;
                        el.bk = k;
                    }
                } else if (k === 'p' && /^[ap]$/i.test(e.key)) {
                    e.preventDefault();
                    el.v.p = e.key.toLowerCase() === 'a' ? 'AM' : 'PM';
                    paint(el);
                    syncInputs(el, input, hiddenInput);
                }
            };
            s.onwheel = function (e) {
                e.preventDefault();
                s.focus();
                bump(el, s.dataset.k, e.deltaY < 0 ? 1 : -1, input, hiddenInput);
            };
        });
        el.querySelectorAll('.sp i').forEach(function (b) {
            b.onclick = function () { bump(el, el.active, +b.dataset.d, input, hiddenInput); };
        });
    }

    window.initShiftTimePicker = function (inputId, defaultTime, disableTime) {
        injectStyles();
        var input = document.getElementById(inputId);
        var hiddenInput = document.getElementById(inputId + 'Hidden');
        if (!input) return;

        input.style.display = 'none';
        var tpEl = document.querySelector('.tp[data-tp-for="' + inputId + '"]');
        if (!tpEl) {
            tpEl = document.createElement('div');
            tpEl.setAttribute('data-tp-for', inputId);
            input.parentNode.insertBefore(tpEl, input.nextSibling);
        }

        buildTP(tpEl, defaultTime, input, hiddenInput);
        if (disableTime) {
            tpEl.classList.add('readonly');
            input.disabled = true;
            if (hiddenInput) hiddenInput.value = '';
        } else {
            tpEl.classList.remove('readonly');
            input.disabled = false;
        }
    };

    window.setShiftTimePickerReadonly = function (inputId, isReadonly) {
        var input = document.getElementById(inputId);
        var hiddenInput = document.getElementById(inputId + 'Hidden');
        var tpEl = document.querySelector('.tp[data-tp-for="' + inputId + '"]');
        if (tpEl) tpEl.classList.toggle('readonly', !!isReadonly);
        if (input) input.disabled = !!isReadonly;
        if (isReadonly && input) {
            input.value = '';
            if (hiddenInput) hiddenInput.value = '';
        }
    };
})(window);

