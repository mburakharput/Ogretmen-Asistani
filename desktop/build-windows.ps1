#Requires -Version 5.1
[CmdletBinding()]
param([Parameter(Mandatory = $true)][string]$Version)
# Legacy entry point: forwards to the standalone application build; never runs Inno.
& (Join-Path $PSScriptRoot '..\build-windows.ps1') -Version $Version
if (-not $?) { exit 1 }
