import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { Timer } from "../js/timer.js";

describe("Timer", () => {
	let timer;

	beforeEach(() => {
		vi.useFakeTimers();

		timer = new Timer({
			duration: 60,
		});
	});

	afterEach(() => {
		vi.clearAllTimers();
		vi.useRealTimers();
	});

	describe("Initialization", () => {
		it("initializes with the correct duration", () => {
			expect(timer.getRemaining()).toBe(60);
		});

		it("initializes in a stopped state", () => {
			expect(timer.isRunning()).toBe(false);
		});

		it("rejects negative durations", () => {
			expect(() => {
				new Timer({ duration: -10 });
			}).toThrow(RangeError);
		});
	});

	describe("Start", () => {
		it("changes the running state", () => {
			timer.start();

			expect(timer.isRunning()).toBe(true);
		});

		it("counts down correctly", () => {
			timer.start();

			vi.advanceTimersByTime(5000);

			expect(timer.getRemaining()).toBe(55);
		});

        it("only allows one interval to be running", () => {
            timer.start();

            vi.advanceTimersByTime(30000);

            expect(timer.getRemaining()).toBe(30);

            timer.start();

            expect(timer.getRemaining()).toBe(30);
        });
	});

	describe("Pause", () => {
		it("preserves the remaining time", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

			timer.pause();

			vi.advanceTimersByTime(5000);

			expect(timer.getRemaining()).toBe(50);
			expect(timer.isRunning()).toBe(false);
		});
	});

	describe("Resume", () => {
		it("resumes from remaining time", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

			timer.pause();

			expect(timer.getRemaining()).toBe(50);
			expect(timer.isRunning()).toBe(false);

			timer.start();

			vi.advanceTimersByTime(10000);

			expect(timer.getRemaining()).toBe(40);
			expect(timer.isRunning()).toBe(true);
		});
	});

    describe("Reset", () => {
		it("resets while timer is running", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

			timer.reset();

			expect(timer.getRemaining()).toBe(60);
			expect(timer.isRunning()).toBe(false);
		});

        it("resets while timer is paused", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

            timer.pause();

            expect(timer.getRemaining()).toBe(50);
			expect(timer.isRunning()).toBe(false);

			timer.reset();

			expect(timer.getRemaining()).toBe(60);
			expect(timer.isRunning()).toBe(false);
		});
	});
});
