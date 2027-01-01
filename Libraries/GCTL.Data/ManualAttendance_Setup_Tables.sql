SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- 1. HRM_ATD_AttendanceType
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_AttendanceType'))
BEGIN
    CREATE TABLE [dbo].[HRM_ATD_AttendanceType] (
        [autoId]             NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [AttendanceTypeCode] NVARCHAR(50)   NOT NULL,
        [AttendanceTypeName] NVARCHAR(100)  NULL,
        [ShortName]          NVARCHAR(50)   NULL,
        [LUser]              NVARCHAR(50)   NULL,
        [LDate]              SMALLDATETIME  NULL,
        [LIP]                NVARCHAR(50)   NULL,
        [LMAC]               NVARCHAR(50)   NULL,
        [ModifyDate]         SMALLDATETIME  NULL,
        CONSTRAINT [PK_HRM_ATD_AttendanceType] PRIMARY KEY CLUSTERED ([autoId] ASC)
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[HRM_ATD_AttendanceType])
BEGIN
    INSERT INTO [dbo].[HRM_ATD_AttendanceType] ([AttendanceTypeCode], [AttendanceTypeName], [ShortName], [LUser], [LDate])
    VALUES
        ('1', 'In', 'In', 'System', GETDATE()),
        ('2', 'Out', 'Out', 'System', GETDATE()),
        ('3', 'In & Out', 'Both', 'System', GETDATE());
END;
GO

-- 2. HRM_ATD_Manual
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_Manual'))
BEGIN
    CREATE TABLE [dbo].[HRM_ATD_Manual] (
        [autoId]             NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [ManualCode]         NVARCHAR(50)   NOT NULL,
        [BulkEntryId]        NVARCHAR(50)   NOT NULL,
        [AttdEntryType]      NVARCHAR(50)   NOT NULL,
        [EmployeeId]         NVARCHAR(50)   NOT NULL,
        [AttendanceTypeCode] NVARCHAR(50)   NOT NULL,
        [Date]               DATETIME       NOT NULL,
        [Time]               DATETIME       NOT NULL,
        [Remarks]            NVARCHAR(500)  NULL,
        [LUser]              NVARCHAR(50)   NULL,
        [LDate]              SMALLDATETIME  NULL,
        [LIP]                NVARCHAR(50)   NULL,
        [LMAC]               NVARCHAR(50)   NULL,
        [ModifyDate]         SMALLDATETIME  NULL,
        [CompanyCode]        NVARCHAR(10)   NOT NULL,
        [Latitude]           NVARCHAR(50)   NULL,
        [Longitude]          NVARCHAR(50)   NULL,
        [EntryVia]           NVARCHAR(50)   NULL,
        [MonthName]          NVARCHAR(50)   NULL,
        [YearName]           NVARCHAR(50)   NULL,
        [DayName]            NVARCHAR(50)   NULL,
        [ApprovalStatus]     NVARCHAR(50)   NULL,
        [ApprovedBy]         NVARCHAR(50)   NULL,
        [ApprovalDatetime]   DATETIME       NULL,
        CONSTRAINT [PK_HRM_ATD_Manual] PRIMARY KEY CLUSTERED ([autoId] ASC)
    );

    CREATE NONCLUSTERED INDEX [IX_HRM_ATD_Manual_Date_Emp]
    ON [dbo].[HRM_ATD_Manual] ([Date] ASC, [EmployeeId] ASC);
END;
GO

-- 3. HRM_RosterScheduleEntry
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_RosterScheduleEntry'))
BEGIN
    CREATE TABLE [dbo].[HRM_RosterScheduleEntry] (
        [TC]               NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [RosterScheduleId] NVARCHAR(50)   NOT NULL,
        [EmployeeID]       NVARCHAR(50)   NOT NULL,
        [Date]             DATETIME       NOT NULL,
        [ShiftCode]        NVARCHAR(50)   NULL,
        [Weekend]          NVARCHAR(50)   NULL,
        [Remark]           NVARCHAR(500)  NULL,
        [LUser]            NVARCHAR(50)   NULL,
        [LDate]            SMALLDATETIME  NULL,
        [LIP]              NVARCHAR(50)   NULL,
        [LMAC]             NVARCHAR(50)   NULL,
        [ModifyDate]       SMALLDATETIME  NULL,
        [CompanyCode]      NVARCHAR(50)   NULL,
        [EmployeeID_SAO]   NVARCHAR(50)   NULL,
        [ModifyBy]         NVARCHAR(50)   NULL,
        [ApprovalStatus]   NVARCHAR(50)   NULL,
        [ApprovedBy]       NVARCHAR(50)   NULL,
        [ApprovalDatetime] DATETIME       NULL,
        CONSTRAINT [PK_HRM_RosterScheduleEntry] PRIMARY KEY CLUSTERED ([TC] ASC)
    );
