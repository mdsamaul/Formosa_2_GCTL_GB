SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- 1. HRM_Def_ShiftType
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_Def_ShiftType'))
BEGIN
    CREATE TABLE [dbo].[HRM_Def_ShiftType] (
        [autoId]        NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [ShiftTypeID]   NVARCHAR(50)   NOT NULL,
        [ShiftTypeName] NVARCHAR(100)  NULL,
        [ShortName]     NVARCHAR(50)   NULL,
        [LUser]         NVARCHAR(50)   NULL,
        [LDate]         SMALLDATETIME  NULL,
        [LIP]           NVARCHAR(50)   NULL,
        [LMAC]          NVARCHAR(50)   NULL,
        [ModifyDate]    SMALLDATETIME  NULL,
        CONSTRAINT [PK_HRM_Def_ShiftType] PRIMARY KEY CLUSTERED ([autoId] ASC)
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[HRM_Def_ShiftType])
BEGIN
    INSERT INTO [dbo].[HRM_Def_ShiftType] ([ShiftTypeID], [ShiftTypeName], [ShortName], [LUser], [LDate])
    VALUES
        ('01', 'Day Shift', 'Day', 'System', GETDATE()),
        ('02', 'Night Shift', 'Night', 'System', GETDATE());
END;
GO

-- 2. HRM_Def_OvertimeRule
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_Def_OvertimeRule'))
BEGIN
    CREATE TABLE [dbo].[HRM_Def_OvertimeRule] (
        [autoId]           NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [OvertimeRuleID]   NVARCHAR(50)   NOT NULL,
        [OvertimeRuleName] NVARCHAR(100)  NULL,
        [OTGraceTime]      INT            NULL CONSTRAINT [DF_HRM_Def_OvertimeRule_OTGraceTime] DEFAULT ((0)),
        [MaxOTPerDay]      DECIMAL(18, 2) NULL CONSTRAINT [DF_HRM_Def_OvertimeRule_MaxOTPerDay] DEFAULT ((0.00)),
        [MinOTMinutes]     INT            NULL CONSTRAINT [DF_HRM_Def_OvertimeRule_MinOTMinutes] DEFAULT ((0)),
        [WeeklyOffOTRule]  NVARCHAR(100)  NULL CONSTRAINT [DF_HRM_Def_OvertimeRule_WeeklyOffOTRule] DEFAULT (''),
        [HolidayOTRule]    NVARCHAR(100)  NULL CONSTRAINT [DF_HRM_Def_OvertimeRule_HolidayOTRule] DEFAULT (''),
        [LUser]            NVARCHAR(50)   NULL,
        [LDate]            SMALLDATETIME  NULL,
        [LIP]              NVARCHAR(50)   NULL,
        [LMAC]             NVARCHAR(50)   NULL,
        [ModifyDate]       SMALLDATETIME  NULL,
        CONSTRAINT [PK_HRM_Def_OvertimeRule] PRIMARY KEY CLUSTERED ([autoId] ASC)
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[HRM_Def_OvertimeRule])
BEGIN
    INSERT INTO [dbo].[HRM_Def_OvertimeRule] ([OvertimeRuleID], [OvertimeRuleName], [OTGraceTime], [MaxOTPerDay], [MinOTMinutes], [WeeklyOffOTRule], [HolidayOTRule], [LUser], [LDate])
    VALUES
        ('01', 'Standard Overtime', 60, 4.00, 50, 'Not Applicable', 'Not Applicable', 'System', GETDATE()),
        ('02', 'Double Overtime', 30, 8.00, 30, 'Applicable', 'Applicable', 'System', GETDATE());
END;
GO

-- 3. HRM_ATD_Shift (Master)
IF EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_Shift'))
   AND COL_LENGTH('dbo.HRM_ATD_Shift', 'IsActive') IS NULL
   AND NOT EXISTS (SELECT 1 FROM [dbo].[HRM_ATD_Shift])
