using GCTL.Core.Data;
using GCTL.Core.ViewModels.Common;
using GCTL.Core.ViewModels.HrmAtdHolidays;
using GCTL.Data.Models;
using Microsoft.EntityFrameworkCore;
using System.Globalization;

namespace GCTL.Service.HrmAtdHolidays
{
    public class HrmAtdHolidayService : AppService<HrmAtdHoliday>, IHrmAtdHolidayService
    {
        private readonly IRepository<HrmAtdHoliday> hRmHolidayRepository;
        private readonly IRepository<HrmDefHolidayType> hrmDefHolidayTypeRepository;
        private readonly IRepository<CoreAccessCode> accessCodeRepository;

        public HrmAtdHolidayService(
            IRepository<HrmAtdHoliday> hRmHolidayRepository,
            IRepository<HrmDefHolidayType> hrmDefHolidayTypeRepository,
            IRepository<CoreAccessCode> accessCodeRepository) : base(hRmHolidayRepository)
        {
            this.hRmHolidayRepository = hRmHolidayRepository;
            this.hrmDefHolidayTypeRepository = hrmDefHolidayTypeRepository;
            this.accessCodeRepository = accessCodeRepository;
        }

        public async Task<HrmAtdHolidaySetupViewModel> GetByIdAsync(string code)
        {
            var entity = await hRmHolidayRepository.All()
                .FirstOrDefaultAsync(c => c.HolidayCode == code);

            if (entity == null)
            {
                return null!;
            }

            return new HrmAtdHolidaySetupViewModel
            {
                AutoId = entity.AutoId,
                HolidayCode = entity.HolidayCode,
                HolidayName = entity.HolidayName,
                HolidayTypeCode = entity.HolidayTypeCode,
                FromDate = entity.FromDate,
                ToDate = entity.ToDate,
                NoOfDays = entity.NoOfDays,
                Luser = entity.Luser,
                Lip = entity.Lip,
                Lmac = entity.Lmac,
                Ldate = entity.Ldate,
                ModifyDate = entity.ModifyDate
            };
        }

        public async Task<List<HrmAtdHolidaySetupViewModel>> GetAllAsync()
        {
            var result = await (
                from h in hRmHolidayRepository.All()
                join t in hrmDefHolidayTypeRepository.All()
                    on h.HolidayTypeCode equals t.HolidayTypeCode into ht
                from t in ht.DefaultIfEmpty()
                select new HrmAtdHolidaySetupViewModel
                {
                    AutoId = h.AutoId,
                    HolidayCode = h.HolidayCode,
                    HolidayName = h.HolidayName,
                    HolidayTypeCode = h.HolidayTypeCode,
                    HolidayTypeName = t != null ? t.HolidayType : "",
                    FromDate = h.FromDate,
                    ToDate = h.ToDate,
                    NoOfDays = h.NoOfDays,
                    Ldate = h.Ldate,
                    ModifyDate = h.ModifyDate,
                    Luser = h.Luser,
                    Lip = h.Lip,
                    Lmac = h.Lmac
                }
            ).ToListAsync();

            return result;
        }

        public async Task<bool> SaveAsync(HrmAtdHolidaySetupViewModel entityVM)
        {
            await hRmHolidayRepository.BeginTransactionAsync();
            try
            {
                var duplicateHolidays = await hRmHolidayRepository.FindByAsync(h =>
                    h.FromDate >= entityVM.FromDate &&
                    h.FromDate <= entityVM.ToDate);

                if (duplicateHolidays != null && duplicateHolidays.Any())
                {
                    foreach (var holiday in duplicateHolidays)
                    {
                        await hRmHolidayRepository.DeleteAsync(holiday);
                    }
                }

                var nextCodeStr = await GenerateNextCode();
                int nextNumber = int.TryParse(nextCodeStr.TrimStart('0'), out var parsed) ? parsed : 1;

                DateTime currentDate = entityVM.FromDate;
                int noOfDays = Math.Max(0, (entityVM.ToDate - entityVM.FromDate).Days);

                for (int i = 0; i <= noOfDays; i++)
                {
                    HrmAtdHoliday entity = new HrmAtdHoliday
                    {
                        HolidayCode = nextNumber.ToString("D2"),
                        HolidayTypeCode = entityVM.HolidayTypeCode,
                        HolidayName = entityVM.HolidayName,
                        FromDate = currentDate,
                        ToDate = currentDate,
                        NoOfDays = 1,
                        Luser = entityVM.Luser ?? string.Empty,
                        Lip = entityVM.Lip ?? string.Empty,
                        Lmac = entityVM.Lmac ?? string.Empty,
                        Ldate = DateTime.Now
                    };

                    await hRmHolidayRepository.AddAsync(entity);
                    nextNumber++;
                    currentDate = currentDate.AddDays(1);
                }

                await hRmHolidayRepository.CommitTransactionAsync();
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"error message {ex.Message}");
                await hRmHolidayRepository.RollbackTransactionAsync();
                return false;
            }
        }

