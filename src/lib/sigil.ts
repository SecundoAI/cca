export const TINCTURES = {
	or: { hex: '#f0c647', oklch: 'oklch(84.1% 0.147 90.2)', name: 'Or', type: 'metal' },
	argent: { hex: '#e8e0d0', oklch: 'oklch(90.9% 0.023 84.6)', name: 'Argent', type: 'metal' },
	gules: { hex: '#c2302e', oklch: 'oklch(53.9% 0.183 26.5)', name: 'Gules', type: 'colour' },
	azure: { hex: '#2b5ea7', oklch: 'oklch(48.6% 0.130 257.8)', name: 'Azure', type: 'colour' },
	sable: { hex: '#2c2418', oklch: 'oklch(26.6% 0.024 77.5)', name: 'Sable', type: 'colour' },
	vert: { hex: '#2a7a3a', oklch: 'oklch(51.5% 0.125 147.3)', name: 'Vert', type: 'colour' },
	purpure: { hex: '#7b3174', oklch: 'oklch(44.2% 0.134 331.4)', name: 'Purpure', type: 'colour' }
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
	0: 'simple',
	1: 'simple',
	2: 'simple',
	3: 'complex',
	4: 'complex',
	5: 'moderate',
	6: 'complex',
	7: 'simple',
	8: 'moderate',
	9: 'moderate',
	10: 'complex',
	11: 'complex',
	12: 'simple',
	13: 'moderate',
	14: 'complex',
	15: 'simple'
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
			const spread = 8 + p1 * 14;
			const curl = 10 + p2 * 20;
			const len = 15 + p3 * 20;
			path = `M ${cx},${cy + len * 0.5} 
              Q ${cx - spread},${cy - curl} ${cx - spread * 0.3},${cy - len}
              L ${cx},${cy - len * 0.6}
              L ${cx + spread * 0.3},${cy - len}
              Q ${cx + spread},${cy - curl} ${cx},${cy + len * 0.5} Z`;
			break;
		}
		case 1: {
			const w = 10 + p1 * 15;
			const h = 12 + p2 * 18;
			const pinch = 2 + p3 * 8;
			path = `M ${cx},${cy - h}
              Q ${cx - w},${cy - h * 0.3} ${cx - w},${cy}
              Q ${cx - w},${cy + h * 0.5} ${cx - pinch},${cy + h * 0.6}
              L ${cx},${cy + h * 0.3}
              L ${cx + pinch},${cy + h * 0.6}
              Q ${cx + w},${cy + h * 0.5} ${cx + w},${cy}
              Q ${cx + w},${cy - h * 0.3} ${cx},${cy - h} Z`;
			break;
		}
		case 2: {
			const w = 12 + p1 * 14;
			const h = 15 + p2 * 18;
			const segs = 2 + Math.floor(p3 * 4);
			path = `M ${cx - w},${cy + h * 0.2}
              Q ${cx - w},${cy - h} ${cx},${cy - h}
              Q ${cx + w},${cy - h} ${cx + w},${cy + h * 0.2} Z`;
			for (let i = 1; i < segs; i++) {
				const t = i / segs;
				const sy = cy - h + t * h * 1.2;
				const sw = w * (1 - t * 0.3);
				path += ` M ${cx - sw},${sy} Q ${cx},${sy - 3 + p4 * 6} ${cx + sw},${sy}`;
			}
			break;
		}
		case 3: {
			const len = 14 + p1 * 16;
			const curve = 8 + p2 * 12;
			const bulb = 3 + p3 * 3;
			const angle = p4 * Math.PI * 0.3;
			path = `M ${cx},${cy}
              Q ${cx - curve},${cy - len * 0.5} ${cx - len * Math.cos(angle)},${cy - len}
              M ${cx},${cy}
              Q ${cx + curve},${cy - len * 0.5} ${cx + len * Math.cos(angle)},${cy - len}
              M ${cx},${cy} L ${cx},${cy + len * 0.6}`;
			path += ` M ${cx - len * Math.cos(angle) + bulb},${cy - len}
                A ${bulb},${bulb} 0 1,1 ${cx - len * Math.cos(angle) - bulb},${cy - len}
                A ${bulb},${bulb} 0 1,1 ${cx - len * Math.cos(angle) + bulb},${cy - len}`;
			path += ` M ${cx + len * Math.cos(angle) + bulb},${cy - len}
                A ${bulb},${bulb} 0 1,1 ${cx + len * Math.cos(angle) - bulb},${cy - len}
                A ${bulb},${bulb} 0 1,1 ${cx + len * Math.cos(angle) + bulb},${cy - len}`;
			break;
		}
		case 4: {
			const arm = 12 + p1 * 16;
			const thick = 3.5 + p2 * 4;
			path = `M ${cx},${cy - thick}
              L ${cx - arm},${cy - arm} L ${cx - arm + thick},${cy - arm}
              L ${cx},${cy - thick * 0.5}
              L ${cx + arm - thick},${cy - arm} L ${cx + arm},${cy - arm}
              L ${cx + thick},${cy - thick * 0.2}
              L ${cx + arm},${cy + arm} L ${cx + arm - thick},${cy + arm}
              L ${cx},${cy + thick * 0.5}
              L ${cx - arm + thick},${cy + arm} L ${cx - arm},${cy + arm}
              L ${cx - thick},${cy + thick * 0.2} Z`;
			break;
		}
		case 5: {
			const r = 10 + p1 * 15;
			const rings = 2 + Math.floor(p2 * 4);
			for (let i = 0; i < rings; i++) {
				const ri = r * (1 - i * 0.25);
				if (ri <= 0) break;
				path += `M ${cx + ri},${cy} A ${ri},${ri} 0 1,1 ${cx - ri},${cy} A ${ri},${ri} 0 1,1 ${cx + ri},${cy} `;
			}
			const spiralSteps = 20;
			path += `M ${cx + r * 0.1},${cy}`;
			for (let i = 1; i <= spiralSteps; i++) {
				const t = i / spiralSteps;
				const a = t * Math.PI * (3 + p3 * 3);
				const sr = r * 0.1 + t * r * 0.8;
				path += ` L ${cx + Math.cos(a) * sr},${cy + Math.sin(a) * sr}`;
			}
			break;
		}
		case 6: {
			const arms = 4 + Math.floor(p1 * 5);
			const len = 14 + p2 * 16;
			const joint = 0.4 + p3 * 0.3;
			const jWidth = 4 + p4 * 5;
			for (let i = 0; i < arms; i++) {
				const a = (i / arms) * Math.PI * 2 - Math.PI / 2;
				const mx = cx + Math.cos(a) * len * joint;
				const my = cy + Math.sin(a) * len * joint;
				const ex = cx + Math.cos(a) * len;
				const ey = cy + Math.sin(a) * len;
				const px = mx + Math.cos(a + Math.PI / 2) * jWidth;
				const py = my + Math.sin(a + Math.PI / 2) * jWidth;
				const px2 = mx + Math.cos(a - Math.PI / 2) * jWidth;
				const py2 = my + Math.sin(a - Math.PI / 2) * jWidth;
				path += `M ${cx},${cy} L ${px},${py} L ${ex},${ey} L ${px2},${py2} Z `;
			}
			break;
		}
		case 7: {
			const w = 20 + p1 * 10;
			const h = 4 + p2 * 8;
			const freq = 2 + Math.floor(p3 * 4);
			const amp = 3 + p4 * 8;
			path = `M ${cx - w},${cy - h}`;
			for (let i = 0; i <= freq * 2; i++) {
				const x = cx - w + (i / (freq * 2)) * w * 2;
				const y = cy - h + Math.sin(i * Math.PI) * amp;
				path += ` L ${x},${y}`;
			}
			path += ` L ${cx + w},${cy + h}`;
			for (let i = freq * 2; i >= 0; i--) {
				const x = cx - w + (i / (freq * 2)) * w * 2;
				const y = cy + h + Math.sin(i * Math.PI) * amp;
				path += ` L ${x},${y}`;
			}
			path += ' Z';
			break;
		}
		case 8: {
			const bw = 10 + p1 * 10;
			const bh = 6 + p2 * 8;
			const legs = 3 + Math.floor(p3 * 3);
			const legLen = 8 + p4 * 12;
			path = `M ${cx + bw},${cy} A ${bw},${bh} 0 1,1 ${cx - bw},${cy} A ${bw},${bh} 0 1,1 ${cx + bw},${cy}`;
			for (let i = 0; i < legs; i++) {
				const t = (i + 0.5) / legs;
				const lx = cx - bw + t * bw * 2;
				const angle = 0.3 + p5 * 0.6;
				path += ` M ${lx},${cy + bh * 0.7} L ${lx - legLen * Math.sin(angle)},${cy + bh + legLen * Math.cos(angle)}`;
				path += ` M ${lx},${cy - bh * 0.7} L ${lx - legLen * Math.sin(angle)},${cy - bh - legLen * Math.cos(angle)}`;
			}
			path += ` M ${cx + bw},${cy} Q ${cx + bw + 12},${cy - 10} ${cx + bw + 8},${cy - 16}`;
			path += ` M ${cx - bw},${cy} Q ${cx - bw - 12},${cy - 10} ${cx - bw - 8},${cy - 16}`;
			break;
		}
		case 9: {
			const len = 18 + p1 * 14;
			const w = 5 + p2 * 8;
			const tailSegs = 3 + Math.floor(p3 * 3);
			path = `M ${cx},${cy - len}
              Q ${cx + w},${cy - len * 0.5} ${cx + w * 0.8},${cy}
              Q ${cx + w * 0.6},${cy + len * 0.3} ${cx},${cy + len}
              Q ${cx - w * 0.6},${cy + len * 0.3} ${cx - w * 0.8},${cy}
              Q ${cx - w},${cy - len * 0.5} ${cx},${cy - len} Z`;
			for (let i = 1; i < tailSegs; i++) {
				const ty = cy + (i / tailSegs) * len * 0.8;
				const tw = w * (1 - i * 0.15);
				path += ` M ${cx - tw},${ty} Q ${cx},${ty + 3} ${cx + tw},${ty}`;
			}
			break;
		}
		case 10: {
			const count = 3 + Math.floor(p1 * 5);
			const spread = 5 + p2 * 7;
			for (let i = 0; i < count; i++) {
				const a = (i / count) * Math.PI * 2;
				const d = spread * (0.5 + (i % 2) * 0.5);
				const bx = cx + Math.cos(a) * d;
				const by = cy + Math.sin(a) * d;
				const br = 4 + p3 * 4 - i * 0.5;
				if (br > 1) {
					path += `M ${bx + br},${by} A ${br},${br} 0 1,1 ${bx - br},${by} A ${br},${br} 0 1,1 ${bx + br},${by} `;
				}
			}
			break;
		}
		case 11: {
			const turns = 1.5 + p1 * 2.5;
			const maxR = 10 + p2 * 12;
			const steps = 40;
			path = `M ${cx},${cy}`;
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const a = t * turns * Math.PI * 2;
				const r = t * maxR;
				path += ` L ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
			}
			path += ` M ${cx},${cy}`;
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const a = -t * turns * Math.PI * 2;
				const r = t * maxR;
				path += ` L ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
			}
			break;
		}
		case 12: {
			const w = 14 + p1 * 12;
			const h = 10 + p2 * 12;
			const points = 3 + Math.floor(p3 * 4);
			const bandH = 4 + p4 * 4;
			path = `M ${cx - w},${cy + bandH} L ${cx - w},${cy}`;
			for (let i = 0; i < points; i++) {
				const t = i / points;
				const px = cx - w + t * w * 2;
				const pw = (w * 2) / points;
				path += ` Q ${px + pw * 0.25},${cy - h} ${px + pw * 0.5},${cy}`;
				path += ` Q ${px + pw * 0.75},${cy + h * 0.3} ${px + pw},${cy}`;
			}
			path += ` L ${cx + w},${cy + bandH} Z`;
			break;
		}
		case 13: {
			const trunk = 16 + p1 * 14;
			const branches = 2 + Math.floor(p2 * 3);
			const spread = 6 + p3 * 14;
			const thick = 1.5 + p4 * 2.5;
			path = `M ${cx - thick},${cy + trunk * 0.4} L ${cx - thick * 0.5},${cy - trunk * 0.5}
              L ${cx + thick * 0.5},${cy - trunk * 0.5} L ${cx + thick},${cy + trunk * 0.4} Z`;
			for (let i = 0; i < branches; i++) {
				const by = cy - trunk * 0.1 - (i / branches) * trunk * 0.5;
				const bLen = spread * (1 - i * 0.2);
				path += ` M ${cx},${by} Q ${cx - bLen * 0.5},${by - bLen * 0.7} ${cx - bLen},${by - bLen * 0.3}`;
				path += ` M ${cx},${by} Q ${cx + bLen * 0.5},${by - bLen * 0.7} ${cx + bLen},${by - bLen * 0.3}`;
			}
			break;
		}
		case 14: {
			const maxR = 14 + p1 * 14;
			const chambers = 4 + Math.floor(p2 * 5);
			for (let i = 0; i < chambers; i++) {
				const t = i / chambers;
				const r = maxR * (1 - t * 0.7);
				const a = t * Math.PI * 1.8;
				const ccx = cx + Math.cos(a) * t * maxR * 0.3;
				const ccy = cy + Math.sin(a) * t * maxR * 0.3;
				if (r > 2) {
					path += `M ${ccx + r},${ccy} A ${r},${r * (0.7 + p3 * 0.3)} 0 1,1 ${ccx - r},${ccy} A ${r},${r * (0.7 + p3 * 0.3)} 0 1,1 ${ccx + r},${ccy} `;
				}
			}
			break;
		}
		case 15: {
			const h = 18 + p1 * 14;
			const fw = 10 + p2 * 10;
			const prong = 6 + p3 * 10;
			const thick = 1.5 + p4 * 2.5;
			path = `M ${cx - thick},${cy + h * 0.4} L ${cx - thick},${cy - h * 0.2}
              L ${cx + thick},${cy - h * 0.2} L ${cx + thick},${cy + h * 0.4} Z`;
			path += ` M ${cx - thick},${cy - h * 0.2} L ${cx},${cy - h * 0.2 - prong} L ${cx + thick},${cy - h * 0.2}`;
			path += ` M ${cx - thick},${cy - h * 0.15}
                Q ${cx - fw},${cy - h * 0.3} ${cx - fw},${cy - h * 0.2 - prong * 0.8}
                L ${cx - fw + thick * 2},${cy - h * 0.2 - prong * 0.8}
                Q ${cx - fw + thick * 2},${cy - h * 0.2} ${cx - thick},${cy - h * 0.1}`;
			path += ` M ${cx + thick},${cy - h * 0.15}
                Q ${cx + fw},${cy - h * 0.3} ${cx + fw},${cy - h * 0.2 - prong * 0.8}
                L ${cx + fw - thick * 2},${cy - h * 0.2 - prong * 0.8}
                Q ${cx + fw - thick * 2},${cy - h * 0.2} ${cx + thick},${cy - h * 0.1}`;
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
	for (let i = 0; i < 32; i++) bytes[i] = 0xaa;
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
