
    (function ($) {
        $.companyWeekEnds = function (options) {
            // Default options
            var settings = $.extend({
                baseUrl: "/",
                formSelector: "#companyWeekEnds-form",
                formContainer: ".js-companyWeekEnds-form-container",
                gridSelector: "#companyWeekEndsTable",
                gridContainer: ".js-companyWeekEnds-grid-container",
                editSelector: ".js-companyWeekEnds-edit",
                saveSelector: ".js-companyWeekEnds-save",
                selectAllSelector: "#companyWeekEnds-check-all",
                deleteSelector: ".js-companyWeekEnds-delete-confirm",
                deleteModal: "#companyWeekEnds-delete-modal",
                finalDeleteSelector: ".js-companyWeekEnds-delete",
                clearSelector: ".js-companyWeekEnds-clear",
                topSelector: ".js-go",
                decimalSelector: ".js-companyWeekEnds-decimalplaces",
                maxDecimalPlace: 5,
                showNagativeFormat: false,
                availabilitySelector: ".js-companyWeekEnds-check-duplicateName",
                haseFile: false,
                quickAddSelector: ".js-quick-add",
                quickAddModal: "#quickAddModal",
                lastCodeSelector: '#lastCode',
                load: function () { }
            }, options);

            var baseControllerNameUrl = "/HRMCompanyWeekEnds";
            var testSave = baseControllerNameUrl + "/Setup";
            var nextCodeULR = baseControllerNameUrl + "/GenerateNextCode";
            var loadTableURL = baseControllerNameUrl + "/GetTableData";
            var deleteURL = baseControllerNameUrl + "/Delete";
            var getById = baseControllerNameUrl + "/Index";
            var duplicateCheckURL = baseControllerNameUrl + "/CheckAvailability";

            $(document).ready(function () {
                $('[data-toggle="tooltip"]').tooltip();
            });

            var selectedItems = [];

            $(() => {
            if ($.gctlGrid) {
                $.gctlGrid.initFromModel({ gridId: 'companyWeekEndsTable' });
            }

                initialize();

                // Save button click event
                $("body").on('click', settings.saveSelector, function ()
                {
                    if (!validation()) return;
                    $(settings.formSelector).submit();
                });

                // Form submission event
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
                                toastr.warning(result.message);
                            } else if (result.isSuccess) {
                                $(settings.gridContainer).html(result.html);
                                initialize();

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

                //Orginall Code 

                // Edit leave type
                $("body").on('click', settings.editSelector, function () {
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

                        if (typeof window.reinitCustomDropdownById === 'function') {
                            window.reinitCustomDropdownById('CompanyCode');
                            window.reinitCustomDropdownById('BranchCode');
                            window.reinitCustomDropdownById('Weekend');
                        }

                        // Extract EffectiveDate value from incoming form and reinitialize custom datepicker
                        var rawDate = $(settings.formSelector).find('#EffectiveDate').val();
                        if (window.custom_Datepicker && typeof window.custom_Datepicker.init === 'function') {
                            var dateInput = $(settings.formSelector).find('#EffectiveDate')[0];
                            if (dateInput) {
                                window.custom_Datepicker.init(dateInput);
                            }
                        }
                        if (rawDate && window.setDate) {
                            window.setDate("#EffectiveDate", rawDate);
                        }

                        $("html, body").animate({ scrollTop: 0 }, 500);
                    }).fail(function () {
                        toastr.error('Error loading data for update.');
                    });
                });

                // Select all checkboxes
                $("body").on('click', settings.selectAllSelector, function () {
                    $(`${settings.gridSelector} input:checkbox.checkbox, ${settings.gridSelector} input:checkbox.form-check-input, .checkBox`).prop('checked', $(this).prop('checked'));
                });

                function getDeleteModal() {
                    var $m = $(settings.deleteModal);
                    if ($m.length) return $m;
                    $m = $("#deleteModal");
                    if ($m.length) return $m;
                    return $("#gcDeleteModal");
                }

                $("body").on('click', settings.deleteSelector, function (e) {
                    e.preventDefault();

                    var selectedIds = [];

                    // Check if was clicked from the edit button
                    if ($(this).data('id')) {
                        var editCode = $(this).data('id');
                        selectedIds.push(String(editCode));
                    } else {
                        // Otherwise, collect all selected checkboxes' IDs for bulk deletion
                        $(settings.gridSelector).find('tbody input[type="checkbox"]:checked').each(function () {
                            var val = $(this).val() || $(this).data('id');
                            if (val && !selectedIds.includes(String(val))) {
                                selectedIds.push(String(val));
                            }
                        });
                    }

                    if (selectedIds.length === 0) {
                        toastr.info('Please select at least one item to delete.');
                        return;
                    }

                    var $modal = getDeleteModal();
                    $modal.find('.title').html("Are you sure you want to delete these item(s)?");
                    $modal.find(settings.finalDeleteSelector + ', .js-delete, .js-gc-delete-confirm').data('ids', selectedIds);
                    $modal.modal('show');
                });

                // Final delete action
                $("body").on('click', `${settings.finalDeleteSelector}, .js-companyWeekEnds-delete, .js-delete, .js-gc-delete-confirm`, function (e) {
                    e.preventDefault();
                    var $modal = getDeleteModal();
                    var selectedIds = $(this).data('ids') || selectedItems;

                    if (!selectedIds || selectedIds.length === 0) return;

                    $.ajax({
                        type: 'POST',
                        url: deleteURL,
                        contentType: 'application/json',
                        data: JSON.stringify(selectedIds),
                        success: function (result) {
                            $modal.modal('hide');
                            if (result.isSuccess || result.success) {
                                $(settings.deleteSelector).data('id', '');
                                $(settings.selectAllSelector).prop('checked', false);
                                ResetForm();
                                loadTable();
                                toastr.success(result.message);
                            } else {
                                toastr.error(result.message);
                            }
                        },
                        error: function (xhr) {
                            $modal.modal('hide');
                            toastr.error(xhr.responseJSON?.message || 'Failed Delete.');
                        }
                    });
                });

            });

            // Initialization function
            function initialize()
            {        
                GenerateNextCode();
                loadTable();
                ResetForm();
                setDate("#EffectiveDate", new Date());
            }
           
            function loadTable() {
                if ($.gctlGrid && typeof $.gctlGrid.reload === 'function') {
                    $.gctlGrid.reload('companyWeekEndsTable', false);
                } else if ($.fn.DataTable && $.fn.DataTable.isDataTable(settings.gridSelector)) {
                    $(settings.gridSelector).DataTable().ajax.reload(null, false);
                }  
            }

            // Data table initialization function
            function dataTable()
            {
                $(settings.gridSelector).DataTable({
                    responsive: true,
                    pageLength: 10,
                    destroy: true,
                    lengthMenu: [5, 10, 25, 50, 100],
                });
            }

            function GenerateNextCode()
            {
                $("#CompanyWeekEndCode").val('');
                $.ajax({
                    type: 'GET',
                    url: nextCodeULR,
                    success: function (result)
                    {
                        $('#CompanyWeekEndCode').val(result);
                    },
                    error: function ()
                    {
                        toastr.error('Failed Next Code.');
                    }
                });
            }

            function ResetForm()
            {
                $(settings.formSelector)[0].reset();
                $('#Id').val('');
                $('#AutoId').val('');
                $('#CompanyWeekEndCode').val('');
                var $companyOpts = $('#CompanyCode option[value!=""]');
                if ($companyOpts.length === 1) {
                    var defaultCompanyCode = $companyOpts.first().val();
                    var defaultCompanyName = $companyOpts.first().text();
                    $('#CompanyCode').val(defaultCompanyCode);
                    if (typeof window.setCustomDropdownValue === 'function') {
                        window.setCustomDropdownValue('CompanyCode', defaultCompanyCode, defaultCompanyName);
                    }
                } else if (typeof window.clearCustomDropdownById === 'function') {
                    window.clearCustomDropdownById('CompanyCode');
                }
                if (typeof window.clearCustomDropdownById === 'function') {
                    window.clearCustomDropdownById('BranchCode');
                    window.clearCustomDropdownById('Weekend');
                } else {
                    $('#Weekend').val([]).trigger('change');
                }
                $('#EffectiveDate').val('');
                $('#LdateModifyHide').hide();
                $(settings.saveSelector).html('<i class="fas fa-save"></i> Save');
                $('.text-danger').text('');
                $(settings.formSelector).attr('action', testSave);
                GenerateNextCode();

            }

            // Clear form on click
            $(document).on('click', settings.clearSelector, function ()
            {
                ResetForm();
            });

            // Filter Branch when Company changes
            $(document).on('change', '#CompanyCode', function () {
                var companyCode = $(this).val() || '';
                var url = baseControllerNameUrl + '/GetBranchesByCompany?companyCode=' + encodeURIComponent(companyCode);
                if (typeof window.resolveUrl === 'function') {
                    url = window.resolveUrl(url);
                }
                $.get(url, function (branches) {
                    var $branch = $('#BranchCode');
                    if (!$branch.length) return;
                    $branch.empty().append('<option value=""></option>');
                    if (Array.isArray(branches)) {
                        $.each(branches, function (_, item) {
                            $branch.append($('<option>', { value: item.code, text: item.name }));
                        });
                    }
                    if (typeof window.reinitCustomDropdownById === 'function') {
                        window.reinitCustomDropdownById('BranchCode');
                    }
                });
            });

            // Validation function
            function validation()
            {
                var weekendVal = $('#Weekend').val();
                var weekendSelected = Array.isArray(weekendVal) ? weekendVal.length > 0 : !!weekendVal;
                var wefdate = $('#EffectiveDate').val();

                if (!weekendSelected)
                {
                    toastr.info('Select Weekend.');
                    return false;
                }
                if (!wefdate) {
                    toastr.info('Select Effective Date.');
                    return false;
                }

                return true; 
            }

        }

    }(jQuery));



