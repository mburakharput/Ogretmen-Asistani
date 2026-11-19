#ifndef AppVersion
  #define AppVersion "1.0.19"
#endif
#define AppName "Öğretmen Asistanı"
#define AppExe "OgretmenAsistani"
[Setup]
AppId={{10A435BD-555D-47AF-96A2-4557829C0131}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Öğretmen Asistanı
DefaultDirName={localappdata}\Programs\OgretmenAsistani
DefaultGroupName={#AppName}
OutputDir=..\release
OutputBaseFilename=OgretmenAsistani-{#AppVersion}-Setup-x64
Compression=lzma2
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
WizardStyle=modern
SetupIconFile=assets\app.ico
UninstallDisplayIcon={app}\app.ico
[Files]
Source: "assets\app.ico"; DestDir: "{app}"; DestName: "app.ico"; Flags: ignoreversion
Source: "..\dist\OgretmenAsistani\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion
[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; WorkingDir: "{app}"; IconFilename: "{app}\app.ico"
Name: "{autodesktop}\{#AppName}"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; WorkingDir: "{app}"; IconFilename: "{app}\app.ico"; Tasks: desktopicon
[Tasks]
Name: "desktopicon"; Description: "Masaüstü kısayolu oluştur"; GroupDescription: "Ek kısayollar:"
[Run]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; Flags: postinstall skipifsilent nowait

[Code]
function OldInstallationPresent(): Boolean;
var
  UninstallCmd: String;
begin
  Result :=
    RegQueryStringValue(HKLM64, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\5b976f9d-b4d8-52fc-bcbb-29e1b4938123', 'UninstallString', UninstallCmd) or
    RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\5b976f9d-b4d8-52fc-bcbb-29e1b4938123', 'UninstallString', UninstallCmd) or
    FileExists(ExpandConstant('{autopf}\OgretmenAsistani\Uninstall OgretmenAsistani.exe')) or
    FileExists(ExpandConstant('{commonpf}\OgretmenAsistani\Uninstall OgretmenAsistani.exe'));
end;

function InitializeSetup(): Boolean;
begin
  Result := True;
  if OldInstallationPresent() then
  begin
    MsgBox('Öğretmen Asistanı 1.0.0 kurulumu tespit edildi. Bu yeni paket henüz mevcut kurulumun üzerine güvenli yükseltme için doğrulanmadı. Verilerinizi korumak için kurulum durduruldu. Eski sürümü kaldırmayın.', mbCriticalError, MB_OK);
    Result := False;
  end;
end;
