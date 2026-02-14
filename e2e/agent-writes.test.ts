import { expect, test } from '@playwright/test';

import { buildAgent, clearDatabase, seedAgent } from './convex-utils';

test.beforeEach(async () => {
	await clearDatabase();
});

test('rejects duplicate CCA numbers at write time', async () => {
	await seedAgent(buildAgent({ ccaNumber: 77, name: 'First claimant' }));

	await expect(
		seedAgent(
			buildAgent({
				ccaNumber: 77,
				name: 'Second claimant',
				publicKey: 'test-key-77-b'
			})
		)
	).rejects.toThrow('CCA-77 is already registered');
});
