export const TINCTURES = {
	or: {
		hex: '#f0c647',
		accent: '#f0c647',
		oklch: 'oklch(84.1% 0.147 90.2)',
		name: 'Or',
		type: 'metal'
	},
	argent: {
		hex: '#e8e0d0',
		accent: '#e8e0d0',
		oklch: 'oklch(90.9% 0.023 84.6)',
		name: 'Argent',
		type: 'metal'
	},
	gules: {
		hex: '#c2302e',
		accent: '#e05252',
		oklch: 'oklch(53.9% 0.183 26.5)',
		name: 'Gules',
		type: 'colour'
	},
	azure: {
		hex: '#2b5ea7',
		accent: '#5b9bd5',
		oklch: 'oklch(48.6% 0.130 257.8)',
		name: 'Azure',
		type: 'colour'
	},
	sable: {
		hex: '#2c2418',
		accent: '#a08060',
		oklch: 'oklch(26.6% 0.024 77.5)',
		name: 'Sable',
		type: 'colour'
	},
	vert: {
		hex: '#2a7a3a',
		accent: '#4db866',
		oklch: 'oklch(51.5% 0.125 147.3)',
		name: 'Vert',
		type: 'colour'
	},
	purpure: {
		hex: '#7b3174',
		accent: '#b86db0',
		oklch: 'oklch(44.2% 0.134 331.4)',
		name: 'Purpure',
		type: 'colour'
	}
} as const;

export type TinctureKey = keyof typeof TINCTURES;

const TINCTURE_KEYS = Object.keys(TINCTURES) as TinctureKey[];
const METALS = TINCTURE_KEYS.filter((k) => TINCTURES[k].type === 'metal');
const COLOURS = TINCTURE_KEYS.filter((k) => TINCTURES[k].type === 'colour');

export const DIVISIONS = [
	'solid',
	'per-pale',
	'per-fess',
	'per-bend',
	'per-chevron',
	'quarterly',
	'per-saltire',
	'barry-wavy'
] as const;

export type Division = (typeof DIVISIONS)[number];

export const CHARGE_NAMES = [
	'claw rampant',
	'chelae displayed',
	'carapace',
	'antenna cross',
	'pincer saltire',
	'shell roundel',
	'arthropod star',
	'wave bar',
	'crab passant',
	'lobster couchant',
	'barnacle cluster',
	'tide spiral',
	'sea-crown',
	'coral branch',
	'nautilus',
	'trident fork'
] as const;

export const CHARGE_COMPLEXITY: Record<number, 'simple' | 'moderate' | 'complex'> = {
	0: 'moderate',
	1: 'moderate',
	2: 'simple',
	3: 'simple',
	4: 'simple',
	5: 'moderate',
	6: 'complex',
	7: 'simple',
	8: 'simple',
	9: 'simple',
	10: 'moderate',
	11: 'moderate',
	12: 'moderate',
	13: 'simple',
	14: 'complex',
	15: 'moderate'
};

export const CHARGE_MAX_COUNT: Record<string, number> = { simple: 3, moderate: 2, complex: 1 };

const SHIELD_BOUNDS = [
	{ cx: 50, cy: 50, scale: 1.0 },
	{ cx: 50, cy: 50, scale: 1.0 },
	{ cx: 50, cy: 48, scale: 0.85 },
	{ cx: 50, cy: 50, scale: 1.0 },
	{ cx: 50, cy: 50, scale: 1.0 },
	{ cx: 50, cy: 50, scale: 0.85 },
	{ cx: 50, cy: 50, scale: 0.7 },
	{ cx: 50, cy: 50, scale: 0.7 }
];

export async function sha256(str: string): Promise<Uint8Array> {
	const buf = new TextEncoder().encode(str);
	const hash = await crypto.subtle.digest('SHA-256', buf);
	return new Uint8Array(hash);
}

export function sha256FromHex(hex: string): Uint8Array {
	const bytes = new Uint8Array(hex.length / 2);
	for (let i = 0; i < bytes.length; i++) {
		bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
	}
	return bytes;
}

function bitsFrom(bytes: Uint8Array, offset: number, count: number): number {
	let val = 0;
	for (let i = 0; i < count; i++) {
		const byteIdx = Math.floor((offset + i) / 8);
		const bitIdx = 7 - ((offset + i) % 8);
		val = (val << 1) | ((bytes[byteIdx] >> bitIdx) & 1);
	}
	return val;
}

