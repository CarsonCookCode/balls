# Types a file's path into Chrome's "Open" window (the one "Select files" brings up) and presses Enter, as a person
# would. Only ever touches a window of class #32770 that belongs to a chrome.exe process, and only types while that
# window is the one in front.
# (Setting the box's text through accessibility and pressing the Open button did not work: the window returned the file
# that happened to be highlighted in its list instead of the typed path.)
param([Parameter(Mandatory = $true)][string]$Path, [int]$WaitSeconds = 15, [switch]$Cancel)
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Fg {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
'@
if (-not $Cancel -and -not (Test-Path -LiteralPath $Path)) { Write-Output "no such file: $Path"; exit 2 }
if ($Path -match '[+^%~(){}\[\]]') { Write-Output 'the path has a character the typing step cannot send'; exit 2 }
$chrome = @(Get-Process chrome -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
$root = [System.Windows.Automation.AutomationElement]::RootElement
$isDialog = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ClassNameProperty, '#32770')
function Find-Dialog {
  $tops = $root.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)
  foreach ($w in $tops) {
    if ($chrome -notcontains $w.Current.ProcessId) { continue }
    if ($w.Current.ClassName -eq '#32770') { return $w }
    $d = $w.FindFirst([System.Windows.Automation.TreeScope]::Children, $isDialog)
    if ($d) { return $d }
  }
  return $null
}
$dlg = $null
$until = (Get-Date).AddSeconds($WaitSeconds)
while (-not $dlg -and (Get-Date) -lt $until) { $dlg = Find-Dialog; if (-not $dlg) { Start-Sleep -Milliseconds 400 } }
if (-not $dlg) { Write-Output 'no Open window found'; exit 1 }
Write-Output ("found: '" + $dlg.Current.Name + "'")
$byId = { param($id) $dlg.FindFirst([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::AutomationIdProperty, $id))) }
$cancelIt = { $b = & $byId '2'; if ($b) { try { $b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke() } catch { if ([Fg]::GetForegroundWindow() -eq [IntPtr]$dlg.Current.NativeWindowHandle) { [System.Windows.Forms.SendKeys]::SendWait('{ESC}') } } } }
if ($Cancel) { & $cancelIt; Write-Output 'cancelled'; exit 0 }
$edit = & $byId '1148'
if (-not $edit) { & $cancelIt; Write-Output 'no file name box; cancelled'; exit 1 }
$inner = $edit.FindFirst([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)))
if (-not $inner) { $inner = $edit.FindFirst([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ClassNameProperty, 'Edit'))) }
if ($inner) { $edit = $inner }
# Windows sometimes describes this window's parts as plain panes (no focus call, no value to read): then the box's
# text is its name, and the box already has the keyboard when the window opens.
$held = { $v = $null; try { $v = $edit.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value } catch {}; if ($null -eq $v) { $v = $edit.Current.Name }; $v }
$h = [IntPtr]$dlg.Current.NativeWindowHandle
[void][Fg]::SetForegroundWindow($h)
Start-Sleep -Milliseconds 300
try { $edit.SetFocus() } catch {}
Start-Sleep -Milliseconds 300
if ([Fg]::GetForegroundWindow() -ne $h) { & $cancelIt; Write-Output 'the Open window is not in front; cancelled, nothing typed'; exit 1 }
if (-not $edit.Current.HasKeyboardFocus) { & $cancelIt; Write-Output 'the file name box does not have the keyboard; cancelled, nothing typed'; exit 1 }
[System.Windows.Forms.SendKeys]::SendWait('^a')
[System.Windows.Forms.SendKeys]::SendWait($Path)
Start-Sleep -Milliseconds 500
$now = & $held
Write-Output ("box now holds: " + $now)
if ($now -ne $Path) { & $cancelIt; Write-Output 'the box does not hold the path; cancelled'; exit 1 }
if ([Fg]::GetForegroundWindow() -ne $h) { & $cancelIt; Write-Output 'the Open window lost the front; cancelled'; exit 1 }
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
Start-Sleep -Milliseconds 900
if (Find-Dialog) { Write-Output 'the Open window is still there' } else { Write-Output 'path typed and Enter pressed; the window closed' }
