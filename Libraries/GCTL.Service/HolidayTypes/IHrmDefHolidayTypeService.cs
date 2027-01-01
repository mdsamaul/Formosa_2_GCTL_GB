using GCTL.Core.ViewModels.Common;
using GCTL.Core.ViewModels.HolidayTypes;
using GCTL.Data.Models;

namespace GCTL.Service.HolidayTypes
{
    public interface IHrmDefHolidayTypeService
    {
        HrmDefHolidayType GetLeaveType(string code);
        bool DeleteLeaveType(string id);
        Task<List<HRMDefHolidayTypeSetupViewModel>> GetAllAsync();
        Task<HRMDefHolidayTypeSetupViewModel> GetByIdAsync(string code);
        Task<bool> SaveAsync(HRMDefHolidayTypeSetupViewModel entityVM);
        Task<bool> UpdateAsync(HRMDefHolidayTypeSetupViewModel entityVM);
        Task<bool> DeleteAsync(string id);
        Task<string> GenerateNextCode();
        Task<bool> IsExistByCodeAsync(string code);
        Task<bool> IsExistAsync(string name);
        Task<bool> IsExistAsync(string name, string typeCode);
        Task<IEnumerable<CommonSelectModel>> SelectionHrmDefHolidayTypeAsync();
        Task<bool> PagePermissionAsync(string accessCode);
        Task<bool> SavePermissionAsync(string accessCode);
        Task<bool> UpdatePermissionAsync(string accessCode);
        Task<bool> DeletePermissionAsync(string accessCode);
    }
}

