#ifndef AppVersion
  #define AppVersion "1.0.1"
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
UninstallDisplayIcon={app}\node.exe
[Files]
Source: "..\dist\OgretmenAsistani\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion
[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; WorkingDir: "{app}"
Name: "{autodesktop}\{#AppName}"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; WorkingDir: "{app}"; Tasks: desktopicon
[Tasks]
Name: "desktopicon"; Description: "Masaüstü kısayolu oluştur"; GroupDescription: "Ek kısayollar:"
[Run]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Launch-TeacherAssistant.ps1"""; Flags: postinstall skipifsilent nowait
