import { describe, it, expect, vi } from 'vitest';
import { AppState } from '../js/state';

describe('AppState', () => {
	const state = new AppState();

	describe('Initialization', () => {
		it('initializes in the correct state', () => {
			expect(state.getState().mode).toBe('focus');
			expect(state.getState().status).toBe('idle');
			expect(state.getState().remainingSeconds).toEqual(1500);
			expect(state.getState().completedSessions).toEqual(0);
			expect(state.getState().sessionsUntilLongBreak).toEqual(4);
		});
	});
});
