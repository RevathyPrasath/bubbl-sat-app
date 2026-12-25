#!/usr/bin/env node
// Injects PWA meta tags into dist/index.html and copies public/ to dist/
const fs = require('fs')
const path = require('path')

const distDir = path.join(__dirname, '..', 'dist')
const publicDir = path.join(__dirname, '..', 'public')
const indexPath = path.join(distDir, 'index.html')

// Copy everything from public/ into dist/
if (fs.existsSync(publicDir)) {
  for (const file of fs.readdirSync(publicDir)) {
    fs.copyFileSync(path.join(publicDir, file), path.join(distDir, file))
    console.log(`Copied public/${file} → dist/${file}`)
  }
}

// Inject PWA tags before </head>
const pwaHead = `
  <!-- PWA -->
  <link rel="manifest" href="/manifest.json" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Bubbl" />
  <link rel="apple-touch-icon" href="/assets/icon.png" />`

let html = fs.readFileSync(indexPath, 'utf8')

// Fix viewport: interactive-widget=resizes-visual prevents the layout
// viewport from shrinking when the mobile keyboard opens.
html = html.replace(
  /content="width=device-width, initial-scale=1, shrink-to-fit=no"/,
  'content="width=device-width, initial-scale=1, shrink-to-fit=no, interactive-widget=resizes-visual"'
)
console.log('Updated viewport meta for mobile keyboard handling')

if (html.includes('rel="manifest"')) {
  console.log('PWA tags already present, skipping patch.')
} else {
  html = html.replace('</head>', pwaHead + '\n</head>')
  console.log('Injected PWA meta tags into dist/index.html')
}

fs.writeFileSync(indexPath, html)
