export class Timer {
	#duration;
	#remainingMs;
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
		if (this.#intervalId) {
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

        this.#running = false;
		this.#remainingMs = this.#calculateRemaining();
		this.#clearInterval();
	}

	reset() {
		this.#remainingMs = this.#duration * 1000;
		this.#endTime = null;
		this.#running = false;
		this.#clearInterval();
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

        this.#onTick(remainingSeconds);

		if (completed) {
			this.#clearInterval();
			this.#running = false;
			this.#endTime = null;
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