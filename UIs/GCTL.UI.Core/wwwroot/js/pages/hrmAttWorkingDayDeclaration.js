(function ($) {
    $.hrmAttWorkingDayDeclaration = function (options) {
        var settings = $.extend({
            baseUrl: "/",
            formSelector: "#HRMAttWorkingDayDeclaration-form",
            formContainer: ".js-HRMAttWorkingDayDeclaration-form-container",
            gridSelector: "#HRMAttWorkingDayDeclaration-grid",
            gridContainer: ".js-HRMAttWorkingDayDeclaration-grid-container",
            editSelector: ".js-HRMAttWorkingDayDeclaration-edit",
            saveSelector: ".js-HRMAttWorkingDayDeclaration-save",
            selectAllSelector: "#HRMAttWorkingDayDeclaration-check-all",
            deleteSelector: ".js-HRMAttWorkingDayDeclaration-delete-confirm",
            deleteModal: "#HRMAttWorkingDayDeclaration-delete-modal",
            finalDeleteSelector: ".js-HRMAttWorkingDayDeclaration-delete",
            clearSelector: ".js-HRMAttWorkingDayDeclaration-clear",
            load: function () { }
        }, options);

        var baseControllerNameUrl = "/HRMAttWorkingDayDeclaration";
        var testSave = baseControllerNameUrl + "/Setup";
        var nextCodeURL = baseControllerNameUrl + "/GenerateNextCode";
        var loadTableURL = baseControllerNameUrl + "/GetTableData";
        var deleteURL = baseControllerNameUrl + "/Delete";
        var getById = baseControllerNameUrl + "/Index";
        var duplicateCheckURL = baseControllerNameUrl + "/CheckAvailability";
        var suppressDuplicateToast = false;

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
                            toastr.error(result.message, 'Error');
                        } else if (result.isSuccess) {
                            initialize();
                            toastr.success(result.message, 'Success');
                        } else {
                            $(settings.formSelector).html(result);
                            initWorkingDayDatePicker();
                        }
                    },
                    error: function () {
                        toastr.error('Failed Insert.', 'Error');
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
                    suppressDuplicateToast = true;
                    initWorkingDayDatePicker();
                    var rawDate = $(settings.formSelector).find('#WorkingDayDate').val();
                    if (rawDate && window.setDate) {
                        window.setDate('#WorkingDayDate', rawDate);
                    }
                    setTimeout(function () { suppressDuplicateToast = false; }, 100);
                    $(settings.saveSelector).html('<i class="fas fa-edit"></i> Update');
                    $(settings.formSelector).attr('action', testSave);
                    $(settings.deleteSelector).data('id', id);
                    $("html, body").animate({ scrollTop: 0 }, 300);
                }).fail(function () {
                    toastr.error('Failed Update.', 'Error');
                });
            });

            $("body").on("change", "#WorkingDayDate", function () {
                if (suppressDuplicateToast) return;
                let typeCode = $(".js-WorkingDayCode-code").val();
                let workingDayDate = $(this).val();
                if (!workingDayDate) return;

                $.ajax({
                    url: duplicateCheckURL,
                    method: "POST",
                    data: { typeCode: typeCode, workingDayDate: workingDayDate },
                    success: function (response) {
                        if (response.isSuccess) {
                            toastr.error(response.message, 'Error');
                        }
                    }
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
                            toastr.success(result.message, 'Success');
                        } else {
                            toastr.error(result.message, 'Error');
                        }
                        $(settings.deleteModal).modal('hide');
                    },
                    error: function () {
                        toastr.error('Failed Delete.', 'Error');
                        $(settings.deleteModal).modal('hide');
                    }
                });
            });

            $(document).on('click', settings.clearSelector, function () {
                ResetForm();
            });
        });

        function initialize() {
            initWorkingDayDatePicker();
            loadTableData();
            ResetForm();
        }

        function initWorkingDayDatePicker() {
            if (window.custom_Datepicker && typeof window.custom_Datepicker.init === 'function') {
                var dateInput = document.getElementById('WorkingDayDate');
                if (dateInput) {
                    window.custom_Datepicker.init(dateInput);
                }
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
                    toastr.error('Failed Load Data.', 'Error');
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
            $("#WorkingDayCode").val('');
            $.ajax({
                type: 'GET',
                url: nextCodeURL,
                success: function (result) {
                    $('#WorkingDayCode').val(result);
                },
                error: function () {
                    toastr.error('Failed Next Code.', 'Error');
                }
            });
        }

        function ResetForm() {
            $(settings.formSelector)[0].reset();
            $('#Id').val('');
            $('#AutoId').val('0');
            $('#WorkingDayCode').val('');
            $('#Remarks').val('');
            $('#LdateModifyHide').hide();
            $(settings.saveSelector).html('<i class="fas fa-save"></i> Save');
            $('.text-danger').text('');
            $(settings.formSelector).attr('action', testSave);
            $(settings.deleteSelector).data('id', '');
            suppressDuplicateToast = true;
            if (window.setDate) {
                window.setDate('#WorkingDayDate', new Date());
            }
            setTimeout(function () { suppressDuplicateToast = false; }, 100);
            GenerateNextCode();
        }

        function validation() {
            var wefdate = $('#WorkingDayDate').val();
            if (!wefdate) {
                toastr.info('Select Working Day Date.');
                $('#WorkingDayDate').trigger('focus');
                return false;
            }
            return true;
        }
    };
}(jQuery));

