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
	}) {
		if (!Number.isFinite(duration) || duration <= 0) {
			throw new RangeError("Duration must be a positive finite number");
		}

		this.#duration = duration;
		this.#onTick = onTick;
		this.#onComplete = onComplete;
		this.#remainingMs = duration * 1000;
	}

	start() {
		if (this.#intervalId || this.isRunning()) {
			return;
		}

		this.#running = true;
		this.#endTime = Date.now() + this.#remainingMs;

		this.#intervalId = setInterval(() => {
			this.#tick();
		}, 250);
	}

	pause() {
		if (!this.#intervalId) {
			return;
		}

		this.reset({ paused: true });
	}

	reset(options = {}) {
		this.#clearInterval();
		this.#running = false;

		if (options.paused) {
			this.#remainingMs = this.#calculateRemaining();
			return;
		}

		if (options.completed) {
			this.#endTime = null;
			return;
		}

		this.#remainingMs = this.#duration * 1000;
		this.#lastDisplayedSecond = null;
		this.#endTime = null;
	}

	getRemaining() {
		return Math.ceil(this.#calculateRemaining() / 1000);
	}

	isRunning() {
		return this.#running;
	}

	#tick() {
		if (!this.isRunning()) {
			return;
		}

		this.#remainingMs = this.#calculateRemaining();
		const remainingSeconds = this.getRemaining();
		const completed = this.#remainingMs === 0;

		if (this.remainingSeconds != this.#lastDisplayedSecond) {
			this.#lastDisplayedSecond = this.remainingSeconds;
			this.#onTick(remainingSeconds);
		}

		if (completed) {
			this.reset({ completed: true });
			this.#onComplete();
		}
	}

	#clearInterval() {
		if (!this.#intervalId) {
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
}
