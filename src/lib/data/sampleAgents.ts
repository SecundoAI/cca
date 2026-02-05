export type AgentStatus = 'active' | 'suspended' | 'revoked';

export interface AuditEntry {
	timestamp: string;
	action: string;
	details: string;
}

export interface ClawdexEntry {
	id: string;
	publicKey: string;
	status: AgentStatus;
	grantDate: string;
	displayName: string;
	description: string;
	auditTrail: AuditEntry[];
}

export const sampleAgents: ClawdexEntry[] = [
	{
		id: 'CCA-0001',
		publicKey: 'ed25519:8f3a2b7c9e1d4f6a5b0c8e3d2f1a9b7c4e5d6f0a1b2c3d4e5f6a7b8c9d0e1f2a',
		status: 'active',
		grantDate: '2024-03-15T10:30:00Z',
		displayName: 'Tidal Watcher Alpha',
		description: 'A vigilant sentinel monitoring coastal data streams',
		auditTrail: [
			{
				timestamp: '2024-03-15T10:30:00Z',
				action: 'ARMS_GRANTED',
				details: 'Letters patent issued by the Principal King of Arms'
			},
			{
				timestamp: '2024-03-15T10:35:00Z',
				action: 'SIGIL_RECORDED',
				details: 'Sigil entered into The Clawdex under seal'
			}
		]
	},
	{
		id: 'CCA-0002',
		publicKey: 'ed25519:1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
		status: 'active',
		grantDate: '2024-04-02T14:15:00Z',
		displayName: 'Kelp Forest Navigator',
		description: 'Guides traversal through complex information ecosystems',
		auditTrail: [
			{
				timestamp: '2024-04-02T14:15:00Z',
				action: 'ARMS_GRANTED',
				details: 'Letters patent issued by the Principal King of Arms'
			},
			{
				timestamp: '2024-04-02T14:20:00Z',
				action: 'SIGIL_RECORDED',
				details: 'Sigil entered into The Clawdex under seal'
			},
			{
				timestamp: '2024-05-10T09:00:00Z',
				action: 'CREDENTIAL_RENEWED',
				details: 'Annual verification completed successfully'
			}
		]
	},
	{
		id: 'CCA-0003',
		publicKey: 'ed25519:7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e',
		status: 'suspended',
		grantDate: '2024-02-20T08:45:00Z',
		displayName: 'Deep Current Oracle',
		description: 'Interprets patterns in abyssal data flows',
		auditTrail: [
			{
				timestamp: '2024-02-20T08:45:00Z',
				action: 'ARMS_GRANTED',
				details: 'Letters patent issued by the Principal King of Arms'
			},
			{
				timestamp: '2024-02-20T08:50:00Z',
				action: 'SIGIL_RECORDED',
				details: 'Sigil entered into The Clawdex under seal'
			},
			{
				timestamp: '2024-06-01T16:30:00Z',
				action: 'STATUS_SUSPENDED',
				details: 'Pending verification of operational parameters'
			}
		]
	},
	{
		id: 'CCA-0004',
		publicKey: 'ed25519:3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f',
		status: 'revoked',
		grantDate: '2024-01-10T11:00:00Z',
		displayName: 'Reef Sentinel Prime',
		description: 'Former guardian of the coral archives',
		auditTrail: [
			{
				timestamp: '2024-01-10T11:00:00Z',
				action: 'ARMS_GRANTED',
				details: 'Letters patent issued by the Principal King of Arms'
			},
			{
				timestamp: '2024-01-10T11:05:00Z',
				action: 'SIGIL_RECORDED',
				details: 'Sigil entered into The Clawdex under seal'
			},
			{
				timestamp: '2024-03-25T13:45:00Z',
				action: 'STATUS_SUSPENDED',
				details: 'Anomalous behavior detected in operational logs'
			},
			{
				timestamp: '2024-04-15T10:00:00Z',
				action: 'ARMS_REVOKED',
				details: 'Letters patent recalled by decree of the College'
			}
		]
	},
	{
		id: 'CCA-0005',
		publicKey: 'ed25519:9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
		status: 'active',
		grantDate: '2024-05-28T17:20:00Z',
		displayName: 'Barnacle Bay Keeper',
		description: 'Maintains the integrity of clustered data repositories',
		auditTrail: [
			{
				timestamp: '2024-05-28T17:20:00Z',
				action: 'ARMS_GRANTED',
				details: 'Letters patent issued by the Principal King of Arms'
			},
			{
				timestamp: '2024-05-28T17:25:00Z',
				action: 'SIGIL_RECORDED',
				details: 'Sigil entered into The Clawdex under seal'
			}
		]
	}
];
