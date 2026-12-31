/* ============================================================================
 * HRMATDShifts – Full Keyboard Navigation, Enter-as-Tab & Shortcut Commands
 * ============================================================================ */
(function () {
    'use strict';

    function getTopModal() {
        const ids = ['ovShortcuts', 'ovDelete', 'ovPdfPreview', 'ovDetail', 'ov'];
        for (let i = 0; i < ids.length; i++) {
            const el = document.getElementById(ids[i]);
            if (el && el.classList.contains('open')) return el;
        }
        return null;
    }

    function isVisible(el) {
        if (!el) return false;
        if (el.disabled || el.type === 'hidden') return false;
        if (el.tabIndex < 0 && !el.classList.contains('seg')) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
    }

    function getFocusableElements(container) {
        const scope = container || document.querySelector('.shift-app') || document;
        const selector = [
            'input:not([type="hidden"]):not([disabled]):not([readonly])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            'button:not([disabled])',
            '.tp:not(.readonly) .seg',
            '.custom-dd-wrapper .custom-dd-trigger',
            '.custom-dd-wrapper .custom-dd-box',
            '[tabindex]:not([tabindex="-1"])'
        ].join(', ');

        const raw = Array.from(scope.querySelectorAll(selector));
        const result = [];
        const seen = new Set();

        for (let i = 0; i < raw.length; i++) {
            const el = raw[i];
            if (seen.has(el)) continue;
            // Skip hidden original <select> wrapped by custom-select-2.js
            if (el.tagName === 'SELECT' && el.nextElementSibling && el.nextElementSibling.classList.contains('custom-dd-wrapper')) {
                continue;
            }
            // Skip modal close '×' button in header during Enter-as-Tab flow (keep Esc for closing)
            if (el.closest('.mh') && el.getAttribute('aria-label') === 'Close') {
                continue;
            }
            if (isVisible(el)) {
                seen.add(el);
                result.push(el);
            }
        }
        return result;
    }

    function moveFocus(currentEl, direction) {
        const topModal = getTopModal();
        const focusables = getFocusableElements(topModal);
        if (!focusables.length) return;

        let idx = focusables.indexOf(currentEl);
        // If currentEl is inside a .tp (e.g. a segment), and moving forward from a segment,
        // move to the next segment or out of .tp if at the last segment.
        if (idx === -1 && currentEl) {
            const wrapper = currentEl.closest('.custom-dd-wrapper');
            if (wrapper) {
                const trigger = wrapper.querySelector('.custom-dd-trigger, .custom-dd-box, [tabindex]');
                if (trigger) idx = focusables.indexOf(trigger);
            }
        }

        const nextIdx = idx === -1
            ? 0
            : (idx + direction + focusables.length) % focusables.length;

        const target = focusables[nextIdx];
        if (target) {
            target.focus();
            if (target.tagName === 'INPUT' && typeof target.select === 'function' && target.type !== 'checkbox') {
                try { target.select(); } catch (e) { }
            }
        }
    }

    function isTypingInTextControl(el) {
        if (!el) return false;
        const tag = el.tagName;
        if (tag === 'INPUT') {
            const t = (el.type || 'text').toLowerCase();
            return t !== 'checkbox' && t !== 'radio' && t !== 'button' && t !== 'submit';
        }
        return tag === 'TEXTAREA' || el.isContentEditable;
    }

    function isCustomDropdownOpen(el) {
        if (!el) return false;
        const dd = el.closest('.custom-dd-wrapper');
        if (!dd) return false;
        return dd.classList.contains('open') || !!dd.querySelector('.custom-dd-dropdown.open, .custom-dd-menu.open, .custom-dd-list[style*="block"]');
    }

    function isFlatpickrOpen() {
        const cal = document.querySelector('.flatpickr-calendar.open');
        return !!cal;
    }

    function focusFirstTableRow(tableBodySelector) {
        const row = document.querySelector(tableBodySelector + ' tr[tabindex="0"]');
        if (row) {
            row.focus();
            return true;
        }
        return false;
    }

    function handleTableRowKeydown(e, row) {
        const tbody = row.parentElement;
        if (!tbody) return;
        const rows = Array.from(tbody.querySelectorAll('tr[tabindex="0"]'));
        const idx = rows.indexOf(row);

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            const next = rows[Math.min(rows.length - 1, idx + 1)];
            if (next) next.focus();
            return;
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = rows[Math.max(0, idx - 1)];
            if (prev) prev.focus();
            return;
        }

        const shiftId = row.getAttribute('data-shift-id');
        const detailIdx = row.getAttribute('data-detail-idx');
        const modalDetailIdx = row.getAttribute('data-modal-detail-idx');

        if (row.classList.contains('master-row') && shiftId) {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                if (typeof window.toggleExpand === 'function') window.toggleExpand(shiftId);
            } else if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                if (typeof window.openForm === 'function') window.openForm(shiftId);
            } else if (e.key === 'Delete') {
                e.preventDefault();
                if (typeof window.del === 'function') window.del(shiftId);
            } else if (e.key === 'a' || e.key === 'A') {
                e.preventDefault();
                if (typeof window.openStandaloneDetailModal === 'function') window.openStandaloneDetailModal('add', shiftId);
            }
        } else if (shiftId && detailIdx !== null) {
            const dIdx = parseInt(detailIdx, 10);
            if (e.key === 'v' || e.key === 'V' || e.key === 'Enter') {
                e.preventDefault();
                if (typeof window.openStandaloneDetailModal === 'function') window.openStandaloneDetailModal('view', shiftId, dIdx);
            } else if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                if (typeof window.openStandaloneDetailModal === 'function') window.openStandaloneDetailModal('edit', shiftId, dIdx);
            } else if (e.key === 'Delete') {
                e.preventDefault();
                if (typeof window.deleteStandaloneDetail === 'function') window.deleteStandaloneDetail(shiftId, dIdx);
            }
        } else if (modalDetailIdx !== null) {
            const mIdx = parseInt(modalDetailIdx, 10);
            if (e.key === 'v' || e.key === 'V' || e.key === 'Enter') {
                e.preventDefault();
                if (typeof window.openDetailModal === 'function') window.openDetailModal('view', mIdx);
            } else if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                if (typeof window.openDetailModal === 'function') window.openDetailModal('edit', mIdx);
            } else if (e.key === 'Delete') {
                e.preventDefault();
                if (typeof window.removeModalDetail === 'function') window.removeModalDetail(mIdx);
            }
        }
    }

    document.addEventListener('keydown', function (e) {
        const active = document.activeElement;
        const topModal = getTopModal();

        // 1. Escape closes topmost modal or open export menu
        if (e.key === 'Escape') {
            if (isFlatpickrOpen()) return;
            const exp = document.getElementById('exp');
            if (exp && exp.classList.contains('open')) {
                exp.classList.remove('open');
                return;
            }
            if (topModal) {
                e.preventDefault();
                if (topModal.id === 'ovShortcuts' && typeof window.closeShortcutsModal === 'function') window.closeShortcutsModal();
                else if (topModal.id === 'ovDelete' && typeof window.closeDeleteModal === 'function') window.closeDeleteModal();
                else if (topModal.id === 'ovPdfPreview' && typeof window.closePdfPreviewModal === 'function') window.closePdfPreviewModal();
                else if (topModal.id === 'ovDetail' && typeof window.closeDetailModal === 'function') window.closeDetailModal();
                else if (topModal.id === 'ov' && typeof window.closeForm === 'function') window.closeForm();
            }
            return;
        }

        // 2. Global & Modal Shortcut Commands
        if (e.key === 'F1' || (e.key === '?' && !isTypingInTextControl(active))) {
            e.preventDefault();
            if (topModal && topModal.id === 'ovShortcuts') window.closeShortcutsModal();
            else if (typeof window.openShortcutsModal === 'function') window.openShortcutsModal();
            return;
        }

        if ((e.ctrlKey || e.altKey) && (e.key === 's' || e.key === 'S')) {
            if (topModal && topModal.id === 'ovDetail') {
                e.preventDefault();
                if (typeof window.saveDetailItem === 'function') window.saveDetailItem();
                return;
            }
            if (topModal && topModal.id === 'ov') {
                e.preventDefault();
                if (typeof window.save === 'function') window.save();
                return;
            }
        }

        if (e.key === 'F2' || (e.altKey && (e.key === 'n' || e.key === 'N'))) {
            if (!topModal) {
                e.preventDefault();
                if (typeof window.openForm === 'function') window.openForm();
                return;
            }
        }

        if (e.altKey && (e.key === 'd' || e.key === 'D')) {
            if (topModal && topModal.id === 'ov') {
                e.preventDefault();
                if (typeof window.openDetailModal === 'function') window.openDetailModal('add');
                return;
            }
        }

        if (!topModal) {
            if (e.altKey && (e.key === 'f' || e.key === 'F') || (e.key === '/' && !isTypingInTextControl(active))) {
                e.preventDefault();
                const gs = document.getElementById('gs');
                if (gs) { gs.focus(); gs.select(); }
                return;
            }
            if (e.altKey && (e.key === 'l' || e.key === 'L')) {
                e.preventDefault();
                const ls = document.getElementById('ls');
                if (ls) { ls.focus(); ls.select(); }
                return;
            }
            if (e.altKey && (e.key === 'r' || e.key === 'R')) {
                e.preventDefault();
                if (typeof window.resetF === 'function') window.resetF();
                return;
            }
            if (e.altKey && (e.key === 'e' || e.key === 'E')) {
                e.preventDefault();
                if (typeof window.toggleExpandAll === 'function') window.toggleExpandAll();
                return;
            }
            if (e.altKey && (e.key === 'p' || e.key === 'P')) {
                e.preventDefault();
                if (typeof window.previewPdfReport === 'function') window.previewPdfReport();
                return;
            }
            if (e.altKey && (e.key === 'x' || e.key === 'X')) {
                e.preventDefault();
                if (typeof window.exportExcelReport === 'function') window.exportExcelReport();
                return;
            }
        }

        // 3. Modal Focus Trapping on Tab / Shift+Tab
        if (e.key === 'Tab' && topModal) {
            const focusables = getFocusableElements(topModal);
            if (focusables.length) {
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && active === first) {
                    e.preventDefault();
                    last.focus();
                    return;
                } else if (!e.shiftKey && active === last) {
                    e.preventDefault();
                    first.focus();
                    return;
                }
            }
        }

        // 4. Table Row Navigation (Master Table & Details Sub-Table)
        if (active && active.tagName === 'TR' && active.hasAttribute('tabindex')) {
            handleTableRowKeydown(e, active);
            return;
        }

        // 5. Enter-as-Tab Navigation
        if (e.key === 'Enter') {
            // Confirm Delete Modal: Enter confirms delete unless focused on No button
            if (topModal && topModal.id === 'ovDelete') {
                if (active && active.tagName === 'BUTTON') return;
                e.preventDefault();
                if (typeof window.confirmDeleteAction === 'function') window.confirmDeleteAction();
                return;
            }

            // Search inputs on main page: Enter jumps to first table row
            if (active && (active.id === 'gs' || active.id === 'ls')) {
                e.preventDefault();
                focusFirstTableRow('#tb');
                return;
            }

            // Allow normal click on buttons, links, and KPI cards
            if (active && (active.tagName === 'BUTTON' || active.tagName === 'A' || active.classList.contains('kpi'))) {
                return;
            }

            // Allow Shift+Enter for newline inside textarea; plain Enter moves next
            if (active && active.tagName === 'TEXTAREA' && e.shiftKey) {
                return;
            }

            // If a flatpickr calendar is open, let it handle Enter
            if (isFlatpickrOpen()) {
                return;
            }

            // Inside custom-dd-wrapper: if an option is keyboard-highlighted, select it first, then close and move next
            if (active && active.closest('.custom-dd-wrapper')) {
                e.preventDefault();
                const ddWrap = active.closest('.custom-dd-wrapper');
                const hl = ddWrap.querySelector('.custom-dd-option.kbd-hl');
                if (hl) {
                    hl.click();
                }
                ddWrap.classList.remove('open');
                moveFocus(active, e.shiftKey ? -1 : 1);
                return;
            }

            if (active) {
                const isFormControl =
                    active.tagName === 'INPUT' ||
                    active.tagName === 'SELECT' ||
                    active.tagName === 'TEXTAREA' ||
                    active.classList.contains('seg') ||
                    !!active.closest('.custom-dd-wrapper');

                if (isFormControl) {
                    e.preventDefault();
                    moveFocus(active, e.shiftKey ? -1 : 1);
                }
            }
        }
    });

    // Ensure custom-dd-wrapper triggers are keyboard-focusable
    function ensureCustomDropdownsFocusable() {
        document.querySelectorAll('.custom-dd-wrapper').forEach(function (wrap) {
            const trigger = wrap.querySelector('.custom-dd-trigger, .custom-dd-box, .custom-dd-display');
            if (trigger && !trigger.hasAttribute('tabindex')) {
                trigger.setAttribute('tabindex', '0');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureCustomDropdownsFocusable);
    } else {
        ensureCustomDropdownsFocusable();
    }

    // Re-apply focusability after dynamic re-inits
    const origReinit = window.reinitCustomDropdownById;
    if (typeof origReinit === 'function') {
        window.reinitCustomDropdownById = function (id) {
            origReinit(id);
            setTimeout(ensureCustomDropdownsFocusable, 0);
        };
    }
})();