BEGIN
    DROP TABLE [dbo].[HRM_ATD_Shift];
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_Shift'))
BEGIN
    CREATE TABLE [dbo].[HRM_ATD_Shift] (
        [autoId]         NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [ShiftCode]      NVARCHAR(50)   NOT NULL,
        [ShiftTypeID]    NVARCHAR(50)   NULL,
        [ShiftName]      NVARCHAR(150)  NULL,
        [ShiftShortName] NVARCHAR(250)  NULL,
        [Remarks]        NVARCHAR(500)  NULL,
        [IsActive]       VARCHAR(10)    NULL CONSTRAINT [DF_HRM_ATD_Shift_IsActive] DEFAULT ('Yes'),
        [LUser]          NVARCHAR(50)   NULL,
        [EntryDate]      SMALLDATETIME  NULL,
        [LDate]          SMALLDATETIME  NULL,
        [LIP]            NVARCHAR(50)   NULL,
        [LMAC]           NVARCHAR(50)   NULL,
        [ModifyDate]     SMALLDATETIME  NULL,
        CONSTRAINT [PK_HRM_ATD_Shift] PRIMARY KEY CLUSTERED ([ShiftCode] ASC)
    );
END;
GO

-- 4. HRM_ATD_ShiftDetails (Details)
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_ShiftDetails'))
BEGIN
    CREATE TABLE [dbo].[HRM_ATD_ShiftDetails] (
        [AutoId]           DECIMAL(18, 0) IDENTITY(1,1) NOT NULL,
        [ShiftDetailCode]  NVARCHAR(50)   NULL,
        [ShiftCode]        NVARCHAR(50)   NOT NULL,
        [ShiftStartTime]   DATETIME       NOT NULL,
        [ShiftEndTime]     DATETIME       NOT NULL,
        [LateTime]         DATETIME       NOT NULL,
        [AbsentTime]       DATETIME       NOT NULL,
        [LunchOutTime]     DATETIME       NOT NULL,
        [LunchInTime]      DATETIME       NOT NULL,
        [LunchBreakHour]   DECIMAL(18, 2) NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_LunchBreakHour] DEFAULT ((0.00)),
        [EarlyLeaveTime]   NVARCHAR(50)   NULL,
        [IsCrossMidnight]  BIT            NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_IsCrossMidnight] DEFAULT ((0)),
        [CompanyCode]      NVARCHAR(MAX)  NULL,
        [BranchCode]       NVARCHAR(MAX)  NULL,
        [DepartmentCode]   NVARCHAR(MAX)  NULL,
        [EmployeeId]       NVARCHAR(MAX)  NULL,
        [OvertimeRuleID]   NVARCHAR(50)   NULL,
        [OTGraceTime]      INT            NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_OTGraceTime] DEFAULT ((60)),
        [MaxOTPerDay]      DECIMAL(18, 2) NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_MaxOTPerDay] DEFAULT ((4.00)),
        [MinOTMinutes]     INT            NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_MinOTMinutes] DEFAULT ((50)),
        [WeeklyOffOTRule]  NVARCHAR(100)  NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_WeeklyOffOTRule] DEFAULT ('Not Applicable'),
        [HolidayOTRule]    NVARCHAR(100)  NULL CONSTRAINT [DF_HRM_ATD_ShiftDetails_HolidayOTRule] DEFAULT ('Not Applicable'),
        [WEF]              DATETIME       NOT NULL,
        [Remarks]          NVARCHAR(500)  NULL,
        [LUser]            NVARCHAR(50)   NULL,
        [EntryDate]        SMALLDATETIME  NULL,
        [LIP]              NVARCHAR(50)   NULL,
        [LMAC]             NVARCHAR(50)   NULL,
        [ModifyDate]       SMALLDATETIME  NULL,
        CONSTRAINT [PK_HRM_ATD_ShiftDetails] PRIMARY KEY CLUSTERED ([AutoId] ASC)
    );

    ALTER TABLE [dbo].[HRM_ATD_ShiftDetails] WITH CHECK
    ADD CONSTRAINT [FK_HRM_ATD_ShiftDetails_HRM_ATD_Shift] FOREIGN KEY([ShiftCode])
    REFERENCES [dbo].[HRM_ATD_Shift] ([ShiftCode])
    ON UPDATE CASCADE
    ON DELETE CASCADE;
END;
GO

IF OBJECT_ID('dbo.HRM_ATD_ShiftDetails') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.HRM_ATD_ShiftDetails') AND name = 'IX_HRM_ATD_ShiftDetails_ShiftCode')
BEGIN
    CREATE NONCLUSTERED INDEX [IX_HRM_ATD_ShiftDetails_ShiftCode]
    ON [dbo].[HRM_ATD_ShiftDetails] ([ShiftCode] ASC, [AutoId] ASC)
    INCLUDE ([ShiftStartTime], [ShiftEndTime], [LateTime], [AbsentTime]);
END;
GO

