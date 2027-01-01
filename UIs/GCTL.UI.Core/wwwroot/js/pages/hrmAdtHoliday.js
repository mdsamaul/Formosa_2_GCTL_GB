(function ($) {
    $.hrmAdtHoliday = function (options) {
        var settings = $.extend({
            baseUrl: "/",
            formSelector: "#HrmHolidayInformation-form",
            formContainer: ".js-HrmHolidayInformation-form-container",
            gridSelector: "#HrmHolidayInformation-grid",
            gridContainer: ".js-HrmHolidayInformation-grid-container",
            editSelector: ".js-HrmHolidayInformation-edit",
            saveSelector: ".js-HrmHolidayInformation-save",
            selectAllSelector: "#HrmHolidayInformation-check-all",
            deleteSelector: ".js-HrmHolidayInformation-delete-confirm",
            deleteModal: "#HrmHolidayInformation-delete-modal",
            finalDeleteSelector: ".js-HrmHolidayInformation-delete",
            clearSelector: ".js-HrmHolidayInformation-clear",
            load: function () { }
        }, options);

        var baseControllerNameUrl = "/HrmAtdHolidayInformation";
        var testSave = baseControllerNameUrl + "/Setup";
        var nextCodeURL = baseControllerNameUrl + "/GenerateNextCode";
        var loadTableURL = baseControllerNameUrl + "/GetTableData";
        var deleteURL = baseControllerNameUrl + "/Delete";
        var getById = baseControllerNameUrl + "/Index";

        $(() => {
            initialize();

            $("body").on('click', settings.saveSelector, function () {
                if (!validation()) return;
                $(settings.formSelector).submit();
            });

            $("body").on('submit', settings.formSelector, function (e) {
                e.preventDefault();
                var form = $(this)[0];
                var formData = new FormData(form);
                var actionUrl = $(this).attr('action');

                $.ajax({
                    type: 'POST',
                    url: actionUrl,
                    data: formData,
                    contentType: false,
                    processData: false,
                    success: function (result) {
                        if (result.noSavePermission || result.noUpdatePermission || result.isDuplicate) {
                            toastr.error(result.message);
                        } else if (result.isSuccess) {
                            initialize();
                            toastr.success(result.message);
                        } else {
                            $(settings.formSelector).html(result);
                            initHolidayDatePickers();
                            if (typeof window.reinitCustomDropdownById === 'function') {
                                window.reinitCustomDropdownById('HolidayTypeCodeDropDown');
                            }
                        }
                    },
                    error: function () {
                        toastr.error('Failed Insert.');
                    }
                });
            });

            $("body").on('click', settings.editSelector, function (e) {
                e.preventDefault();
                var id = $(this).data('id');
                $.get(getById, { id: id }, function (result) {
                    var $parsed = $('<div>').html(result);
                    var formHtml = $parsed.find(settings.formSelector).html();
                    if (formHtml) {
                        $(settings.formSelector).html(formHtml);
                    }
                    initHolidayDatePickers();
                    var rawFrom = $(settings.formSelector).find('#FromDate').val();
                    var rawTo = $(settings.formSelector).find('#ToDate').val();
                    if (rawFrom && window.setDate) window.setDate('#FromDate', rawFrom);
                    if (rawTo && window.setDate) window.setDate('#ToDate', rawTo);
                    if (typeof window.reinitCustomDropdownById === 'function') {
                        window.reinitCustomDropdownById('HolidayTypeCodeDropDown');
                    }
                    calculateNoOfDays();
                    $(settings.saveSelector).html('<i class="fas fa-edit"></i> Update');
                    $(settings.formSelector).attr('action', testSave);
                    $(settings.deleteSelector).data('id', id);
                    $("html, body").animate({ scrollTop: 0 }, 300);
                }).fail(function () {
                    toastr.error('Failed Update.');
                });
            });

            $("body").on('change', '#FromDate, #ToDate', function () {
                calculateNoOfDays();
            });

            $("body").on('click', settings.selectAllSelector, function () {
                $('.checkBox').prop('checked', $(this).prop('checked'));
            });

            $("body").on('click', settings.deleteSelector, function (e) {
                e.preventDefault();
                var selectedIds = [];
                if ($(this).data('id')) {
                    selectedIds.push(String($(this).data('id')));
                } else {
                    $('.checkBox:checked').each(function () {
                        selectedIds.push(String($(this).val()));
                    });
                }

                if (selectedIds.length === 0) {
                    toastr.error('Please select at least one item to delete.');
                    return;
                }

                $(settings.deleteModal + ' ' + settings.finalDeleteSelector).data('ids', selectedIds);
                $(settings.deleteModal).modal('show');
            });

            $("body").on('click', settings.finalDeleteSelector, function (e) {
                e.preventDefault();
                var selectedIds = $(this).data('ids');

                $.ajax({
                    type: 'POST',
                    url: deleteURL,
                    contentType: 'application/json',
                    data: JSON.stringify(selectedIds),
                    success: function (result) {
                        if (result.isSuccess) {
                            $(settings.deleteSelector).data('id', '');
                            initialize();
                            toastr.success(result.message);
                        } else {
                            toastr.error(result.message);
                        }
                        $(settings.deleteModal).modal('hide');
                    },
                    error: function () {
                        toastr.error('Failed Delete.');
                        $(settings.deleteModal).modal('hide');
                    }
                });
            });

            $(document).on('click', settings.clearSelector, function () {
                ResetForm();
            });
        });

        function initialize() {
            initHolidayDatePickers();
            loadTableData();
            ResetForm();
        }

        function initHolidayDatePickers() {
            if (window.custom_Datepicker && typeof window.custom_Datepicker.init === 'function') {
                ['FromDate', 'ToDate'].forEach(function (id) {
                    var el = document.getElementById(id);
                    if (el) window.custom_Datepicker.init(el);
                });
            }
        }

        function parseDateValue(val) {
            if (!val) return null;
            if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                var p = val.split('-');
                return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
            }
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(val)) {
                var p2 = val.split('/');
                return new Date(Number(p2[2]), Number(p2[1]) - 1, Number(p2[0]));
            }
            var d = new Date(val);
            return isNaN(d.getTime()) ? null : d;
        }

        function calculateNoOfDays() {
            var from = parseDateValue($('#FromDate').val());
            var to = parseDateValue($('#ToDate').val());
            if (from && to) {
                var diff = Math.floor((to - from) / 86400000) + 1;
                $('#NoOfDays').val(diff > 0 ? diff : 1);
            } else {
                $('#NoOfDays').val(1);
            }
        }

        function loadTableData() {
            $.ajax({
                type: 'GET',
                url: loadTableURL,
                success: function (data) {
                    $(settings.gridContainer).html(data);
                    dataTable();
                },
                error: function () {
                    toastr.error('Failed Load Data.');
                }
            });
        }

        function dataTable() {
            $(settings.gridSelector).DataTable({
                responsive: true,
                pageLength: 10,
                destroy: true,
                lengthMenu: [5, 10, 25, 50, 100]
            });
        }

        function GenerateNextCode() {
            $("#HolidayCode").val('');
            $.ajax({
                type: 'GET',
                url: nextCodeURL,
                success: function (result) {
                    $('#HolidayCode').val(result);
                },
                error: function () {
                    toastr.error('Failed Next Code.');
                }
            });
        }

        function ResetForm() {
            $(settings.formSelector)[0].reset();
            $('#Id').val('');
            $('#HolydayInfoAutoId').val('0');
            $('#HolidayCode').val('');
            $('#HolidayName').val('');
            if (typeof window.clearCustomDropdownById === 'function') {
                window.clearCustomDropdownById('HolidayTypeCodeDropDown');
            } else {
                $('#HolidayTypeCodeDropDown').val('').trigger('change');
            }
            $('#LdateModifyHide').hide();
            $(settings.saveSelector).html('<i class="fas fa-save"></i> Save');
            $('.text-danger').text('');
            $(settings.formSelector).attr('action', testSave);
            $(settings.deleteSelector).data('id', '');
            if (window.setDate) {
                window.setDate('#FromDate', new Date());
                window.setDate('#ToDate', new Date());
            }
            $('#NoOfDays').val(1);
            GenerateNextCode();
        }

        function validation() {
            var holidayName = $('#HolidayName').val();
            var holidayType = $('#HolidayTypeCodeDropDown').val();
            var fromDate = $('#FromDate').val();
            var toDate = $('#ToDate').val();

            if (!holidayName || !holidayName.trim()) {
                toastr.info('Enter Holiday Name.');
                $('#HolidayName').trigger('focus');
                return false;
            }
            if (!holidayType) {
                toastr.info('Select Holiday Type.');
                return false;
            }
            if (!fromDate) {
                toastr.info('Select From Date.');
                $('#FromDate').trigger('focus');
                return false;
            }
            if (!toDate) {
                toastr.info('Select To Date.');
                $('#ToDate').trigger('focus');
                return false;
            }
            return true;
        }
    };
}(jQuery));

