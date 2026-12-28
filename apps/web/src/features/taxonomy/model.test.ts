import { describe, expect, it } from 'vitest';
import { mergeTaxonomyOptions } from './model';

describe('mergeTaxonomyOptions', () => {
	it('keeps attached archived options visible without duplicating active ones', () => {
		const merged = mergeTaxonomyOptions(
			[
				{ id: 'c1', name: 'News', status: 'active' },
				{ id: 'c2', name: 'Press', status: 'active' }
			],
			[
				{ id: 'c2', name: 'Press', status: 'active' },
				{ id: 'c3', name: 'Legacy', status: 'archived' }
			]
		);

		expect(merged).toEqual([
			{ id: 'c1', name: 'News', archived: false },
			{ id: 'c2', name: 'Press', archived: false },
			{ id: 'c3', name: 'Legacy', archived: true }
		]);
	});
});
