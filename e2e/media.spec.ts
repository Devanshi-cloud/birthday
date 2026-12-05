import { expect, test } from "@playwright/test";

test.describe("audio", () => {
  test("AudioContext activates after the first tap, and Devanshi's song is available in the sound card", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // Catat setiap AudioContext yang dibuat aplikasi.
    await page.addInitScript(() => {
      const Orig = window.AudioContext;
      if (typeof Orig !== "function") return; // mis. WebKit Playwright di Windows: tanpa Web Audio
      const list: AudioContext[] = [];
      (window as unknown as { __ctxs: AudioContext[] }).__ctxs = list;
      window.AudioContext = class extends Orig {
        constructor(opts?: AudioContextOptions) {
          super(opts);
          list.push(this);
        }
      };
    });
    await page.goto("/");

    const hasWebAudio = await page.evaluate(() => typeof window.AudioContext === "function");
    // Sebelum interaksi: belum ada AudioContext (tanpa autoplay).
    if (hasWebAudio) {
      expect(await page.evaluate(() => (window as unknown as { __ctxs: AudioContext[] }).__ctxs.length)).toBe(0);
    }

    await page.getByRole("button", { name: "Follow the waves" }).tap().catch(() =>
      page.getByRole("button", { name: "Follow the waves" }).click(),
    );
    if (hasWebAudio) {
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { __ctxs: AudioContext[] }).__ctxs[0]?.state))
        .toBe("running");
    } else {
      test.info().annotations.push({ type: "catatan", description: "Browser ini tanpa Web Audio; hanya dicek tidak crash." });
    }

    // The local song stays loaded as the sound card closes.
    await page.getByTestId("sound-card-toggle").click();
    await expect(page.getByText("Song from Devanshi", { exact: true })).toBeVisible();
    await expect(page.locator('audio[src="/audio/devanshi-song.mp3"]')).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator('audio[src="/audio/devanshi-song.mp3"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});

test.describe("foto", () => {
  test("foto asli tampil cepat di album, tidak tertahan di ilustrasi pengganti", async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem("__seeded")) return;
      sessionStorage.setItem("__seeded", "1");
      localStorage.setItem(
        "lemorin-progress",
        JSON.stringify({
          version: 2,
          stage: "world",
          finaleStep: "curtain",
          completedQuizzes: ["distance", "multiplication"],
          foundPhotos: ["photo-1", "photo-2", "photo-3", "photo-4", "photo-5", "photo-6"],
          archeryComplete: true,
          letterRead: false,
          tutorialDone: true,
          soundOn: false,
          easyMode: false,
        }),
      );
    });
    await page.goto("/");
    await page.getByTestId("resume-continue").click();
    await page.getByTestId("open-album").click();
    for (const path of ["prashant-childhood.jpeg", "prashant-portrait.jpeg", "shared-coffee.jpeg", "devanshi-mirror.png", "devanshi-car-selfie.jpeg", "devanshi-baby-collage.jpeg"]) {
      const img = page.locator(`[role=dialog] img[src$="/images/photos/${path}"]`).first();
      await expect(img).toHaveClass(/opacity-100/, { timeout: 2000 });
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
  });
});
