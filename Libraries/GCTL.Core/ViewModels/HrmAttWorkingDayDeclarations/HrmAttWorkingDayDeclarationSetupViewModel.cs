using System;
using System.ComponentModel.DataAnnotations;

namespace GCTL.Core.ViewModels.HrmAttWorkingDayDeclarations
{
    public class HrmAttWorkingDayDeclarationSetupViewModel : BaseViewModel
    {
        public decimal AutoId { get; set; }
        public string? WorkingDayCode { get; set; }
        [Required(ErrorMessage = "{0} is required")]
        [DisplayFormat(DataFormatString = "{0:dd/MM/yyyy}", ApplyFormatInEditMode = true)]
        public DateTime WorkingDayDate { get; set; } = DateTime.Today;
        public string? Remarks { get; set; }
        public string? CompanyCode { get; set; }
    }
}

