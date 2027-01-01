using System;
using System.ComponentModel.DataAnnotations;

namespace GCTL.Core.ViewModels.HrmAtdHolidays
{
    public class HrmAtdHolidaySetupViewModel : BaseViewModel
    {
        public decimal AutoId { get; set; }
        public string? HolidayCode { get; set; }
        [Required]
        public string HolidayTypeCode { get; set; } = string.Empty;
        [Required]
        [DisplayFormat(DataFormatString = "{0:dd/MM/yyyy}", ApplyFormatInEditMode = true)]
        public DateTime FromDate { get; set; } = DateTime.Today;
        [Required]
        [DisplayFormat(DataFormatString = "{0:dd/MM/yyyy}", ApplyFormatInEditMode = true)]
        public DateTime ToDate { get; set; } = DateTime.Today;
        public byte NoOfDays { get; set; } = 1;
        [Required]
        public string HolidayName { get; set; } = string.Empty;
        public string? HolidayTypeName { get; set; }
    }
}

