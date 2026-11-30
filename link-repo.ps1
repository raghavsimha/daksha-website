# One-time: connect the Netlify site to the GitHub repo so every push (including
# PDF uploads from /admin) redeploys the site automatically.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$cli = 'netlify-cli@23.13.0'
$siteId = '725b20b6-2d04-4090-8694-08df1c420329'

$body = @{
  site_id = $siteId
  body    = @{
    repo = @{
      provider          = 'github'
      id                = 1477235257
      repo_path         = 'raghavsimha/daksha-website'
      repo_url          = 'https://github.com/raghavsimha/daksha-website'
      repo_branch       = 'main'
      allowed_branches  = @('main')
      installation_id   = 187313307
      public_repo       = $true
      dir               = '.'
      cmd               = ''
    }
  }
} | ConvertTo-Json -Depth 6 -Compress

# Windows PowerShell 5.1 strips bare double quotes from native-exe args; escape them.
$arg = $body -replace '"', '\"'
Write-Host 'Linking Netlify site to raghavsimha/daksha-website...' -ForegroundColor Cyan
& npx.cmd -y $cli api updateSite --data $arg | Out-File -Encoding utf8 .netlify\link-result.json
Write-Host 'Reading back the build settings...' -ForegroundColor Cyan
& npx.cmd -y $cli api getSite --data ('{\"site_id\":\"' + $siteId + '\"}') | Out-File -Encoding utf8 .netlify\site.json
Write-Host 'Done. Results saved in .netlify\site.json' -ForegroundColor Green
