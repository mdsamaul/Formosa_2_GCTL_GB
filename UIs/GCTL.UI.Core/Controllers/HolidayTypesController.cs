using GCTL.Core.Helpers;
using GCTL.Core.ViewModels.HolidayTypes;
using GCTL.Service.Common;
using GCTL.Service.HolidayTypes;
using GCTL.UI.Core.ViewModels.HolidayTypes;
using Microsoft.AspNetCore.Mvc;

namespace GCTL.UI.Core.Controllers
{
    public class HolidayTypesController : BaseController
    {
        private readonly IHrmDefHolidayTypeService service;
        private readonly ICommonService commonService;

        public HolidayTypesController(IHrmDefHolidayTypeService service, ICommonService commonService)
        {
            this.service = service;
            this.commonService = commonService;
        }

        #region GetALLById
        public async Task<IActionResult> Index(string? id)
        {
            var hasPermission = await service.PagePermissionAsync(LoginInfo.AccessCode);
            if (!hasPermission)
            {
                return RedirectToAction("AccessDenied", "Account", new { returnUrl = Url.Action(nameof(Index)) });
            }

            HRMDefHolidayTypePageViewModel model = new HRMDefHolidayTypePageViewModel();
            var list = await service.GetAllAsync();
            model.HRMHolidayTypesList = list ?? new List<HRMDefHolidayTypeSetupViewModel>();

            if (!string.IsNullOrEmpty(id))
            {
                model.Setup = await service.GetByIdAsync(id) ?? new HRMDefHolidayTypeSetupViewModel();
            }

            if (string.IsNullOrEmpty(model.Setup.HolidayTypeCode))
            {
                model.Setup.HolidayTypeCode = await service.GenerateNextCode();
            }

            model.PageUrl = Url.Action(nameof(Index));
            return View(model);
        }
        #endregion

        #region Post Update
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Setup(HRMDefHolidayTypeSetupViewModel modelVM)
        {
            try
            {
                if (await service.IsExistAsync(modelVM.HolidayType, modelVM.HolidayTypeCode ?? string.Empty))
                {
                    return Json(new { isSuccess = false, message = "Already Exists!", isDuplicate = true });
                }

                if (string.IsNullOrEmpty(modelVM.HolidayTypeCode))
                {
                    modelVM.HolidayTypeCode = await service.GenerateNextCode();
                }

                modelVM.ToAudit(LoginInfo, modelVM.AutoId > 0);
                if (modelVM.AutoId == 0)
                {
                    var hasSavePermission = await service.SavePermissionAsync(LoginInfo.AccessCode);
                    if (hasSavePermission)
                    {
                        await service.SaveAsync(modelVM);
                        return Json(new { isSuccess = true, message = "Saved Successfully.", lastCode = modelVM.HolidayTypeCode });
                    }
                    else
                    {
                        return Json(new { isSuccess = false, message = "You have no access to save.", noSavePermission = true });
                    }
                }
                else
                {
                    var hasUpdatePermission = await service.UpdatePermissionAsync(LoginInfo.AccessCode);
                    if (hasUpdatePermission)
                    {
                        await service.UpdateAsync(modelVM);
                        return Json(new { isSuccess = true, message = "Updated Successfully.", lastCode = modelVM.HolidayTypeCode });
                    }
                    else
                    {
                        return Json(new { isSuccess = false, message = "You have no access to update.", noUpdatePermission = true });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        #endregion

        #region Delete
        [HttpPost]
        public async Task<IActionResult> Delete([FromBody] List<string> ids)
        {
            try
            {
                var hasPermission = await service.DeletePermissionAsync(LoginInfo.AccessCode);
                if (hasPermission)
                {
                    foreach (var id in ids)
                    {
                        await service.DeleteAsync(id);
                    }

                    return Json(new { isSuccess = true, message = "Data Deleted Successfully" });
                }
                else
                {
                    return Json(new { isSuccess = false, message = "You have no access" });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting holiday type: {ex.Message}");
                return StatusCode(500, new { isSuccess = false, message = ex.Message });
            }
        }
        #endregion

        #region CheckAvailability
        [HttpPost]
        public async Task<JsonResult> CheckAvailability(string? code, string? name)
        {
            if (await service.IsExistAsync(name ?? string.Empty, code ?? string.Empty))
            {
                return Json(new { isSuccess = true, message = "Already exists!." });
            }

            return Json(new { isSuccess = false });
        }
        #endregion

        #region NextCode
        [HttpGet]
        public async Task<IActionResult> GenerateNextCodeHolidayTypes()
        {
            var nextCode = await service.GenerateNextCode();
            return Json(nextCode);
        }
        #endregion

        #region TableLoading
        [HttpGet]
        public async Task<IActionResult> GetTableData()
        {
            try
            {
                var list = await service.GetAllAsync();
                return PartialView("_Grid", list);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetDropdownList()
        {
            try
            {
                var list = await service.GetAllAsync();
                var result = (list ?? new List<HRMDefHolidayTypeSetupViewModel>())
                    .Select(x => new
                    {
                        code = x.HolidayTypeCode,
                        name = x.HolidayType
                    })
                    .ToList();
                return Json(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        #endregion
    }
}

