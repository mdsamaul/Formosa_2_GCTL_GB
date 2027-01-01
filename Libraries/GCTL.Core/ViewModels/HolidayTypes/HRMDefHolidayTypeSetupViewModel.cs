using System.ComponentModel.DataAnnotations;

namespace GCTL.Core.ViewModels.HolidayTypes
{
    public class HRMDefHolidayTypeSetupViewModel : BaseViewModel
    {
        public decimal AutoId { get; set; }
        public string? HolidayTypeCode { get; set; }
        public string? ShortName { get; set; }
        [Required(ErrorMessage = "Holiday Type is required")]
        public string HolidayType { get; set; } = string.Empty;
        public string? CompanyCode { get; set; }
    }
}

