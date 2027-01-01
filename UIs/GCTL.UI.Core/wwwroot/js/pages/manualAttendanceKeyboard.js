/* ============================================================================
 * Enter-as-Tab & Keyboard Navigation for ManualAttendance & ManualAttendanceBulk
 * ============================================================================ */
(function () {
    'use strict';

    function isVisible(el) {
        if (!el || el.disabled || el.type === 'hidden') return false;
        if (el.tabIndex < 0 && !el.classList.contains('seg')) return false;
        var st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
        return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
    }

    function getFormScope() {
        return document.getElementById('manualAttendance-form')
            || document.getElementById('manualAttendanceBulk-form')
            || document.getElementById('HRMATDAttendanceType-form')
            || document.getElementById('companyWeekEnds-form')
            || document.getElementById('HRMAttWorkingDayDeclaration-form')
            || document.getElementById('HrmHolidayInformation-form')
            || document.getElementById('HolidayTypes-form')
            || document.querySelector('section.content')
            || document;
    }

    function getFocusableElements() {
        var scope = getFormScope();
        var selector = [
            'input:not([type="hidden"]):not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '.tp:not(.readonly) .seg',
            '.custom-dd-wrapper:not(.disabled) .custom-dd-input',
            '.custom-dd-wrapper:not(.disabled) .custom-dd-trigger',
            'button:not([disabled])'
        ].join(', ');

        var raw = Array.from(scope.querySelectorAll(selector));
        var list = [];
        var seen = new Set();

        for (var i = 0; i < raw.length; i++) {
            var el = raw[i];
            if (seen.has(el)) continue;
            // Skip hidden original <select> wrapped by custom-select-2.js
            if (el.tagName === 'SELECT' && el.nextElementSibling && el.nextElementSibling.classList.contains('custom-dd-wrapper')) continue;
            // Skip hidden original datepicker input when flatpickr altInput is present
            if (el.classList.contains('custom-datepicker') && el._flatpickr && el._flatpickr.altInput) continue;
            // Skip readonly non-datepicker text inputs (like auto-generated code)
            if (el.readOnly && !el.classList.contains('flatpickr-alt-input') && !el.classList.contains('input')) continue;
            if (isVisible(el)) {
                seen.add(el);
                list.push(el);
            }
        }
        return list;
    }

    function moveFocus(currentEl, dir) {
        var focusables = getFocusableElements();
        if (!focusables.length) return;
        var idx = focusables.indexOf(currentEl);
        var nextIdx = idx === -1 ? 0 : (idx + dir + focusables.length) % focusables.length;
        var target = focusables[nextIdx];
        if (target) {
            target.focus();
            if (target.tagName === 'INPUT' && typeof target.select === 'function' && target.type !== 'checkbox') {
                try { target.select(); } catch (e) { }
            }
        }
    }

    document.addEventListener('keydown', function (e) {
        var active = document.activeElement;

        if ((e.ctrlKey || e.altKey) && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            var saveBtn = document.querySelector('.js-manualAttendance-save, .js-manualAttendanceBulk-save, .js-HRMATDAttendanceType-save, .js-companyWeekEnds-save, .js-HRMAttWorkingDayDeclaration-save, .js-HrmHolidayInformation-save, .js-HolidayTypes-save');
            if (saveBtn) saveBtn.click();
            return;
        }

        if (e.key === 'Enter') {
            if (!active) return;
            var scope = getFormScope();
            if (!scope.contains(active)) return;

            if (active.tagName === 'BUTTON' || active.tagName === 'A') return;
            if (active.tagName === 'TEXTAREA' && e.shiftKey) return;

            var calOpen = document.querySelector('.flatpickr-calendar.open');
            if (calOpen) return;

            var ddWrap = active.closest('.custom-dd-wrapper');
            if (ddWrap) {
                e.preventDefault();
                var hl = ddWrap.querySelector('.custom-dd-option.kbd-hl');
                if (hl) hl.click();
                ddWrap.classList.remove('open');
                moveFocus(active, e.shiftKey ? -1 : 1);
                return;
            }

            var isFormControl =
                active.tagName === 'INPUT' ||
                active.tagName === 'SELECT' ||
                active.tagName === 'TEXTAREA' ||
                active.classList.contains('seg');

            if (isFormControl) {
                e.preventDefault();
                moveFocus(active, e.shiftKey ? -1 : 1);
            }
        }
    });
})();