function floatFrom(bytes: Uint8Array, offset: number, bits: number): number {
	return bitsFrom(bytes, offset, bits) / ((1 << bits) - 1);
}

function pickTinctures(bytes: Uint8Array, offset: number): [TinctureKey, TinctureKey] {
	const idx1 = bitsFrom(bytes, offset, 3) % TINCTURE_KEYS.length;
	const t1 = TINCTURE_KEYS[idx1];
	const type1 = TINCTURES[t1].type;
	const opposite = type1 === 'metal' ? COLOURS : METALS;
	const idx2 = bitsFrom(bytes, offset + 3, 3) % opposite.length;
	const t2 = opposite[idx2];
	return [t1, t2];
}

function shieldPath(variant: number): string {
	const shapes = [
		'M 20,10 Q 20,5 50,5 Q 80,5 80,10 L 80,55 Q 80,80 50,95 Q 20,80 20,55 Z',
		'M 15,10 Q 15,5 50,5 Q 85,5 85,10 L 85,60 Q 85,85 50,95 Q 15,85 15,60 Z',
		'M 18,8 L 82,8 L 82,50 L 50,95 L 18,50 Z',
		'M 15,8 Q 15,5 20,5 L 80,5 Q 85,5 85,8 L 85,65 Q 85,88 50,95 Q 15,88 15,65 Z',
		'M 15,5 L 85,5 L 85,60 Q 85,85 50,95 Q 15,85 15,60 Z',
		'M 50,5 Q 85,5 85,50 Q 85,95 50,95 Q 15,95 15,50 Q 15,5 50,5 Z',
		'M 50,5 L 85,50 L 50,95 L 15,50 Z',
		'M 50,2 Q 90,30 90,50 Q 90,70 50,98 Q 10,70 10,50 Q 10,30 50,2 Z'
	];
	return shapes[variant % shapes.length];
}

interface ChargeResult {
	path: string;
	chargeIdx: number;
}

