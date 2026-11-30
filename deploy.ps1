# One-shot Netlify deploy for the Daksha website (no questions asked).
# Usage:  .\deploy.ps1            (first run creates the site, later runs just redeploy)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$cli = 'netlify-cli@23.13.0'
$name = 'dakshacivilsprep'

if (-not (Test-Path '.netlify\state.json')) {
    Write-Host "Creating Netlify site '$name'..." -ForegroundColor Cyan
    & npx.cmd -y $cli sites:create --name $name --account-slug raghav-forester --disable-linking
    if ($LASTEXITCODE -ne 0) {
        $name = 'daksha-civils-prep'
        Write-Host "Name taken, trying '$name'..." -ForegroundColor Yellow
        & npx.cmd -y $cli sites:create --name $name --account-slug raghav-forester --disable-linking
    }
    & npx.cmd -y $cli link --name $name
}

Write-Host "Deploying..." -ForegroundColor Cyan
& npx.cmd -y $cli deploy --prod --dir . --message "Deploy from deploy.ps1"