CREATE OR ALTER VIEW [dbo].[vw_HRM_ATD_Shift_MasterDetails]
AS
SELECT
    sh.autoId,
    sh.ShiftTypeID,
    sh.ShiftCode,
    sh.ShiftName,
    sh.ShiftShortName,
    sh.Remarks,
    sh.IsActive,
    sd.ShiftStartTime,
    sd.ShiftEndTime,
    sd.LateTime,
    sd.AbsentTime,
    sd.LunchOutTime,
    sd.LunchInTime,
    sd.LunchBreakHour,
    sd.WEF
FROM [dbo].[HRM_ATD_Shift] sh WITH (NOLOCK)
OUTER APPLY (
    SELECT TOP 1
        d.ShiftStartTime,
        d.ShiftEndTime,
        d.LateTime,
        d.AbsentTime,
        d.LunchOutTime,
        d.LunchInTime,
        d.LunchBreakHour,
        d.WEF
    FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
    WHERE d.ShiftCode = sh.ShiftCode
    ORDER BY d.AutoId ASC
) sd;
GO

CREATE OR ALTER PROCEDURE [dbo].[SP_HrmAtdShift_DashboardCount]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        COUNT(*) AS TotalShifts,
        COUNT(CASE WHEN st.ShiftTypeName LIKE '%Day%' OR s.ShiftTypeID = '01' OR s.ShiftTypeID = '1' THEN 1 END) AS DayShifts,
        COUNT(CASE WHEN st.ShiftTypeName LIKE '%Night%' OR s.ShiftTypeID = '02' OR s.ShiftTypeID = '2' THEN 1 END) AS NightShifts,
        COUNT(CASE WHEN ISNULL(dAgg.HasOT, 0) = 1 THEN 1 END) AS WithOvertimeRules,
        COUNT(CASE WHEN ISNULL(dAgg.HasCross, 0) = 1 THEN 1 END) AS CrossMidnight,
        COUNT(CASE WHEN ISNULL(s.IsActive, 'Yes') IN ('Yes', '1', 'True', 'Active') THEN 1 END) AS Active,
        COUNT(CASE WHEN ISNULL(s.IsActive, 'Yes') IN ('No', '0', 'False', 'Inactive') THEN 1 END) AS Inactive
    FROM [dbo].[HRM_ATD_Shift] s WITH (NOLOCK)
    LEFT JOIN [dbo].[HRM_Def_ShiftType] st WITH (NOLOCK) ON s.ShiftTypeID = st.ShiftTypeId
    OUTER APPLY (
        SELECT
            MAX(CASE WHEN ISNULL(d.OvertimeRuleID, '') <> '' THEN 1 ELSE 0 END) AS HasOT,
            MAX(CASE WHEN ISNULL(d.IsCrossMidnight, 0) = 1 THEN 1 ELSE 0 END) AS HasCross
        FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
        WHERE d.ShiftCode = s.ShiftCode
    ) dAgg;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[SP_HrmAtdShift_GetList]
    @SearchText   VARCHAR(250) = '',
    @ShiftType    VARCHAR(50)  = '',
    @CompanyId    VARCHAR(50)  = '',
    @BranchId     VARCHAR(50)  = '',
    @DepartmentId VARCHAR(50)  = '',
    @Status       VARCHAR(20)  = '',
    @Offset       INT          = 0,
    @PageSize     INT          = 100000
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        s.autoId AS AutoId,
        s.ShiftCode,
        s.ShiftName,
        s.ShiftShortName AS ShiftShortName,
        s.ShiftShortName AS Description,
        s.ShiftTypeID AS ShiftTypeId,
        ISNULL(st.ShiftTypeName, '') AS ShiftTypeName,
        ISNULL(s.Remarks, '') AS Remarks,
        CAST(CASE WHEN ISNULL(s.IsActive, 'Yes') IN ('Yes', '1', 'True', 'Active') THEN 1 ELSE 0 END AS BIT) AS IsActive,
        ISNULL(s.IsActive, 'Yes') AS IsActiveText,
        CASE WHEN ISNULL(s.IsActive, 'Yes') IN ('Yes', '1', 'True', 'Active') THEN 'Active' ELSE 'Inactive' END AS IsActiveStatus,
        s.LUser AS Luser,
        s.EntryDate AS EntryDate,
        s.EntryDate AS Ldate,
        s.LIP AS Lip,
        s.LMAC AS Lmac,
        s.ModifyDate
    FROM [dbo].[HRM_ATD_Shift] s WITH (NOLOCK)
    LEFT JOIN [dbo].[HRM_Def_ShiftType] st WITH (NOLOCK) ON s.ShiftTypeID = st.ShiftTypeId
    WHERE
        (@SearchText = '' OR s.ShiftName LIKE '%' + @SearchText + '%' OR s.ShiftCode LIKE '%' + @SearchText + '%' OR s.ShiftShortName LIKE '%' + @SearchText + '%')
        AND (@ShiftType = '' OR ISNULL(s.ShiftTypeID, '') = @ShiftType)
        AND (
            @CompanyId = ''
            OR EXISTS (
                SELECT 1 FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
                WHERE d.ShiftCode = s.ShiftCode AND ISNULL(d.CompanyCode, '') LIKE '%' + @CompanyId + '%'
            )
        )
        AND (
            @BranchId = ''
            OR EXISTS (
                SELECT 1 FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
                WHERE d.ShiftCode = s.ShiftCode AND ISNULL(d.BranchCode, '') LIKE '%' + @BranchId + '%'
            )
        )
        AND (
            @DepartmentId = ''
            OR EXISTS (
                SELECT 1 FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
                WHERE d.ShiftCode = s.ShiftCode AND ISNULL(d.DepartmentCode, '') LIKE '%' + @DepartmentId + '%'
            )
        )
        AND (
            @Status = ''
            OR (@Status = 'Active' AND ISNULL(s.IsActive, 'Yes') IN ('Yes', '1', 'True', 'Active'))
            OR (@Status = 'Inactive' AND ISNULL(s.IsActive, 'Yes') IN ('No', '0', 'False', 'Inactive'))
        )
    ORDER BY s.autoId DESC;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[SP_HrmAtdShiftDetails_GetList]
    @ShiftCode NVARCHAR(50) = ''
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        d.AutoId,
        ISNULL(d.ShiftDetailCode, '') AS ShiftDetailCode,
        ISNULL(d.ShiftDetailCode, '') AS ShiftDetailsCode,
        d.ShiftCode,
        d.ShiftStartTime,
        d.ShiftEndTime,
        d.LateTime,
        d.AbsentTime,
        d.LunchOutTime,
        d.LunchInTime,
        ISNULL(d.LunchBreakHour, 0.00) AS LunchBreakHour,
        ISNULL(d.EarlyLeaveTime, '') AS EarlyLeaveTime,
        ISNULL(d.IsCrossMidnight, 0) AS IsCrossMidnight,
        ISNULL(d.CompanyCode, '') AS CompanyCode,
        ISNULL(d.CompanyCode, '') AS CompanyIds,
        ISNULL(d.BranchCode, '') AS BranchCode,
        ISNULL(d.BranchCode, '') AS BranchIds,
        ISNULL(d.DepartmentCode, '') AS DepartmentCode,
        ISNULL(d.DepartmentCode, '') AS DepartmentIds,
        ISNULL(d.EmployeeId, '') AS EmployeeId,
        ISNULL(d.EmployeeId, '') AS EmployeeIds,
        ISNULL(d.OvertimeRuleID, '') AS OvertimeRuleID,
        ISNULL(ot.OvertimeRuleName, '') AS OvertimeRuleName,
        ISNULL(d.OTGraceTime, 60) AS OTGraceTime,
        ISNULL(d.MaxOTPerDay, 4.00) AS MaxOTPerDay,
        ISNULL(d.MinOTMinutes, 50) AS MinOTMinutes,
        ISNULL(d.WeeklyOffOTRule, 'Not Applicable') AS WeeklyOffOTRule,
        ISNULL(d.HolidayOTRule, 'Not Applicable') AS HolidayOTRule,
        d.WEF AS Wef,
        ISNULL(d.Remarks, '') AS Remarks,
        d.LUser AS Luser,
        d.EntryDate AS EntryDate,
        d.EntryDate AS Ldate,
        d.LIP AS Lip,
        d.LMAC AS Lmac,
        d.ModifyDate
    FROM [dbo].[HRM_ATD_ShiftDetails] d WITH (NOLOCK)
    LEFT JOIN [dbo].[HRM_Def_OvertimeRule] ot WITH (NOLOCK) ON d.OvertimeRuleID = ot.OvertimeRuleID
    WHERE (@ShiftCode = '' OR d.ShiftCode = @ShiftCode)
    ORDER BY d.AutoId ASC;
END;
GO