function generateCharge(bytes: Uint8Array, offset: number, cx: number, cy: number): ChargeResult {
	const chargeType = bitsFrom(bytes, offset, 4);
	const p1 = floatFrom(bytes, offset + 4, 6);
	const p2 = floatFrom(bytes, offset + 10, 6);
	const p3 = floatFrom(bytes, offset + 16, 5);
	const p4 = floatFrom(bytes, offset + 21, 5);
	const p5 = floatFrom(bytes, offset + 26, 4);

	let path = '';

	switch (chargeType % 16) {
		case 0: {
			const armW = 5 + p1 * 5;
			const armH = 18 + p2 * 10;
			const spread = 8 + p3 * 8;
			const tipW = 3 + p4 * 4;
			path =
				`M ${cx},${cy + armH * 0.3} ` +
				`L ${cx - spread - armW},${cy - armH} ` +
				`L ${cx - spread + tipW},${cy - armH} ` +
				`L ${cx},${cy - armH * 0.15} ` +
				`L ${cx + spread - tipW},${cy - armH} ` +
				`L ${cx + spread + armW},${cy - armH} Z`;
			break;
		}
		case 1: {
			const spread = 12 + p1 * 13;
			const depth = 14 + p2 * 11;
			const thick = 5 + p3 * 5;
			const top = cy - depth * 0.4;
			const bot = cy + depth * 0.6;
			const mid = top + thick * 1.2;
			path =
				`M ${cx},${top} ` +
				`L ${cx + spread},${bot} ` +
				`L ${cx + spread - thick},${bot} ` +
				`L ${cx},${mid} ` +
				`L ${cx - spread + thick},${bot} ` +
				`L ${cx - spread},${bot} Z`;
			break;
		}
		case 2: {
			const w = 14 + p1 * 12;
			const h = 12 + p2 * 14;
			const flat = 2 + p3 * 6;
			path =
				`M ${cx - w},${cy + flat} ` +
				`L ${cx - w},${cy} ` +
				`A ${w},${h} 0 0,1 ${cx + w},${cy} ` +
				`L ${cx + w},${cy + flat} Z`;
			break;
		}
		case 3: {
			const armW = 4 + p1 * 4;
			const armL = 12 + p2 * 14;
			path =
				`M ${cx - armW},${cy - armL} L ${cx + armW},${cy - armL} ` +
				`L ${cx + armW},${cy - armW} L ${cx + armL},${cy - armW} ` +
				`L ${cx + armL},${cy + armW} L ${cx + armW},${cy + armW} ` +
				`L ${cx + armW},${cy + armL} L ${cx - armW},${cy + armL} ` +
				`L ${cx - armW},${cy + armW} L ${cx - armL},${cy + armW} ` +
				`L ${cx - armL},${cy - armW} L ${cx - armW},${cy - armW} Z`;
			break;
		}
		case 4: {
			const arm = 14 + p1 * 12;
			const thick = 3 + p2 * 4;
			const cos45 = Math.SQRT1_2;
			const dx = cos45 * thick;
			const ax = cos45 * arm;
			path =
				`M ${cx},${cy - dx * 2} ` +
				`L ${cx + ax - dx},${cy - ax - dx} L ${cx + ax + dx},${cy - ax + dx} ` +
				`L ${cx + dx * 2},${cy} ` +
				`L ${cx + ax + dx},${cy + ax - dx} L ${cx + ax - dx},${cy + ax + dx} ` +
				`L ${cx},${cy + dx * 2} ` +
				`L ${cx - ax + dx},${cy + ax + dx} L ${cx - ax - dx},${cy + ax - dx} ` +
				`L ${cx - dx * 2},${cy} ` +
				`L ${cx - ax - dx},${cy - ax + dx} L ${cx - ax + dx},${cy - ax - dx} Z`;
			break;
		}
		case 5: {
			const outerR = 16 + p1 * 8;
			const ringW = 4 + p2 * 3;
			const gap = 3 + p3 * 2;
			const r1o = outerR;
			const r1i = r1o - ringW;
			path +=
				`M ${cx + r1o},${cy} A ${r1o},${r1o} 0 1,1 ${cx - r1o},${cy} A ${r1o},${r1o} 0 1,1 ${cx + r1o},${cy} ` +
				`M ${cx + r1i},${cy} A ${r1i},${r1i} 0 1,0 ${cx - r1i},${cy} A ${r1i},${r1i} 0 1,0 ${cx + r1i},${cy} `;
			const r2o = r1i - gap;
			const r2i = r2o - ringW;
			if (r2i >= 2) {
				path +=
					`M ${cx + r2o},${cy} A ${r2o},${r2o} 0 1,1 ${cx - r2o},${cy} A ${r2o},${r2o} 0 1,1 ${cx + r2o},${cy} ` +
					`M ${cx + r2i},${cy} A ${r2i},${r2i} 0 1,0 ${cx - r2i},${cy} A ${r2i},${r2i} 0 1,0 ${cx + r2i},${cy} `;
			} else if (r2o >= 2) {
				path += `M ${cx + r2o},${cy} A ${r2o},${r2o} 0 1,1 ${cx - r2o},${cy} A ${r2o},${r2o} 0 1,1 ${cx + r2o},${cy} `;
			}
			break;
		}
		case 6: {
			const points = 5 + Math.floor(p1 * 4);
			const outerR = 14 + p2 * 12;
			const innerR = outerR * (0.3 + p3 * 0.2);
			path = 'M ';
			for (let i = 0; i < points * 2; i++) {
				const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
				const r = i % 2 === 0 ? outerR : innerR;
				const px = cx + Math.cos(a) * r;
				const py = cy + Math.sin(a) * r;
				path += i === 0 ? `${px},${py} ` : `L ${px},${py} `;
			}
			path += 'Z';
			break;
		}
		case 7: {
			const w = 20 + p1 * 8;
			const h = 5 + p2 * 6;
			const waves = 2 + Math.floor(p3 * 3);
			const amp = 2 + p4 * 5;
			const steps = waves * 8;
			path = `M ${cx - w},${cy + h}`;
			for (let i = 0; i <= steps; i++) {
				const x = cx - w + (i / steps) * w * 2;
				const y = cy - h + Math.sin((i / steps) * waves * Math.PI * 2) * amp;
				path += ` L ${x},${y}`;
			}
			path += ` L ${cx + w},${cy + h}`;
			for (let i = steps; i >= 0; i--) {
				const x = cx - w + (i / steps) * w * 2;
				const y = cy + h + Math.sin((i / steps) * waves * Math.PI * 2) * amp;
				path += ` L ${x},${y}`;
			}
			path += ' Z';
			break;
		}
		case 8: {
			const sides = 6 + Math.floor(p1 * 3);
			const r = 14 + p2 * 12;
			path = 'M ';
			for (let i = 0; i < sides; i++) {
				const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
				const px = cx + Math.cos(a) * r;
				const py = cy + Math.sin(a) * r;
				path += i === 0 ? `${px},${py} ` : `L ${px},${py} `;
			}
			path += 'Z';
			break;
		}
		case 9: {
			const hw = 8 + p1 * 8;
			const hh = 16 + p2 * 12;
			path =
				`M ${cx},${cy - hh} ` +
				`L ${cx + hw},${cy} ` +
				`L ${cx},${cy + hh} ` +
				`L ${cx - hw},${cy} Z`;
			break;
		}
		case 10: {
			const r = 5 + p1 * 5;
			const spread = 6 + p2 * 6;
			const topY = cy - spread * 0.6;
			const botY = cy + spread * 0.4;
			path =
				`M ${cx - spread + r},${botY} A ${r},${r} 0 1,1 ${cx - spread - r},${botY} A ${r},${r} 0 1,1 ${cx - spread + r},${botY} ` +
				`M ${cx + spread + r},${botY} A ${r},${r} 0 1,1 ${cx + spread - r},${botY} A ${r},${r} 0 1,1 ${cx + spread + r},${botY} ` +
				`M ${cx + r},${topY} A ${r},${r} 0 1,1 ${cx - r},${topY} A ${r},${r} 0 1,1 ${cx + r},${topY} `;
			break;
		}
		case 11: {
			const turns = 1.2 + p1 * 1.0;
			const maxR = 14 + p2 * 10;
			const ribbonW = 6 + p3 * 4;
			const steps = 60;
			path = `M ${cx + ribbonW * 0.5},${cy}`;
			for (let i = 1; i <= steps; i++) {
				const t = i / steps;
				const a = t * turns * Math.PI * 2;
				const r = t * maxR + ribbonW * 0.5;
				path += ` L ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
			}
			for (let i = steps; i >= 0; i--) {
				const t = i / steps;
				const a = t * turns * Math.PI * 2;
				const r = Math.max(1, t * maxR - ribbonW * 0.5);
				path += ` L ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
			}
			path += ' Z';
			break;
		}
		case 12: {
			const w = 14 + p1 * 10;
			const baseH = 6 + p2 * 6;
			const points = 3 + Math.floor(p3 * 3);
			const pointH = 10 + p4 * 10;
			path = `M ${cx - w},${cy + baseH}`;
			path += ` L ${cx - w},${cy}`;
			for (let i = 0; i < points; i++) {
				const lx = cx - w + ((i * 2 + 0.5) / (points * 2)) * w * 2;
				const rx = cx - w + ((i * 2 + 1.5) / (points * 2)) * w * 2;
				const mx = (lx + rx) / 2;
				path += ` L ${lx},${cy} L ${mx},${cy - pointH} L ${rx},${cy}`;
			}
			path += ` L ${cx + w},${cy} L ${cx + w},${cy + baseH} Z`;
			break;
		}
		case 13: {
			const armLen = 14 + p1 * 12;
			const armW = 5 + p2 * 3;
			const count = 3 + Math.floor(p3 * 2);
			const angleStep = (Math.PI * 2) / count;
			const coreR = Math.max(armW * 1.5, 5);
			for (let i = 0; i < count; i++) {
				const a = i * angleStep - Math.PI / 2;
				const ex = cx + Math.cos(a) * armLen;
				const ey = cy + Math.sin(a) * armLen;
				const pl = a + Math.PI / 2;
				const pr = a - Math.PI / 2;
				const sx = cx + Math.cos(a) * coreR;
				const sy = cy + Math.sin(a) * coreR;
				path +=
					`M ${sx + Math.cos(pl) * armW},${sy + Math.sin(pl) * armW} ` +
					`L ${ex + Math.cos(pl) * armW},${ey + Math.sin(pl) * armW} ` +
					`L ${ex + Math.cos(pr) * armW},${ey + Math.sin(pr) * armW} ` +
					`L ${sx + Math.cos(pr) * armW},${sy + Math.sin(pr) * armW} Z `;
			}
			path += `M ${cx + coreR},${cy} A ${coreR},${coreR} 0 1,1 ${cx - coreR},${cy} A ${coreR},${coreR} 0 1,1 ${cx + coreR},${cy} `;
			break;
		}
		case 14: {
			const maxR = 14 + p1 * 10;
			const thick = 5 + p2 * 4;
			const totalAngle = Math.PI * (1.5 + p3 * 1.0);
			const steps = 32;

			const outerPoints: string[] = [];
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const angle = t * totalAngle - Math.PI / 2;
				const r = 3 + t * maxR;
				outerPoints.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
			}

			const innerPoints: string[] = [];
			for (let i = steps; i >= 0; i--) {
				const t = i / steps;
				const angle = t * totalAngle - Math.PI / 2;
				const r = Math.max(1, 3 + t * maxR - thick * (0.5 + t * 0.5));
				innerPoints.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
			}

			path = `M ${outerPoints[0]}`;
			for (let i = 1; i < outerPoints.length; i++) {
				path += ` L ${outerPoints[i]}`;
			}
			for (const pt of innerPoints) {
				path += ` L ${pt}`;
			}
			path += ' Z';
			break;
		}
		case 15: {
			const shaftH = 20 + p1 * 10;
			const shaftW = 3 + p2 * 3;
			const prongH = 8 + p3 * 8;
			const prongSpread = 8 + p4 * 8;
			const prongW = 2 + p5 * 2;
			const top = cy - shaftH * 0.5;
			const bot = cy + shaftH * 0.5;
			path =
				`M ${cx - shaftW},${bot} L ${cx - shaftW},${top} ` +
				`L ${cx - prongSpread - prongW},${top} L ${cx - prongSpread - prongW},${top - prongH} ` +
				`L ${cx - prongSpread + prongW},${top - prongH} L ${cx - prongSpread + prongW},${top} ` +
				`L ${cx - prongW},${top} L ${cx - prongW},${top - prongH} ` +
				`L ${cx + prongW},${top - prongH} L ${cx + prongW},${top} ` +
				`L ${cx + prongSpread - prongW},${top} L ${cx + prongSpread - prongW},${top - prongH} ` +
				`L ${cx + prongSpread + prongW},${top - prongH} L ${cx + prongSpread + prongW},${top} ` +
				`L ${cx + shaftW},${top} L ${cx + shaftW},${bot} Z`;
			break;
		}
	}

	return { path, chargeIdx: chargeType % 16 };
}