END;
GO

-- 4. HRM_ATD_MachineData
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE object_id = OBJECT_ID('dbo.HRM_ATD_MachineData'))
BEGIN
    CREATE TABLE [dbo].[HRM_ATD_MachineData] (
        [autoId]        NUMERIC(18, 0) IDENTITY(1,1) NOT NULL,
        [FingerPrintID] NVARCHAR(50)   NOT NULL,
        [MachineID]     NVARCHAR(50)   NULL,
        [Date]          DATETIME       NOT NULL,
        [Time]          DATETIME       NOT NULL,
        [Latitude]      NVARCHAR(50)   NULL,
        [Longitude]     NVARCHAR(50)   NULL,
        [HOALR]         NVARCHAR(50)   NULL,
        CONSTRAINT [PK_HRM_ATD_MachineData] PRIMARY KEY CLUSTERED ([autoId] ASC)
    );
END;
GO

-- 5. Core_MenuTab & Core_AccessCode for ManualAttendance & ManualAttendanceBulk
IF NOT EXISTS (SELECT 1 FROM [dbo].[Core_MenuTab] WHERE [ControllerName] = 'ManualAttendance')
BEGIN
    INSERT INTO [dbo].[Core_MenuTab] ([MenuId], [Title], [ParentId], [OrderBy], [ControllerName], [ViewName], [Icon], [IsActive])
    VALUES ('139', 'Manual Attendance', '036', 33, 'ManualAttendance', '', 'fa fa-calendar-check', 1);
END;
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Core_MenuTab] WHERE [ControllerName] = 'ManualAttendanceBulk')
BEGIN
    INSERT INTO [dbo].[Core_MenuTab] ([MenuId], [Title], [ParentId], [OrderBy], [ControllerName], [ViewName], [Icon], [IsActive])
    VALUES ('140', 'Manual Attendance (Bulk)', '036', 34, 'ManualAttendanceBulk', '', 'fa fa-users-cog', 1);
END;
GO

INSERT INTO [dbo].[Core_AccessCode] (AccessCodeId, MenuId, AccessCodeName, TitleCheck, Title, PageUrl, CheckAdd, CheckEdit, CheckDelete, CheckPrint, ParentId, OrderBy, MenuText, ControllerName, ViewName, Icon, IsActive, UserType)
SELECT DISTINCT a.AccessCodeId, '139', a.AccessCodeName,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    'Manual Attendance', '',
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    '036', 33, 'Manual Attendance', 'ManualAttendance', '', '', 1, a.UserType
FROM [dbo].[Core_AccessCode] a
WHERE NOT EXISTS (
    SELECT 1 FROM [dbo].[Core_AccessCode] x
    WHERE x.AccessCodeId = a.AccessCodeId AND x.ControllerName = 'ManualAttendance'
);
GO

INSERT INTO [dbo].[Core_AccessCode] (AccessCodeId, MenuId, AccessCodeName, TitleCheck, Title, PageUrl, CheckAdd, CheckEdit, CheckDelete, CheckPrint, ParentId, OrderBy, MenuText, ControllerName, ViewName, Icon, IsActive, UserType)
SELECT DISTINCT a.AccessCodeId, '140', a.AccessCodeName,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    'Manual Attendance (Bulk)', '',
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    CASE WHEN a.AccessCodeId = '0001' THEN 1 ELSE 0 END,
    '036', 34, 'Manual Attendance (Bulk)', 'ManualAttendanceBulk', '', '', 1, a.UserType
FROM [dbo].[Core_AccessCode] a
WHERE NOT EXISTS (
    SELECT 1 FROM [dbo].[Core_AccessCode] x
    WHERE x.AccessCodeId = a.AccessCodeId AND x.ControllerName = 'ManualAttendanceBulk'
);
GO

