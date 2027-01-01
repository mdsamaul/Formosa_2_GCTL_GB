using GCTL.Core.Data;
using GCTL.Core.ViewModels.HrmAttWorkingDayDeclarations;
using GCTL.Data.Models;
using Microsoft.EntityFrameworkCore;
using System.Globalization;

namespace GCTL.Service.HRMAttWorkingDayDeclarations
{
    public class HRMAttWorkingDayDeclarationService : AppService<HrmAttWorkingDayDeclaration>, IHRMAttWorkingDayDeclarationService
    {
        private readonly IRepository<HrmAttWorkingDayDeclaration> repository;
        private readonly IRepository<CoreAccessCode> accessCodeRepository;

        public HRMAttWorkingDayDeclarationService(
            IRepository<HrmAttWorkingDayDeclaration> repository,
            IRepository<CoreAccessCode> accessCodeRepository) : base(repository)
        {
            this.repository = repository;
            this.accessCodeRepository = accessCodeRepository;
        }

        public async Task<HrmAttWorkingDayDeclarationSetupViewModel> GetByIdAsync(string code)
        {
            var entity = await repository.All().FirstOrDefaultAsync(x => x.WorkingDayCode == code);
            if (entity == null)
            {
                return null!;
            }
            return new HrmAttWorkingDayDeclarationSetupViewModel
            {
                AutoId = entity.Tc,
                WorkingDayCode = entity.WorkingDayCode,
                WorkingDayDate = entity.WorkingDayDate ?? DateTime.Today,
                Remarks = entity.Remarks,
                CompanyCode = entity.CompanyCode,
                Ldate = entity.Ldate,
                ModifyDate = entity.ModifyDate,
                Luser = entity.Luser,
                Lip = entity.Lip,
                Lmac = entity.Lmac
            };
        }

        public async Task<List<HrmAttWorkingDayDeclarationSetupViewModel>> GetAllAsync()
        {
            var entity = await repository.GetAllAsync();
            return entity.Select(entityVM => new HrmAttWorkingDayDeclarationSetupViewModel
            {
                AutoId = entityVM.Tc,
                WorkingDayCode = entityVM.WorkingDayCode,
                WorkingDayDate = entityVM.WorkingDayDate ?? DateTime.Today,
                Remarks = entityVM.Remarks,
                CompanyCode = entityVM.CompanyCode,
                Ldate = entityVM.Ldate,
                ModifyDate = entityVM.ModifyDate,
                Luser = entityVM.Luser,
                Lip = entityVM.Lip,
                Lmac = entityVM.Lmac
            }).ToList();
        }

        public async Task<bool> SaveAsync(HrmAttWorkingDayDeclarationSetupViewModel entityVM)
        {
            await repository.BeginTransactionAsync();
            try
            {
                HrmAttWorkingDayDeclaration entity = new HrmAttWorkingDayDeclaration();
                entity.WorkingDayCode = await GenerateNextCode();
                entity.EmployeeId = string.Empty;
                entity.Luser = entityVM.Luser ?? string.Empty;
                entity.Lip = entityVM.Lip ?? string.Empty;
                entity.Lmac = entityVM.Lmac ?? string.Empty;
                entity.WorkingDayDate = entityVM.WorkingDayDate;
                entity.CompanyCode = entityVM.CompanyCode ?? string.Empty;
                entity.Remarks = entityVM.Remarks ?? string.Empty;
                entity.Ldate = DateTime.Now;
                await repository.AddAsync(entity);
                await repository.CommitTransactionAsync();
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"error message {ex.Message}");
                await repository.RollbackTransactionAsync();
                return false;
            }
        }

