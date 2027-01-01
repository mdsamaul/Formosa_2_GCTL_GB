(function ($) {
    'use strict';

    var targetSelectId = null;
    var lastSavedCode = null;

    function getModalEl() {
        return document.getElementById('attendanceTypeQuickModal');
    }

    function openModal(selectId) {
        targetSelectId = selectId || 'AttendanceTypeCode';
        lastSavedCode = null;

        var modalEl = getModalEl();
        var frame = document.getElementById('attendanceTypeQuickModalFrame');
        if (!modalEl || !frame) return;

        var url = '/HRMATDAttendanceType/Index?isModal=true';
        if (typeof window.resolveUrl === 'function') {
            url = window.resolveUrl(url);
        }
        frame.src = url;

        if (window.bootstrap && window.bootstrap.Modal) {
            window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        } else {
            $(modalEl).modal('show');
        }
    }

    function syncAddButtonState(selectId) {
        var $select = $('#' + selectId);
        var $btn = $('.js-open-attendance-type-modal[data-target="' + selectId + '"]');
        if ($select.length && $btn.length) {
            $btn.prop('disabled', $select.prop('disabled'));
        }
    }

    function rebuildDropdownOptions($select, items, selectedValue) {
        if (!$select || !$select.length) return;

        var id = $select.attr('id');
        var wasDisabled = $select.prop('disabled');
        var placeholder = $select.data('placeholder') || '';
        $select.empty();
        $select.append($('<option>', { value: '', text: placeholder ? '' : '' }));

        $.each(items, function (_, item) {
            $select.append($('<option>', {
                value: item.code,
                text: item.name
            }));
        });

        if (typeof window.reinitCustomDropdownById === 'function' && id) {
            window.reinitCustomDropdownById(id);
        }

        $select.prop('disabled', wasDisabled);
        if (wasDisabled) {
            $select.next('.custom-dd-wrapper').find('.custom-dd-input, .custom-dd-clear, .custom-dd-arrow').prop('disabled', true);
        }
        if (id) {
            syncAddButtonState(id);
        }

        if (selectedValue) {
            var matched = items.find(function (x) { return x.code === selectedValue; });
            if (matched) {
                if (typeof window.setCustomDropdownValue === 'function' && id) {
                    window.setCustomDropdownValue(id, matched.code, matched.name);
                } else {
                    $select.val(matched.code).trigger('change');
                }
            }
        }
    }

    function refreshAttendanceTypeDropdowns() {
        var url = '/HRMATDAttendanceType/GetDropdownList';
        if (typeof window.resolveUrl === 'function') {
            url = window.resolveUrl(url);
        }

        $.get(url, function (items) {
            if (!Array.isArray(items)) return;

            var $dd1 = $('#AttendanceTypeCode');
            var $dd2 = $('#AttendanceTypeCodeTwo');
            var prev1 = $dd1.val();
            var prev2 = $dd2.val();

            var val1 = (targetSelectId === 'AttendanceTypeCode' && lastSavedCode) ? lastSavedCode : prev1;
            var val2 = (targetSelectId === 'AttendanceTypeCodeTwo' && lastSavedCode && !$dd2.prop('disabled')) ? lastSavedCode : prev2;

            rebuildDropdownOptions($dd1, items, val1);
            rebuildDropdownOptions($dd2, items, val2);
        });
    }

    window.addEventListener('message', function (event) {
        if (event && event.data && event.data.type === 'attendanceTypeSaved' && event.data.lastCode) {
            lastSavedCode = event.data.lastCode;
        }
    });

    $(document).on('click', '.js-open-attendance-type-modal', function (e) {
        e.preventDefault();
        var target = $(this).data('target') || 'AttendanceTypeCode';
        openModal(target);
    });

    $(document).on('hidden.bs.modal', '#attendanceTypeQuickModal', function () {
        var frame = document.getElementById('attendanceTypeQuickModalFrame');
        if (frame) {
            frame.src = 'about:blank';
        }
        refreshAttendanceTypeDropdowns();
    });

    $(function () {
        syncAddButtonState('AttendanceTypeCodeTwo');
        var dd2El = document.getElementById('AttendanceTypeCodeTwo');
        if (dd2El && window.MutationObserver) {
            new MutationObserver(function () {
                syncAddButtonState('AttendanceTypeCodeTwo');
            }).observe(dd2El, { attributes: true, attributeFilter: ['disabled'] });
        }
    });
})(jQuery);

