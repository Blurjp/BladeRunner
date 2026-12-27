# Windows PowerShell 5.1. Run the adjacent CMD from an extracted package.
# Play stages a verified copy on E: and opens the browser.
# Check is read-only except for a local diagnostic log.
# Build stages the same copy and invokes the included UE 5.4 build script.
[CmdletBinding()]
param(
    [ValidateSet('Play','Check','Build')][string]$Action='Play',
    [string]$EngineRoot=$env:EBB_UE54
)
Set-StrictMode -Version 2.0
$ErrorActionPreference='Stop'
$source=[IO.Path]::GetFullPath($PSScriptRoot)
$target='E:\TheEbbLine\V70'
$game='The_Ebb_Line_Quiet_Tenant_V70.html'
$list='V70_SHA256.txt'
$required=@($game,'Start_Ebb_Line.cmd','Start_Ebb_Line.ps1',
    'Gannet67/BuildEditor.bat','Gannet67/Gannet.uproject','Gannet67/import_tenant70.py')
$stage=$null

function Local-Drive([string]$path) {
    if ($path -notmatch '^[A-Za-z]:[\\/]') { return $null }
    $drive=[IO.DriveInfo]::new($path.Substring(0,1))
    if ($drive.DriveType -in 'Fixed','Removable' -and $drive.IsReady) { return $drive }
    return $null
}
function Assert-PlainPath([string]$path) {
    # Check each directory from the volume down before descending through it.
    $here=[IO.Path]::GetPathRoot($path)
    foreach ($segment in $path.Substring($here.Length).Split('\')) {
        if (!$segment) { continue }
        $here=[IO.Path]::Combine($here,$segment)
        if (([IO.File]::GetAttributes($here) -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
            throw 'A package path contains a junction, placeholder or link. Use a fully extracted local folder.'
        }
    }
}
function File-Digest([string]$path) {
    return (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash
}
function Read-List([string]$base) {
    $path=[IO.Path]::Combine($base,$list)
    Assert-PlainPath $path
    $hashes=@{}
    foreach ($line in [IO.File]::ReadAllLines($path)) {
        if ($line -notmatch '^([0-9a-fA-F]{64})  ([A-Za-z0-9_ .+()-]+(?:/[A-Za-z0-9_ .+()-]+)*)$') {
            throw 'Invalid V70 file list. Extract a fresh copy.'
        }
        $rel=$Matches[2]
        $digest=$Matches[1]
        foreach ($part in $rel.Split('/')) {
            if ($part -match '(^ |[ .]$|^(CON|AUX|PRN|NUL|COM[1-9]|LPT[1-9])(\.|$))') {
                throw 'Unsafe name in V70 file list.'
            }
        }
        if ($rel -eq $list -or $hashes.ContainsKey($rel)) { throw 'Duplicate V70 file name.' }
        $hashes.Add($rel,$digest)
    }
    foreach ($rel in $required) {
        if (!$hashes.ContainsKey($rel)) { throw 'Missing required item in V70 file list.' }
    }
    $hashes.Add($list,(File-Digest $path))
    return $hashes
}
function Check-File([string]$base,[string]$rel) {
    $file=[IO.Path]::Combine($base,$rel.Replace('/','\'))
    Assert-PlainPath $file
    if ((File-Digest $file) -ne $files[$rel]) { throw "Changed package file: $rel" }
    return $file
}
function Measure-Package([string]$base) {
    [long]$total=0
    foreach ($rel in $files.Keys) {
        $path=Check-File $base $rel
        $total+=[IO.FileInfo]::new($path).Length
    }
    return $total
}
function Select-Install {
    if ($source -eq $target) { return $source }
    $disk=Local-Drive $target
    if (!$disk) { throw 'E: is unavailable or is not a local disk.' }
    $parent=[IO.Path]::GetDirectoryName($target)
    if ([IO.Directory]::Exists($parent)) { Assert-PlainPath $parent }
    if ([IO.Directory]::Exists($target)) {
        # Never merge an extraction into a folder, even after an interrupted build.
        Assert-PlainPath $target
        $null=Check-File $target $list
        $null=Check-File $target $game
        if ($Action -eq 'Build') { $null=Measure-Package $target }
        return $target
    }
    if ([IO.File]::Exists($target)) { throw 'E:\TheEbbLine\V70 is occupied.' }
    if ($target.StartsWith($source.TrimEnd('\')+'\',[StringComparison]::OrdinalIgnoreCase)) {
        throw 'Extract to a separate folder or directly into E:\TheEbbLine\V70.'
    }
    Write-Host 'Checking V70 package before copying...'
    $bytes=Measure-Package $source
    if ($disk.AvailableFreeSpace -lt ($bytes+64MB)) { throw 'Insufficient space on E: for this package.' }
    $null=[IO.Directory]::CreateDirectory($parent)
    Assert-PlainPath $parent
    $script:stage=$parent+'\.V70-'+[Guid]::NewGuid().ToString('N')
    $null=[IO.Directory]::CreateDirectory($stage)
    Assert-PlainPath $stage
    Write-Host 'Installing verified files into a new folder on E:...'
    foreach ($rel in $files.Keys) {
        $leaf=$rel.Replace('/','\')
        $out=[IO.Path]::Combine($stage,$leaf)
        $null=[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($out))
        [IO.File]::Copy([IO.Path]::Combine($source,$leaf),$out,$false)
        $null=Check-File $stage $rel
    }
    # A same-volume directory rename cannot replace a destination that appeared mid-copy.
    [IO.Directory]::Move($stage,$target)
    $script:stage=$null
    return $target
}

function Find-Editor {
    $candidates=@($EngineRoot)
    if (!$EngineRoot) {
        $candidates=@()
        foreach ($letter in 'E','C') {
            foreach ($suffix in '\Program Files\Epic Games\UE_5.4','\Epic Games\UE_5.4','\Epic\UE_5.4','\UE_5.4') {
                $candidates+=($letter+':'+$suffix)
            }
        }
    }
    foreach ($candidate in $candidates) {
        if (!(Local-Drive $candidate) -or $candidate -match '[%!"&|<>^]') { continue }
        $dir=[IO.Path]::GetFullPath($candidate).TrimEnd('\')
        if (![IO.File]::Exists($dir+'\Engine\Build\BatchFiles\Build.bat') -or
            ![IO.File]::Exists($dir+'\Engine\Binaries\Win64\UnrealEditor.exe')) { continue }
        try {
            $version=[IO.File]::ReadAllText($dir+'\Engine\Build\Build.version') | ConvertFrom-Json
            if ($version.MajorVersion -eq 5 -and $version.MinorVersion -eq 4) { return $dir }
        } catch { continue }
    }
    return $null
}
function Get-GpuInfo {
    # Query no serials or process information. Use known system tool locations.
    foreach ($tool in @("$env:SystemRoot\System32\nvidia-smi.exe",
                        "$env:ProgramFiles\NVIDIA Corporation\NVSMI\nvidia-smi.exe")) {
        if (![IO.File]::Exists($tool)) { continue }
        try {
            $rows=@(& $tool '--query-gpu=name,driver_version,memory.total' '--format=csv,noheader,nounits' 2>$null)
            if ($LASTEXITCODE -ne 0) { continue }
            $found=$false
            foreach ($row in $rows) {
                if ($row -match '^([A-Za-z0-9 ()_+./-]+),\s*([0-9.]+),\s*([0-9]+)\s*$') {
                    'GPU: '+$Matches[1]+' | driver '+$Matches[2]+' | VRAM '+$Matches[3]+' MiB'
                    $found=$true
                }
            }
            if ($found) { return }
        } catch { continue }
    }
    try {
        $nv=@(Get-CimInstance -ClassName Win32_VideoController -Property Name,DriverVersion |
            Where-Object { $_.Name -like '*NVIDIA*' })
        if ($nv.Count) {
            foreach ($item in $nv) {
                'GPU: '+$item.Name+' | Windows driver '+$item.DriverVersion+' | VRAM unavailable'
            }
            return
        }
    } catch {}
    'NVIDIA model, driver and VRAM unavailable.'
}
function Write-Checks([string]$editor) {
    $drive=Local-Drive $target
    $pf86=[Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    $vs=$false
    $sdk=$false
    $probe=$pf86+'\Microsoft Visual Studio\Installer\vswhere.exe'
    if ([IO.File]::Exists($probe)) {
        try {
            $toolchain=& $probe -latest -products '*' -version '[17.0,18.0)' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
            $vs=($LASTEXITCODE -eq 0 -and [bool]$toolchain)
        } catch {}
    }
    $sdkRoot=$pf86+'\Windows Kits\10\Include'
    if ([IO.Directory]::Exists($sdkRoot)) {
        foreach ($kit in [IO.Directory]::EnumerateDirectories($sdkRoot,'10.*')) {
            if ([IO.File]::Exists($kit+'\um\Windows.h')) { $sdk=$true; break }
        }
    }
    $report=@(
        'The Ebb Line V70 | Local preflight, default tool locations'
        Get-GpuInfo
        if ($drive) { 'E: available {0:N1} GiB' -f ($drive.AvailableFreeSpace/1GB) }
        else { 'E: unavailable or not local' }
        'Unreal Engine 5.4 detected: '+[bool]$editor
        'Visual Studio 2022 C++ tools detected: '+$vs
        'Windows SDK headers detected: '+$sdk
    )
    $report | ForEach-Object { Write-Host $_ }
    # Diagnostic data stays in the current user's local application directory.
    $local=[Environment]::GetFolderPath('LocalApplicationData')
    if (!(Local-Drive $local)) { throw 'No local application directory is available for diagnostics.' }
    $folder=[IO.Path]::Combine($local,'TheEbbLine\V70')
    $null=[IO.Directory]::CreateDirectory($folder)
    Assert-PlainPath $folder
    $log=[IO.Path]::Combine($folder,('Check-'+[Guid]::NewGuid().ToString('N')+'.txt'))
    $stream=[IO.File]::Open($log,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
    try {
        $writer=[IO.StreamWriter]::new($stream)
        try { foreach ($line in $report) { $writer.WriteLine($line) } } finally { $writer.Dispose() }
    } finally { $stream.Dispose() }
    Write-Host "Local report: $log"
}

try {
    if (!(Local-Drive $source)) { throw 'Extract this ZIP to a local drive first.' }
    $files=Read-List $source
    $page=Check-File $source $game
    if ($Action -ne 'Play') {
        $editor=Find-Editor
        Write-Checks $editor
        if ($Action -eq 'Check') {
            $null=Measure-Package $source
            Write-Host 'All files in the extracted V70 list verified.'
            exit 0
        }
        if (!$editor) { throw 'UE 5.4 not found. Use Start_Ebb_Line.cmd Build "E:\Epic\UE_5.4" with the local UE root.' }
    }
    try {
        $installed=Select-Install
    } catch {
        if ($stage) { Write-Warning "An incomplete, unactivated staging folder was left at $stage" }
        if ($Action -ne 'Play') { throw }
        Write-Warning $_.Exception.Message
        Write-Warning 'No folder was replaced. Opening your original browser game in place.'
        $installed=$source
    }
    if ($Action -eq 'Play') {
        $page=Check-File $installed $game
        Write-Host "Opening $page"
        Start-Process -FilePath $page
        exit 0
    }
    if ($installed -eq $source) { $null=Measure-Package $installed }
    $build=Check-File $installed 'Gannet67/BuildEditor.bat'
    Write-Host 'After the editor opens, choose Tools > Execute Python Script and select import_tenant70.py.'
    Push-Location -LiteralPath ([IO.Path]::GetDirectoryName($build))
    try {
        & $build $editor
        if ($LASTEXITCODE -ne 0) { exit 11 }
    } finally { Pop-Location }
    exit 0
} catch {
    Write-Host ('Stopped. '+$_.Exception.Message) -ForegroundColor Red
    Write-Host 'Use a fresh, empty extraction folder. Keep any previous work and saves.'
    exit 10
}
