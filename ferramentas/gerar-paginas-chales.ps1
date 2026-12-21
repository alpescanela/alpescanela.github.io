# Gera /chales/<slug>/index.html a partir de ferramentas/modelo-chale.html
# e dos títulos/descrições de SEO em /content/chales/<slug>.json.
# Rode de novo só se mudar o modelo ou o SEO de um chalé:
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-paginas-chales.ps1
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$tpl = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'modelo-chale.html'), $utf8)
function Esc([string]$s) { return $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;') }
foreach ($slug in 'family', 'loft-white', 'loft-wood') {
  $c = [IO.File]::ReadAllText((Join-Path $root "content\chales\$slug.json"), $utf8) | ConvertFrom-Json
  $img = if ($c.imagemCapa) { $c.imagemCapa } else { '/assets/img/samambaias-xaxim-mata.jpg' }
  $og = 'https://alpescanela.pages.dev/' + $img.TrimStart('/')   # endereço completo: a prévia do link no WhatsApp exige
  $img = '../../' + $img.TrimStart('/')
  $html = $tpl.Replace('{{SLUG}}', $slug).Replace('{{NOME}}', (Esc $c.nome)).Replace('{{TITLE}}', (Esc $c.seo.titulo)).Replace('{{DESC}}', (Esc $c.seo.descricao)).Replace('{{OGIMG}}', $og).Replace('{{IMG}}', $img)
  $dir = Join-Path $root "chales\$slug"
  New-Item -ItemType Directory -Force $dir | Out-Null
  [IO.File]::WriteAllText((Join-Path $dir 'index.html'), $html, $utf8)
  "gerado: chales/$slug/index.html"
}
