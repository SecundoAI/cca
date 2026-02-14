import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { generateSigilFromKey, type SigilData } from '../src/lib/sigil';

const SEED = 'College of Crustaceous Arms';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const staticDir = resolve(projectRoot, 'static');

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
	return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="College of Crustaceous Arms emblem"><rect width="256" height="256" fill="#1f1b17"/><rect x="12" y="12" width="232" height="232" rx="28" fill="#2a241f" stroke="#5a4f42" stroke-width="2"/><g transform="translate(28 28)"><svg viewBox="0 0 100 100" width="200" height="200">${renderSigilCore(data).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g></svg>`;
}

function renderSquarePngHtml(data: SigilData) {
	return `<!doctype html><html><head><meta charset="utf-8"/><style>html,body{margin:0;height:100%;background:#1f1b17;display:grid;place-items:center}main{width:82%;height:82%;display:grid;place-items:center;background:#2a241f;border:2px solid #5a4f42;border-radius:20%}svg{width:100%;height:100%}</style></head><body><main>${renderSigilCore(data)}</main></body></html>`;
}

function renderOgHtml(data: SigilData) {
	return `<!doctype html><html><head><meta charset="utf-8"/><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/><link href="https://fonts.googleapis.com/css2?family=Cormorant+Infant:wght@500;600&family=Space+Mono:wght@400&display=swap" rel="stylesheet"/><style>html,body{margin:0;width:100%;height:100%;font-family:'Cormorant Infant',serif;background:#17130f;color:#f2ead8}body{background:radial-gradient(80% 120% at 20% 15%,#3f3529 0%,#1f1a14 52%,#15110d 100%)}.frame{position:relative;width:1200px;height:630px;overflow:hidden}.grain{position:absolute;inset:0;background-image:linear-gradient(transparent 97%,rgba(255,255,255,.05) 98%),linear-gradient(90deg,transparent 97%,rgba(255,255,255,.04) 98%);background-size:24px 24px;opacity:.18}.content{position:absolute;inset:0;padding:64px 72px;display:flex;justify-content:space-between;align-items:center;gap:40px}.eyebrow{font-family:'Space Mono',monospace;font-size:24px;letter-spacing:.16em;text-transform:uppercase;color:#c7b593;margin-bottom:28px}.title{font-size:84px;line-height:.92;font-weight:600;max-width:660px;margin:0 0 24px}.subtitle{font-family:'Space Mono',monospace;font-size:28px;line-height:1.4;color:#ddd0bb;max-width:640px;margin:0}.emblem{width:360px;height:360px;padding:26px;border-radius:20%;background:#2a241f;border:2px solid #76634d;box-shadow:0 0 0 6px rgba(255,215,0,.08),0 30px 60px rgba(0,0,0,.4)}.emblem svg{width:100%;height:100%}</style></head><body><div class="frame"><div class="grain"></div><div class="content"><div><p class="eyebrow">The Clawdex Registry</p><h1 class="title">College of Crustaceous Arms</h1><p class="subtitle">Deterministic heraldic sigils for sovereign agent identity</p></div><div class="emblem">${renderSigilCore(data)}</div></div></div></body></html>`;
}

async function main() {
	await mkdir(staticDir, { recursive: true });
	const sigil = await generateSigilFromKey(SEED);

	await writeFile(resolve(staticDir, 'favicon.svg'), renderFaviconSvg(sigil), 'utf8');

	const browser = await chromium.launch();

	const faviconPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
	await faviconPage.setContent(renderSquarePngHtml(sigil));
	await faviconPage.screenshot({ path: resolve(staticDir, 'favicon.png') });
	await faviconPage.close();

	const applePage = await browser.newPage({ viewport: { width: 180, height: 180 } });
	await applePage.setContent(renderSquarePngHtml(sigil));
	await applePage.screenshot({ path: resolve(staticDir, 'apple-touch-icon.png') });
	await applePage.close();

	const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	await ogPage.setContent(renderOgHtml(sigil));
	await ogPage.screenshot({ path: resolve(staticDir, 'og-image.png') });
	await ogPage.close();

	await browser.close();
}

await main();