        public async Task<bool> UpdateAsync(HrmAtdHolidaySetupViewModel entityVM)
        {
            await hRmHolidayRepository.BeginTransactionAsync();
            try
            {
                var entity = await hRmHolidayRepository.All().FirstOrDefaultAsync(x => x.HolidayCode == entityVM.HolidayCode);
                if (entity == null)
                {
                    await hRmHolidayRepository.RollbackTransactionAsync();
                    return false;
                }
                entity.HolidayCode = entityVM.HolidayCode ?? entity.HolidayCode;
                entity.HolidayTypeCode = entityVM.HolidayTypeCode;
                entity.HolidayName = entityVM.HolidayName;
                entity.FromDate = entityVM.FromDate;
                entity.ToDate = entityVM.ToDate;
                entity.NoOfDays = entityVM.NoOfDays;
                entity.Luser = entityVM.Luser ?? string.Empty;
                entity.Lip = entityVM.Lip ?? string.Empty;
                entity.Lmac = entityVM.Lmac ?? string.Empty;
                entity.ModifyDate = DateTime.Now;

                await hRmHolidayRepository.UpdateAsync(entity);
                await hRmHolidayRepository.CommitTransactionAsync();
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error occurred : {ex.Message}");
                await hRmHolidayRepository.RollbackTransactionAsync();
                return false;
            }
        }

        public IEnumerable<CommonSelectModel> DropSelection()
        {
            return hrmDefHolidayTypeRepository.All().Select(x => new CommonSelectModel
            {
                Code = x.HolidayTypeCode,
                Name = x.HolidayType
            });
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var entity = await hRmHolidayRepository.All().FirstOrDefaultAsync(x => x.HolidayCode == id);
            if (entity != null)
            {
                await hRmHolidayRepository.DeleteAsync(entity);
                return true;
            }
            return false;
        }

        public bool DeleteLeaveType(string id)
        {
            var entity = GetLeaveType(id);
            if (entity != null)
            {
                hRmHolidayRepository.Delete(entity);
                return true;
            }
            return false;
        }

        public HrmAtdHoliday GetLeaveType(string code)
        {
            return hRmHolidayRepository.All().FirstOrDefault(x => x.HolidayCode == code)!;
        }

        public async Task<string> GenerateNextCode()
        {
            var codeList = await hRmHolidayRepository.GetAllAsync();
            var lastCode = codeList.Max(b => b.HolidayCode);
            int nextCode = 1;
            if (!string.IsNullOrEmpty(lastCode))
            {
                if (int.TryParse(lastCode.TrimStart('0'), out int lastNumber))
                {
                    nextCode = lastNumber + 1;
                }
            }
            return nextCode.ToString("D2");
        }

        #region Duplicate Check
        public async Task<bool> IsExistByCodeAsync(string code)
        {
            return await hRmHolidayRepository.All().AnyAsync(x => x.HolidayCode == code);
        }

        public async Task<bool> IsExistAsync(string name)
        {
            return await hRmHolidayRepository.All().AnyAsync(x => x.HolidayName == name);
        }

        public async Task<bool> IsExistAsync(string name, string typeCode)
        {
            return await hRmHolidayRepository.All().AnyAsync(x => x.HolidayName == name && x.HolidayCode != typeCode);
        }

        public async Task<bool> IsExistAsync(string name, string code, string holidayTypeCode, string fromDate, string toDate)
        {
            string[] formats = { "dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd" };
            DateTime? parsedFromDate = DateTime.TryParseExact(fromDate, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var r1) ? r1.Date : null;
            DateTime? parsedToDate = DateTime.TryParseExact(toDate, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var r2) ? r2.Date : null;

            return await hRmHolidayRepository.All().AnyAsync(x =>
                x.HolidayCode != (code ?? string.Empty) &&
                x.HolidayName == name &&
                x.HolidayTypeCode == holidayTypeCode &&
                x.FromDate.Date == parsedFromDate &&
                x.ToDate.Date == parsedToDate);
        }
        #endregion

        #region Permission all type
        public async Task<bool> PagePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HrmAtdHolidayInformation" || x.Title == "Holiday Information") &&
                x.TitleCheck);
        }

        public async Task<bool> SavePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HrmAtdHolidayInformation" || x.Title == "Holiday Information") &&
                x.CheckAdd);
        }

        public async Task<bool> UpdatePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HrmAtdHolidayInformation" || x.Title == "Holiday Information") &&
                x.CheckEdit);
        }

        public async Task<bool> DeletePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HrmAtdHolidayInformation" || x.Title == "Holiday Information") &&
                x.CheckDelete);
        }
        #endregion
    }
}