        public async Task<bool> UpdateAsync(HrmAttWorkingDayDeclarationSetupViewModel entityVM)
        {
            await repository.BeginTransactionAsync();
            try
            {
                var entity = await repository.All().FirstOrDefaultAsync(x => x.WorkingDayCode == entityVM.WorkingDayCode);
                if (entity == null)
                {
                    await repository.RollbackTransactionAsync();
                    return false;
                }
                entity.WorkingDayCode = entityVM.WorkingDayCode;
                entity.WorkingDayDate = entityVM.WorkingDayDate;
                entity.Luser = entityVM.Luser ?? string.Empty;
                entity.Lip = entityVM.Lip ?? string.Empty;
                entity.Lmac = entityVM.Lmac ?? string.Empty;
                entity.Remarks = entityVM.Remarks ?? string.Empty;
                entity.CompanyCode = entityVM.CompanyCode ?? string.Empty;
                entity.ModifyDate = DateTime.Now;
                await repository.UpdateAsync(entity);
                await repository.CommitTransactionAsync();
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error occurred : {ex.Message}");
                await repository.RollbackTransactionAsync();
                return false;
            }
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var entity = await repository.All().FirstOrDefaultAsync(x => x.WorkingDayCode == id);
            if (entity != null)
            {
                await repository.DeleteAsync(entity);
                return true;
            }
            return false;
        }

        public bool DeleteLeaveType(string id)
        {
            var entity = GetLeaveType(id);
            if (entity != null)
            {
                repository.Delete(entity);
                return true;
            }
            return false;
        }

        public HrmAttWorkingDayDeclaration GetLeaveType(string code)
        {
            return repository.All().FirstOrDefault(x => x.WorkingDayCode == code)!;
        }

        public async Task<string> GenerateNextCode()
        {
            var codeList = await repository.GetAllAsync();
            var lastCode = codeList.Max(b => b.WorkingDayCode);
            int nextCode = 1;
            if (!string.IsNullOrEmpty(lastCode))
            {
                if (int.TryParse(lastCode.TrimStart('0'), out int lastNumber))
                {
                    nextCode = lastNumber + 1;
                }
            }
            return nextCode.ToString("D6");
        }

        #region Duplicate Check
        public async Task<bool> IsExistByCodeAsync(string code)
        {
            return await repository.All().AnyAsync(x => x.WorkingDayCode == code);
        }

        public async Task<bool> IsExistAsync(string name)
        {
            return await repository.All().AnyAsync(x => x.Remarks == name);
        }

        public async Task<bool> IsExistAsync(string typeCode, string workingDayDate)
        {
            if (string.IsNullOrWhiteSpace(workingDayDate)) return false;

            DateTime? parsedDate = null;
            string[] formats = { "dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd" };
            if (DateTime.TryParseExact(workingDayDate.Trim(), formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
            {
                parsedDate = dt.Date;
            }
            else if (DateTime.TryParse(workingDayDate, out var dt2))
            {
                parsedDate = dt2.Date;
            }

            if (parsedDate == null) return false;

            return await repository.All().AnyAsync(x =>
                x.WorkingDayCode != (typeCode ?? string.Empty) &&
                x.WorkingDayDate.HasValue &&
                x.WorkingDayDate.Value.Date == parsedDate.Value);
        }
        #endregion

        #region Permission all type
        public async Task<bool> PagePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HRMAttWorkingDayDeclaration" || x.Title == "Working Day Declaration") &&
                x.TitleCheck);
        }

        public async Task<bool> SavePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HRMAttWorkingDayDeclaration" || x.Title == "Working Day Declaration") &&
                x.CheckAdd);
        }

        public async Task<bool> UpdatePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HRMAttWorkingDayDeclaration" || x.Title == "Working Day Declaration") &&
                x.CheckEdit);
        }

        public async Task<bool> DeletePermissionAsync(string accessCode)
        {
            if (string.IsNullOrEmpty(accessCode)) return false;
            return await accessCodeRepository.All().AnyAsync(x =>
                x.AccessCodeId == accessCode &&
                (x.ControllerName == "HRMAttWorkingDayDeclaration" || x.Title == "Working Day Declaration") &&
                x.CheckDelete);
        }
        #endregion
    }
}

