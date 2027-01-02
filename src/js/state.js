export class AppState {
	static MODES = Object.freeze({
		FOCUS: 'focus',
		SHORT_BREAK: 'shortBreak',
		LONG_BREAK: 'longBreak',
	});

	static STATUSES = Object.freeze({
		IDLE: 'idle',
		RUNNING: 'running',
		PAUSED: 'paused',
		COMPLETED: 'completed',
	});

	static DURATIONS = Object.freeze({
		focus: 25 * 60,
		shortBreak: 5 * 60,
		longBreak: 15 * 60,
	});

	#state;
	#listeners = new Set();

	constructor() {
		this.#state = {
			mode: AppState.MODES.FOCUS,
			status: AppState.STATUSES.IDLE,
			remainingSeconds: AppState.DURATIONS.focus,
			completedSessions: 0,
			sessionsUntilLongBreak: 4,
		};
	}

	getState() {
		return { ...this.#state };
	}

	setMode(mode) {
		if (!Object.values(AppState.MODES).includes(mode)) {
			throw new RangeError('Invalid Mode');
		}

		if (this.#state.mode === mode) return;

		this.#update({
			mode,
			status: AppState.STATUSES.IDLE,
			remainingSeconds: AppState.DURATIONS[mode],
		});
	}

	setStatus(status) {
		if (!Object.values(AppState.STATUSES).includes(status)) {
			throw new RangeError('Invalid Status');
		}

		if (this.#state.status === status) return;

		this.#update({ status });
	}

	setRemaining(seconds) {
		if (!Number.isInteger(seconds)) {
			throw new Error('Invalid number');
		}

		if (this.#state.remainingSeconds === seconds) return;

		this.#update({ remainingSeconds: seconds });
	}

	incrementSessions() {
		// TODO
	}

	resetSessions() {
		// TODO
	}

	subscribe(listener) {
		if (typeof listener !== 'function') {
			throw new TypeError('Parameter needs to be a function');
		}

		if (listener.length < 1) {
			throw Error('Parameter required');
		}

		if (this.#listeners.has(listener)) return;

		this.#listeners.add(listener);

		return () => {
			this.#listeners.delete(listener);
		};
	}

	#update(patch) {
		if (!patch) return;

		const patchKeys = Object.keys(patch);
		const hasChanged = patchKeys.some((key) => this.#state[key] !== patch[key]);

		if (!hasChanged) return;

		patchKeys.forEach((key) => {
			if (this.#state[key] !== patch[key]) return;
			this.#state[key] = patch[key];
		});
	}

	#notify() {
		if (this.#listeners.size() < 1) return;

		for (const listener of this.#listeners) {
			listener(this.getState());
		}
	}
}
