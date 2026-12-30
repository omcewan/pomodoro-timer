export class Timer {
	#duration;
	#remainingMs;
	#lastDisplayedSecond = null;
	#intervalId = null;
	#endTime = null;
	#running = false;
	#onTick;
	#onComplete;

	constructor({
		duration = 25 * 60,
		onTick = () => {},
		onComplete = () => {},
	} = {}) {
		if (!Number.isFinite(duration) || duration <= 0) {
			throw new RangeError("Duration must be a positive finite number");
		}

		this.#duration = duration;
		this.#onTick = onTick;
		this.#onComplete = onComplete;
		this.#remainingMs = duration * 1000;
	}

	start() {
		if (this.isRunning() || this.#remainingMs <= 0) {
			return;
		}

		this.#running = true;
		this.#endTime = Date.now() + this.#remainingMs;

		this.#intervalId = setInterval(() => {
			this.#tick();
		}, 250);
	}

	pause() {
		if (!this.isRunning()) {
			return;
		}

		this.#remainingMs = this.#calculateRemaining();

		if (this.#remainingMs === 0) {
			this.#complete();
			return;
		}

		this.#stop();
	}

	reset() {
		this.#stop();

		this.#remainingMs = this.#duration * 1000;

		const remainingSeconds = this.#calculateRemainingSeconds(this.#remainingMs);

		this.#lastDisplayedSecond = remainingSeconds;
		this.#onTick(remainingSeconds);
	}

	getRemaining() {
		return this.#calculateRemainingSeconds(this.#calculateRemaining());
	}

	isRunning() {
		return this.#running;
	}

	#tick() {
		if (!this.isRunning()) {
			return;
		}

		this.#remainingMs = this.#calculateRemaining();
		const completed = this.#remainingMs === 0;

		if (completed) {
			this.#complete();
			return;
		}

		const remainingSeconds = this.#calculateRemainingSeconds(this.#remainingMs);

		if (remainingSeconds !== this.#lastDisplayedSecond) {
			this.#lastDisplayedSecond = remainingSeconds;
			this.#onTick(remainingSeconds);
		}
	}

	#clearInterval() {
		if (this.#intervalId === null) {
			return;
		}

		clearInterval(this.#intervalId);
		this.#intervalId = null;
	}

	#calculateRemaining() {
		if (!this.isRunning()) {
			return this.#remainingMs;
		}

		return Math.max(0, this.#endTime - Date.now());
	}

	#calculateRemainingSeconds(remainingMs) {
		return Math.ceil(remainingMs / 1000);
	}

	#stop() {
		this.#clearInterval();
		this.#running = false;
		this.#endTime = null;
	}

	#complete() {
		this.#remainingMs = 0;
		this.#stop();

		if (this.#lastDisplayedSecond !== 0) {
			this.#lastDisplayedSecond = 0;
			this.#onTick(0);
		}

		this.#onComplete();
	}
}
