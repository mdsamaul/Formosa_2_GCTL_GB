using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace GCTL.Data.Models;

public partial class HrmAtdShiftDetails
{
    public decimal AutoId { get; set; }
    public string ShiftDetailCode { get; set; }
    public string ShiftCode { get; set; }
    public DateTime ShiftStartTime { get; set; }
    public DateTime ShiftEndTime { get; set; }
    public DateTime LateTime { get; set; }
    public DateTime AbsentTime { get; set; }
    public DateTime LunchOutTime { get; set; }
    public DateTime LunchInTime { get; set; }
    public decimal LunchBreakHour { get; set; }
    public string EarlyLeaveTime { get; set; }
    public bool? IsCrossMidnight { get; set; }
    public string CompanyCode { get; set; }
    public string BranchCode { get; set; }
    public string DepartmentCode { get; set; }
    public string EmployeeId { get; set; }
    public string OvertimeRuleId { get; set; }
    public int? OtGraceTime { get; set; }
    public decimal? MaxOtPerDay { get; set; }
    public int? MinOtMinutes { get; set; }
    public string WeeklyOffOtRule { get; set; }
    public string HolidayOtRule { get; set; }
    public DateTime Wef { get; set; }
    public string Remarks { get; set; }
    public string Luser { get; set; }
    public DateTime? EntryDate { get; set; }
    public string Lip { get; set; }
    public string Lmac { get; set; }
    public DateTime? ModifyDate { get; set; }

    [NotMapped]
    public string ShiftDetailsCode
    {
        get => ShiftDetailCode;
        set => ShiftDetailCode = value;
    }

    [NotMapped]
    public string EmployeeIds
    {
        get => EmployeeId;
        set => EmployeeId = value;
    }

    [NotMapped]
    public string CompanyIds
    {
        get => CompanyCode;
        set => CompanyCode = value;
    }

    [NotMapped]
    public string BranchIds
    {
        get => BranchCode;
        set => BranchCode = value;
    }

    [NotMapped]
    public string DepartmentIds
    {
        get => DepartmentCode;
        set => DepartmentCode = value;
    }

    [NotMapped]
    public DateTime? Ldate
    {
        get => EntryDate;
        set => EntryDate = value;
    }

    [NotMapped]
    public bool? IsActive { get; set; } = true;
}