function generateDivisionPath(divType: Division): string {
	switch (divType) {
		case 'per-pale':
			return `M 50,0 L 50,100 L 100,100 L 100,0 Z`;
		case 'per-fess':
			return `M 0,50 L 100,50 L 100,100 L 0,100 Z`;
		case 'per-bend':
			return `M 0,0 L 100,100 L 100,0 Z`;
		case 'per-chevron':
			return `M 0,60 L 50,35 L 100,60 L 100,100 L 0,100 Z`;
		case 'quarterly':
			return `M 0,0 L 50,0 L 50,50 L 0,50 Z M 50,50 L 100,50 L 100,100 L 50,100 Z`;
		case 'per-saltire':
			return `M 50,0 L 100,50 L 50,100 L 0,50 Z`;
		case 'barry-wavy': {
			let p = '';
			const bars = 6;
			for (let i = 0; i < bars; i += 2) {
				const y1 = (i / bars) * 100;
				const y2 = ((i + 1) / bars) * 100;
				p += `M 0,${y1}`;
				for (let x = 0; x <= 100; x += 10) {
					p += ` L ${x},${y1 + Math.sin(x * 0.1) * 4}`;
				}
				p += ` L 100,${y2}`;
				for (let x = 100; x >= 0; x -= 10) {
					p += ` L ${x},${y2 + Math.sin(x * 0.1) * 4}`;
				}
				p += ' Z ';
			}
			return p;
		}
		default:
			return '';
	}
}

