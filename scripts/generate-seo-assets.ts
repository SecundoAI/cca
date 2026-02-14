import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { generateSigilFromKey, type SigilData } from '../src/lib/sigil';

const SEED = 'College of Crustaceous Arms';
const FAVICON_VIEWBOX = '14 4 72 92';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const staticDir = resolve(projectRoot, 'static');
const ccaLogoComponentPath = resolve(projectRoot, 'src/lib/components/CCALogo.svelte');

function renderChargeLayers(data: SigilData) {
	if (data.chargeCount === 1) {
		return `<path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.5" stroke-linejoin="round" clip-path="url(#sigil-clip)"/>`;
	}

	if (data.chargeCount === 2) {
		return `<g clip-path="url(#sigil-clip)"><g transform="translate(-10, 0) scale(0.7)" transform-origin="50 50"><path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.8" stroke-linejoin="round"/></g><g transform="translate(10, 0) scale(0.7)" transform-origin="50 50"><path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.8" stroke-linejoin="round"/></g></g>`;
	}

	return `<g clip-path="url(#sigil-clip)"><g transform="translate(0, -8) scale(0.6)" transform-origin="50 50"><path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.8" stroke-linejoin="round"/></g><g transform="translate(-8, 8) scale(0.6)" transform-origin="50 50"><path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.8" stroke-linejoin="round"/></g><g transform="translate(8, 8) scale(0.6)" transform-origin="50 50"><path d="${data.chargePath}" fill="${data.chargeColor}" fill-rule="evenodd" stroke="${data.chargeStroke}" stroke-width="1.8" stroke-linejoin="round"/></g></g>`;
}

function renderSigilCore(data: SigilData) {
	const bordure = data.hasSecondary
		? `<path d="${data.shieldPath}" fill="none" stroke="${data.chargeStroke}" stroke-width="${3 + (data.secondaryType % 4) * 1.5}" clip-path="url(#sigil-clip)" opacity="0.5"/>`
		: '';

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Deterministic sigil for College of Crustaceous Arms"><defs><clipPath id="sigil-clip"><path d="${data.shieldPath}"/></clipPath></defs><path d="${data.shieldPath}" fill="${data.tincture1.hex}" clip-path="url(#sigil-clip)"/>${data.divisionPath ? `<path d="${data.divisionPath}" fill="${data.tincture2.hex}" clip-path="url(#sigil-clip)"/>` : ''}${bordure}${renderChargeLayers(data)}<path d="${data.shieldPath}" fill="none" stroke="#1a1614" stroke-width="2" clip-path="url(#sigil-clip)"/><path d="${data.shieldPath}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></svg>`;
}

function renderFaviconSvg(data: SigilData) {
	return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="${FAVICON_VIEWBOX}" role="img" aria-label="College of Crustaceous Arms arms">${renderSigilCore(data).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
}

function renderTransparentSigilSvg(data: SigilData) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FAVICON_VIEWBOX}" role="img" aria-label="College of Crustaceous Arms arms">${renderSigilCore(data).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
}

async function getOgLogoMarkup() {
	const logoSource = await readFile(ccaLogoComponentPath, 'utf8');
	const matches = [...logoSource.matchAll(/<span class="([^"]+)">([^<]+)<\/span>/g)].map(
		([, className, text]) => ({ className, text })
	);

	if (matches.length < 3) {
		throw new Error('Could not parse CCALogo.svelte wordmark spans for OG generation');
	}

	const wordmarkSpans = matches
		.slice(-3)
		.map(({ className, text }) => `<span class="${className}">${text}</span>`)
		.join(' ');

	return `<span class="logo-wordmark" aria-label="College of Crustaceous Arms">${wordmarkSpans}</span>`;
}

function renderOgHtml(logoMarkup: string) {
	return `<!doctype html><html><head><meta charset="utf-8"/><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/><link href="https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap" rel="stylesheet"/><style>html,body{margin:0;width:100%;height:100%}body{display:grid;place-items:center;background:radial-gradient(120% 80% at 20% 0%,#2d3a3d 0%,#1f2526 45%,#1f2526 100%)}.frame{position:relative;width:1200px;height:630px;display:grid;place-items:center;overflow:hidden}.frame::before{content:'';position:absolute;inset:0;background-image:linear-gradient(transparent 95%,rgba(255,255,255,.04) 96%),linear-gradient(90deg,transparent 95%,rgba(255,255,255,.04) 96%);background-size:28px 28px;opacity:.08}.logo-wordmark{position:relative;font-family:'Cormorant Infant',ui-serif,Georgia,serif;font-size:116px;line-height:.95;letter-spacing:-.03em;color:#fff;text-align:center;white-space:nowrap;text-wrap:balance}.font-semibold{font-weight:600}.font-light{font-weight:300}.italic{font-style:italic}</style></head><body><div class="frame">${logoMarkup}</div></body></html>`;
}

async function main() {
	await mkdir(staticDir, { recursive: true });
	const sigil = await generateSigilFromKey(SEED);
	const logoMarkup = await getOgLogoMarkup();

	await writeFile(resolve(staticDir, 'favicon.svg'), renderFaviconSvg(sigil), 'utf8');

	const browser = await chromium.launch();

	const faviconPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
	await faviconPage.setContent(
		`<!doctype html><html><head><meta charset="utf-8"/><style>html,body{margin:0;width:100%;height:100%;background:transparent}svg{display:block;width:100%;height:100%}</style></head><body>${renderTransparentSigilSvg(sigil)}</body></html>`
	);
	await faviconPage.screenshot({
		path: resolve(staticDir, 'favicon.png'),
		omitBackground: true
	});
	await faviconPage.close();

	const applePage = await browser.newPage({ viewport: { width: 180, height: 180 } });
	await applePage.setContent(
		`<!doctype html><html><head><meta charset="utf-8"/><style>html,body{margin:0;width:100%;height:100%;background:transparent}svg{display:block;width:100%;height:100%}</style></head><body>${renderTransparentSigilSvg(sigil)}</body></html>`
	);
	await applePage.screenshot({
		path: resolve(staticDir, 'apple-touch-icon.png'),
		omitBackground: true
	});
	await applePage.close();

	const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	await ogPage.setContent(renderOgHtml(logoMarkup));
	await ogPage.screenshot({ path: resolve(staticDir, 'og-image.png') });
	await ogPage.close();

	await browser.close();
}

await main();
