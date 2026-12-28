import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { authKeys, resetSessionCache, type StaffMember } from './queries';

const staffA: StaffMember = {
	id: 'staff-a',
	email: 'a@example.gov',
	displayName: 'Staff A',
	roles: ['administrator'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

const staffB: StaffMember = {
	...staffA,
	id: 'staff-b',
	email: 'b@example.gov',
	displayName: 'Staff B',
	roles: ['editor']
};

describe('resetSessionCache', () => {
	it('removes protected queries and updates auth me cache on identity switch', async () => {
		const queryClient = new QueryClient();
		queryClient.setQueryData(authKeys.me(), staffA);
		queryClient.setQueryData(['articles', 'list'], { items: ['secret'] });
		queryClient.setQueryData(['events', 'list'], { items: ['event'] });
		queryClient.setQueryData(['staff', 'list'], { items: ['staff'] });
		queryClient.setQueryData(['taxonomy', 'categories'], { items: ['cat'] });

		await resetSessionCache(queryClient, staffB);

		expect(queryClient.getQueryData(authKeys.me())).toEqual(staffB);
		expect(queryClient.getQueryData(['articles', 'list'])).toBeUndefined();
		expect(queryClient.getQueryData(['events', 'list'])).toBeUndefined();
		expect(queryClient.getQueryData(['staff', 'list'])).toBeUndefined();
		expect(queryClient.getQueryData(['taxonomy', 'categories'])).toBeUndefined();
	});

	it('clears protected queries and sets auth me to null on logout', async () => {
		const queryClient = new QueryClient();
		queryClient.setQueryData(authKeys.me(), staffA);
		queryClient.setQueryData(['articles', 'detail', '1'], { id: '1' });

		await resetSessionCache(queryClient, null);

		expect(queryClient.getQueryData(authKeys.me())).toBeNull();
		expect(queryClient.getQueryData(['articles', 'detail', '1'])).toBeUndefined();
	});
});