export interface SigilData {
	shieldPath: string;
	divisionPath: string;
	chargePath: string;
	tincture1: { key: TinctureKey; hex: string; name: string; type: string };
	tincture2: { key: TinctureKey; hex: string; name: string; type: string };
	chargeColor: string;
	chargeStroke: string;
	accentColor: string;
	chargeCount: number;
	hasSecondary: boolean;
	secondaryType: number;
	blazon: string;
	machineBlazon: string;
}

function buildBlazon(
	division: Division,
	t1: TinctureKey,
	t2: TinctureKey,
	chargeIdx: number,
	count: number,
	hasBordure: boolean
): string {
	const divNames: Record<Division, string> = {
		solid: `${TINCTURES[t1].name}`,
		'per-pale': `Per pale ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		'per-fess': `Per fess ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		'per-bend': `Per bend ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		'per-chevron': `Per chevron ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		quarterly: `Quarterly ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		'per-saltire': `Per saltire ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`,
		'barry-wavy': `Barry wavy ${TINCTURES[t1].name} and ${TINCTURES[t2].name}`
	};

	const chargeName = CHARGE_NAMES[chargeIdx];
	const countWord = count === 1 ? 'a' : count === 2 ? 'two' : 'three';
	const plural = count > 1 ? 's' : '';
	const chargeT = TINCTURES[t1].type === 'metal' ? TINCTURES[t1].name : TINCTURES[t2].name;

	let b = divNames[division] || TINCTURES[t1].name;
	b += `, ${countWord} ${chargeName}${plural} ${chargeT}`;
	if (hasBordure) b += ', within a bordure';
	b += '.';
	return b;
}

export function getShieldPath(variant: number): string {
	return shieldPath(variant);
}

export function getDivisionPath(division: Division): string {
	return generateDivisionPath(division);
}

export function generateChargePreview(chargeType: number, cx: number, cy: number): string {
	const bytes = new Uint8Array(32);
	for (let i = 0; i < 32; i++) bytes[i] = 0x80;
	const offset = 14;
	for (let i = 0; i < 4; i++) {
		const bitPos = offset + i;
		const byteIdx = Math.floor(bitPos / 8);
		const bitIdx = 7 - (bitPos % 8);
		if ((chargeType >> (3 - i)) & 1) {
			bytes[byteIdx] |= 1 << bitIdx;
		} else {
			bytes[byteIdx] &= ~(1 << bitIdx);
		}
	}
	return generateCharge(bytes, offset, cx, cy).path;
}

export function generateSigilFromHash(hashBytes: Uint8Array): SigilData {
	const shieldVar = bitsFrom(hashBytes, 0, 3);
	const divIdx = bitsFrom(hashBytes, 3, 3);
	const division = DIVISIONS[divIdx];
	const [t1, t2] = pickTinctures(hashBytes, 6);
	const rawChargeCount = 1 + (bitsFrom(hashBytes, 12, 2) % 3);
	const chargeType = bitsFrom(hashBytes, 14, 4) % 16;
	const complexity = CHARGE_COMPLEXITY[chargeType];
	const chargeCount = Math.min(rawChargeCount, CHARGE_MAX_COUNT[complexity]);
	const sb = SHIELD_BOUNDS[shieldVar % SHIELD_BOUNDS.length];
	const chargeResult = generateCharge(hashBytes, 14, sb.cx, sb.cy);
	const hasSecondary = bitsFrom(hashBytes, 50, 1) === 1;
	const secondaryType = bitsFrom(hashBytes, 51, 3);

	const hex1 = TINCTURES[t1].hex;
	const hex2 = TINCTURES[t2].hex;
	const chargeColor = TINCTURES[t1].type === 'metal' ? hex1 : hex2;
	const chargeStroke = TINCTURES[t1].type === 'metal' ? hex2 : hex1;
	const accentColorHex =
		TINCTURES[t1].type === 'colour' ? TINCTURES[t1].accent : TINCTURES[t2].accent;

	const shield = shieldPath(shieldVar);
	const divPath = generateDivisionPath(division);

	const blazon = buildBlazon(division, t1, t2, chargeResult.chargeIdx, chargeCount, hasSecondary);
	const machineBlazon = `div:${division} t1:${t1} t2:${t2} shield:${shieldVar} charge:${chargeResult.chargeIdx} count:${chargeCount} sec:${hasSecondary ? 1 : 0}`;

	return {
		shieldPath: shield,
		divisionPath: divPath,
		chargePath: chargeResult.path,
		tincture1: { key: t1, hex: hex1, name: TINCTURES[t1].name, type: TINCTURES[t1].type },
		tincture2: { key: t2, hex: hex2, name: TINCTURES[t2].name, type: TINCTURES[t2].type },
		chargeColor,
		chargeStroke,
		accentColor: accentColorHex,
		chargeCount,
		hasSecondary,
		secondaryType,
		blazon,
		machineBlazon
	};
}

export async function generateSigilFromKey(key: string): Promise<SigilData> {
	const hashBytes = await sha256(key);
	return generateSigilFromHash(hashBytes);
}
