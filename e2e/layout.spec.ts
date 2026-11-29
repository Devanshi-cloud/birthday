import { expect, test, type Page } from "@playwright/test";

/**
 * Pemeriksaan layout di ukuran layar wajib: tidak ada horizontal scroll
 * dan tombol sentuh minimal ±44px. Tangkapan layar disimpan untuk ditinjau.
 */
const SIZES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
  { width: 1366, height: 625 },
  { width: 844, height: 390 },
];

function seedState(state: Record<string, unknown>) {
  return JSON.stringify({
    version: 2,
    stage: "world",
    finaleStep: "curtain",
    completedQuizzes: [],
    foundPhotos: [],
    archeryComplete: false,
    letterRead: false,
    tutorialDone: false,
    soundOn: false,
    easyMode: false,
    ...state,
  });
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

async function smallButtons(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("button"))
      .filter((b) => b.offsetParent !== null)
      .map((b) => ({ text: b.innerText.trim() || b.getAttribute("aria-label"), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.width < 43 || r.height < 43))
      .map(({ text, r }) => `${text} ${Math.round(r.width)}x${Math.round(r.height)}`),
  );
}

test.describe("layout responsif", () => {
  test.skip(({ isMobile }) => isMobile, "ukuran diatur manual");

  for (const size of SIZES) {
    test(`${size.width}x${size.height}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(size);
      const tag = `${size.width}x${size.height}`;
      const shot = (name: string) => page.screenshot({ path: `test-results/screens/${tag}-${name}.png` });

      await page.goto("/");
      await page.waitForTimeout(400);
      await noHorizontalScroll(page);
      await shot("1-intro");
      await page.getByRole("button", { name: "Follow the waves" }).click();
      await page.waitForTimeout(2200);
      await shot("2-gate");
      await page.getByTestId("start-story").click();
      await page.getByTestId("story-next").click();
      await shot("3-story");
      await noHorizontalScroll(page);

      for (const [label, state] of [
        ["4-code", { stage: "code" }],
        ["5-welcome", { stage: "welcome" }],
        ["6-world", { stage: "world" }],
        ["7-world-memory", { stage: "world", tutorialDone: true, completedQuizzes: ["distance", "multiplication"], foundPhotos: ["photo-1"], archeryComplete: true }],
        ["8-finale", { stage: "finale", finaleStep: "wish", completedQuizzes: ["distance", "multiplication"], foundPhotos: ["photo-1", "photo-2", "photo-3", "photo-4", "photo-5", "photo-6"], archeryComplete: true, letterRead: true }],
        ["9-final", { stage: "finale", finaleStep: "done", completedQuizzes: ["distance", "multiplication"], foundPhotos: ["photo-1", "photo-2", "photo-3", "photo-4", "photo-5", "photo-6"], archeryComplete: true, letterRead: true }],
      ] as const) {
        await page.evaluate((v) => localStorage.setItem("lemorin-progress", v), seedState(state));
        await page.reload();
        await page.getByTestId("resume-continue").click();
        await page.waitForTimeout(label === "9-final" ? 7500 : 1600);
        await noHorizontalScroll(page);
        const small = await smallButtons(page);
        expect(small, `tombol kecil di ${label}`).toEqual([]);
        await shot(label);
      }

      // Surat di layar kecil: bisa di-scroll sampai tanda tangan, tombol tetap terlihat.
      await page.getByTestId("final-letter").click();
      const close = page.getByTestId("letter-close");
      await expect(close).toBeInViewport();
      await page.getByText(/Yours, forever/).scrollIntoViewIfNeeded();
      await expect(page.getByText(/Yours, forever/)).toBeInViewport();
      await expect(close).toBeInViewport();
      await shot("10-letter");
    });
  }
});
