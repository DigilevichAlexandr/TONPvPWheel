$base = "http://localhost:3001/api/v1"
$passed = 0
$failed = 0

function Assert($name, $scriptBlock) {
  try {
    $r = & $scriptBlock
    Write-Host "[OK] $name"
    $script:passed++
    return $r
  } catch {
    Write-Host "[FAIL] $name - $($_.Exception.Message)"
    $script:failed++
    return $null
  }
}

Assert "health" { Invoke-RestMethod "$base/health" }
Assert "config" { Invoke-RestMethod "$base/config" }
Assert "wheel/current" { Invoke-RestMethod "$base/wheel/current" }
Assert "wheel/history" { Invoke-RestMethod "$base/wheel/history" }
Assert "game-modes" { Invoke-RestMethod "$base/game-modes" }
Assert "shop/items" { Invoke-RestMethod "$base/shop/items" }

$auth = Assert "auth/test" {
  Invoke-RestMethod "$base/auth/test" -Method POST -ContentType "application/json" -Body '{"guestId":"e2e_tester"}'
}

if (-not $auth) { Write-Host "`nStopped: no auth token"; exit 1 }

$token = $auth.accessToken
$h = @{ Authorization = "Bearer $token" }

Assert "users/me" { Invoke-RestMethod "$base/users/me" -Headers $h }
$balBefore = Assert "balance" { Invoke-RestMethod "$base/balance" -Headers $h }
Assert "wheel/bet" {
  Invoke-RestMethod "$base/wheel/bet" -Method POST -Headers $h -ContentType "application/json" -Body '{"amount":0.5,"currency":"TON"}'
}
$balAfter = Assert "balance after bet" { Invoke-RestMethod "$base/balance" -Headers $h }
$round = Assert "wheel/current sectors" { Invoke-RestMethod "$base/wheel/current" }
Assert "test-refill" { Invoke-RestMethod "$base/balance/test-refill" -Method POST -Headers $h }
Assert "referrals/link" { Invoke-RestMethod "$base/referrals/link" -Headers $h }

if ($balBefore -and $balAfter) {
  $diff = $balBefore.ton - $balAfter.ton
  if ($diff -ge 0.49) { Write-Host "[OK] balance decreased by $diff TON" } else { Write-Host "[WARN] expected ~0.5 TON debit, got $diff" }
}
if ($round -and $round.sectors.Count -gt 0) { Write-Host "[OK] player on wheel: $($round.sectors.Count) sector(s)" }

Write-Host "`n--- Result: $passed passed, $failed failed ---"
exit $failed
