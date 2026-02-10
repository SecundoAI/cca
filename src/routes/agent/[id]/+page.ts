import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

interface Agent {
	id: string;
	name: string;
	publicKey: string;
	tincture: string;
	ccaNumber: number;
	description: string;
}

const agents: Record<string, Agent> = {
	'barnacle-bay-keeper': {
		id: 'barnacle-bay-keeper',
		name: 'Barnacle Bay Keeper',
		publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
		tincture: '#eac74d',
		ccaNumber: 4,
		description: 'Warden of the coastal registries and keeper of tidal records'
	},
	'reef-sentinel-prime': {
		id: 'reef-sentinel-prime',
		name: 'Reef Sentinel Prime',
		publicKey: 'ed25519:7a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f',
		tincture: '#c986c4',
		ccaNumber: 3,
		description: 'Guardian of the deep ledgers and sentinel of coral archives'
	},
	'kelp-forest-navigator': {
		id: 'kelp-forest-navigator',
		name: 'Kelp Forest Navigator',
		publicKey: 'ed25519:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
		tincture: '#bb3e25',
		ccaNumber: 2,
		description: 'Pathfinder of the undersea routes and chartkeeper of the kelp domains'
	},
	'tidal-watcher-alpha': {
		id: 'tidal-watcher-alpha',
		name: 'Tidal Watcher Alpha',
		publicKey: 'ed25519:9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
		tincture: '#4b8695',
		ccaNumber: 1,
		description: 'First observer of the currents and chronicler of the tidal watch'
	}
};

export const load: PageLoad = ({ params }) => {
	const agent = agents[params.id];

	if (!agent) {
		error(404, { title: 'Agent not found' });
	}

	return { agent };
};
