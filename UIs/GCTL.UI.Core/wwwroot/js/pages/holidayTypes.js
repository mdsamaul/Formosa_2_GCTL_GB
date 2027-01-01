(function ($) {
    $.holidayTypes = function (options) {
        var settings = $.extend({
            baseUrl: "/",
            formSelector: "#HolidayTypes-form",
            formContainer: ".js-HolidayTypes-form-container",
            gridSelector: "#HolidayTypes-grid",
            gridContainer: ".js-HolidayTypes-grid-container",
            editSelector: ".js-HolidayTypes-edit",
            saveSelector: ".js-HolidayTypes-save",
            selectAllSelector: "#HolidayTypes-check-all",
            deleteSelector: ".js-HolidayTypes-delete-confirm",
            deleteModal: "#HolidayTypes-delete-modal",
            finalDeleteSelector: ".js-HolidayTypes-delete",
            clearSelector: ".js-HolidayTypes-clear",
            availabilitySelector: ".js-HolidayTypes-check-duplicateName",
            lastCodeSelector: '#lastCode',
            load: function () { }
        }, options);

        var baseControllerNameUrl = "/HolidayTypes";
        var testSave = baseControllerNameUrl + "/Setup";
        var nextCodeURL = baseControllerNameUrl + "/GenerateNextCodeHolidayTypes";
        var loadTableURL = baseControllerNameUrl + "/GetTableData";
        var deleteURL = baseControllerNameUrl + "/Delete";
        var getById = baseControllerNameUrl + "/Index";
        var duplicateCheckURL = baseControllerNameUrl + "/CheckAvailability";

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
                        if (result.isDuplicate || result.noSavePermission || result.noUpdatePermission) {
                            toastr.error(result.message);
                        } else if (result.isSuccess) {
                            initialize();
                            $(settings.lastCodeSelector).val(result.lastCode);

                            if (result.lastCode && window.parent && window.parent !== window) {
                                window.parent.postMessage({
                                    type: 'holidayTypeSaved',
                                    lastCode: result.lastCode
                                }, '*');
                            }

                            toastr.success(result.message);
                        } else {
                            $(settings.formSelector).html(result);
                            initialize();
                        }
                    },
                    error: function () {
                        toastr.error('Failed Insert.');
                    }
                });
            });

            $("body").on("keyup", settings.availabilitySelector, function () {
                let code = $(".js-HolidayTypeCode-code").val();
                let name = $(this).val();

                $.ajax({
                    url: duplicateCheckURL,
                    method: "POST",
                    data: { code: code, name: name },
                    success: function (response) {
                        if (response.isSuccess) {
                            toastr.error(response.message);
                        }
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
                    $(settings.saveSelector).html('<i class="fas fa-edit"></i> Update');
                    $(settings.formSelector).attr('action', testSave);
                    $(settings.deleteSelector).data('id', id);
                    $("html, body").animate({ scrollTop: 0 }, 300);
                }).fail(function () {
                    toastr.error('Failed Update.');
                });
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
            loadTableData();
            ResetForm();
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
            $("#HolidayTypeCode").val('');
            $.ajax({
                type: 'GET',
                url: nextCodeURL,
                success: function (result) {
                    $('#HolidayTypeCode').val(result);
                },
                error: function () {
                    toastr.error('Failed Next Code.');
                }
            });
        }

        function ResetForm() {
            $(settings.formSelector)[0].reset();
            $('#Id').val('');
            $('#HRMDefHolidayTypeAutoID').val('0');
            $('#HolidayTypeCode').val('');
            $('#HolidayType').val('');
            $('#ShortName').val('');
            $('#LdateModifyHide').hide();
            $(settings.saveSelector).html('<i class="fas fa-save"></i> Save');
            $('.text-danger').text('');
            $(settings.formSelector).attr('action', testSave);
            $(settings.deleteSelector).data('id', '');
            GenerateNextCode();
        }

        function validation() {
            var holidayType = $('#HolidayType').val();
            if (!holidayType || !holidayType.trim()) {
                toastr.info('Enter Holiday Type.');
                $('#HolidayType').trigger('focus');
                return false;
            }
            return true;
        }
    };
}(jQuery));

