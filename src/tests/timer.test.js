import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { Timer } from "../js/timer.js";

describe("Timer", () => {
	let timer;
	let onComplete;
	let onTick;

	beforeEach(() => {
		vi.useFakeTimers();

		onComplete = vi.fn();
		onTick = vi.fn();

		timer = new Timer({
			duration: 60,
			onComplete,
			onTick,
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

		it("maintains independent timer instances", () => {
			const secondTimer = new Timer({
				duration: 120,
			});

			timer.start();

			vi.advanceTimersByTime(10000);

			expect(timer.getRemaining()).toBe(50);
			expect(secondTimer.getRemaining()).toBe(120);
			expect(secondTimer.isRunning()).toBe(false);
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
			timer.start();
			timer.start();
			timer.start();

			expect(vi.getTimerCount()).toBe(1);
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

		it("validates factional seconds", () => {
			timer.start();

			vi.advanceTimersByTime(400);

			timer.pause();
			timer.start();

			vi.advanceTimersByTime(600);

			expect(timer.getRemaining()).toBe(59);
		});

		it("completes when paused after expiration", () => {
			const startTime = Date.now();

			timer.start();

			vi.setSystemTime(startTime + 60001);

			timer.pause();

			expect(timer.getRemaining()).toBe(0);
			expect(timer.isRunning()).toBe(false);
			expect(onComplete).toHaveBeenCalledOnce();
			expect(onTick).toHaveBeenLastCalledWith(0);
			expect(vi.getTimerCount()).toBe(0);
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

			expect(timer.getRemaining()).toBe(50);
			expect(timer.isRunning()).toBe(true);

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

		it("can restart after completion and reset", () => {
			timer.start();

			vi.advanceTimersByTime(60000);

			timer.reset();
			timer.start();

			vi.advanceTimersByTime(10000);

			expect(timer.getRemaining()).toBe(50);
			expect(timer.isRunning()).toBe(true);
		});
	});

	describe("Callbacks", () => {
		it("notifies listeners of seconds remainind", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

			expect(onTick).toHaveBeenCalledWith(50);
		});

		it("notifies listeners when reset", () => {
			timer.start();

			vi.advanceTimersByTime(10000);

			timer.reset();

			expect(onTick).toHaveBeenLastCalledWith(60);
		});

		it("only notifies when displayed seconds change", () => {
			timer.start();

			vi.advanceTimersByTime(250);

			onTick.mockClear();

			vi.advanceTimersByTime(500);

			expect(onTick).not.toHaveBeenCalled();

			vi.advanceTimersByTime(250);

			expect(onTick).toHaveBeenCalledTimes(1);
			expect(onTick).toHaveBeenLastCalledWith(59);
		});
	});

	describe("Completion", () => {
		it("time remaining is equal to 0", () => {
			timer.start();

			vi.advanceTimersByTime(60000);

			expect(timer.getRemaining()).toBe(0);
			expect(timer.isRunning()).toBe(false);
		});

		it("calls onComplete exactly once", () => {
			timer.start();

			vi.advanceTimersByTime(60000);

			expect(onComplete).toHaveBeenCalledOnce();

			vi.advanceTimersByTime(10000);

			expect(onComplete).toHaveBeenCalledOnce();
			expect(vi.getTimerCount()).toBe(0);
		});

		it("does not resart after completion", () => {
			timer.start();

			vi.advanceTimersByTime(60000);

			timer.start();

			vi.advanceTimersByTime(1000);

			expect(timer.isRunning()).toBe(false);
			expect(onComplete).toHaveBeenCalledOnce();
			expect(vi.getTimerCount()).toBe(0);
		});

		it("stops before executing onComplete", () => {
			const completed = vi.fn(() => {
				expect(timer.isRunning()).toBe(false);
				expect(timer.getRemaining()).toBe(0);
				expect(vi.getTimerCount()).toBe(0);
			});

			timer = new Timer({
				duration: 1,
				onComplete: completed,
			});

			timer.start();

			vi.advanceTimersByTime(1000);

			expect(completed).toHaveBeenCalledOnce();
		});
	});
});
