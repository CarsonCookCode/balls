# Chrome's windows and tabs, for the full-quality upload route (see tools/pick-file.ps1).
#   chrome-tab.ps1                         lists every Chrome window, its state and its tabs (* = the one in front)
#   chrome-tab.ps1 -State Normal           restores Chrome's windows (Minimized puts them away again)
#   chrome-tab.ps1 -Select "Channel content - YouTube Studio"    brings the tab whose title starts so to the front
# Why: Studio's "Select files" only opens the Open window when its tab is the visible one in a window that is not minimised.
param([string]$Select = '', [string]$State = '')
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$root = [System.Windows.Automation.AutomationElement]::RootElement
$chrome = @(Get-Process chrome -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
$isTab = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TabItem)
$tops = $root.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)
foreach ($w in $tops) {
  if ($chrome -notcontains $w.Current.ProcessId -or $w.Current.ClassName -ne 'Chrome_WidgetWin_1') { continue }
  $p = $w.GetCurrentPattern([System.Windows.Automation.WindowPattern]::Pattern)
  Write-Output ("window (" + $p.Current.WindowVisualState + "): " + $w.Current.Name)
  if ($State) { $p.SetWindowVisualState([System.Windows.Automation.WindowVisualState]::$State) }
  $tabs = $w.FindAll([System.Windows.Automation.TreeScope]::Descendants, $isTab)
  foreach ($t in $tabs) {
    $sel = $false
    try { $sel = $t.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Current.IsSelected } catch {}
    Write-Output ("  " + $(if ($sel) { '*' } else { ' ' }) + " " + $t.Current.Name)
    if ($Select -and $t.Current.Name.StartsWith($Select)) {
      $t.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select()
      Write-Output ("    brought to the front: " + $t.Current.Name)
    }
  }
}
