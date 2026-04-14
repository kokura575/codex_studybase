$port = 8000
$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object {
    $_.IPAddress -notlike '127.*' -and
    $_.IPAddress -notlike '169.254.*' -and
    $_.PrefixOrigin -ne 'WellKnown'
  } |
  Select-Object -First 1 -ExpandProperty IPAddress
)

if (-not $ip) {
  $ip = "PCのIPを取得できませんでした"
}

Write-Host ""
Write-Host "Open on this PC   : http://localhost:$port"
Write-Host "Open on smartphone: http://$ip`:$port"
Write-Host "PCとスマホを同じWi-Fiに接続してください。"
Write-Host ""

python -m http.server $port --bind 0.0.0.0
