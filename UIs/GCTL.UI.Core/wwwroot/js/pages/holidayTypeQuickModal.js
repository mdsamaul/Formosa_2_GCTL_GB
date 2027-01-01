(function ($) {
    'use strict';

    var lastSavedCode = null;

    function getModalEl() {
        return document.getElementById('holidayTypeQuickModal');
    }

    function openModal() {
        lastSavedCode = null;
        var modalEl = getModalEl();
        var frame = document.getElementById('holidayTypeQuickModalFrame');
        if (!modalEl || !frame) return;

        var url = '/HolidayTypes/Index?isModal=true';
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

    function refreshHolidayTypeDropdown() {
        var url = '/HolidayTypes/GetDropdownList';
        if (typeof window.resolveUrl === 'function') {
            url = window.resolveUrl(url);
        }

        $.get(url, function (items) {
            if (!Array.isArray(items)) return;

            var $dd = $('#HolidayTypeCodeDropDown');
            if (!$dd.length) return;

            var prevVal = $dd.val();
            var targetVal = lastSavedCode || prevVal;

            $dd.empty().append('<option value=""></option>');
            $.each(items, function (_, item) {
                $dd.append($('<option>', { value: item.code, text: item.name }));
            });

            if (typeof window.reinitCustomDropdownById === 'function') {
                window.reinitCustomDropdownById('HolidayTypeCodeDropDown');
            }

            if (targetVal) {
                var matched = items.find(function (x) { return x.code === targetVal; });
                if (matched) {
                    if (typeof window.setCustomDropdownValue === 'function') {
                        window.setCustomDropdownValue('HolidayTypeCodeDropDown', matched.code, matched.name);
                    } else {
                        $dd.val(matched.code).trigger('change');
                    }
                }
            }
        });
    }

    window.addEventListener('message', function (event) {
        if (event && event.data && event.data.type === 'holidayTypeSaved' && event.data.lastCode) {
            lastSavedCode = event.data.lastCode;
        }
    });

    $(document).on('click', '.js-open-holiday-type-modal', function (e) {
        e.preventDefault();
        openModal();
    });

    $(document).on('hidden.bs.modal', '#holidayTypeQuickModal', function () {
        var frame = document.getElementById('holidayTypeQuickModalFrame');
        if (frame) {
            frame.src = 'about:blank';
        }
        refreshHolidayTypeDropdown();
    });
})(jQuery);

