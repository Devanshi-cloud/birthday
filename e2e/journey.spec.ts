import { expect, test, type Page } from "@playwright/test";

const STORAGE_KEY = "lemorin-progress";

async function seed(page: Page, state: Record<string, unknown>) {
  await page.addInitScript(
    ([key, value]) => {
      if (!sessionStorage.getItem("__seeded")) {
        localStorage.setItem(key, value);
        sessionStorage.setItem("__seeded", "1");
      }
    },
    [
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        stage: "world",
        finaleStep: "curtain",
        completedQuizzes: [],
        foundPhotos: [],
        archeryComplete: false,
        letterRead: false,
        tutorialDone: true,
        soundOn: false,
        easyMode: false,
        ...state,
      }),
    ] as const,
  );
}

async function playerX(page: Page): Promise<number> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>("[data-pose]")?.parentElement;
    const m = el?.style.transform.match(/translate3d\(([-\d.]+)px/);
    return m ? Number(m[1]) : NaN;
  });
}

test.describe("perjalanan lengkap", () => {
  test.use({ reducedMotion: "reduce" });

  test("dari pantai sampai ucapan penutup, lalu resume & restart", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    await page.getByRole("button", { name: "Follow the waves" }).click();
    await page.getByTestId("start-story").click();

    // Cerita: lima potongan, satu pilihan.
    for (let i = 0; i < 5; i++) {
      const choice = page.getByRole("button", { name: /He loves taking pictures/ });
      if (await choice.isVisible()) {
        await choice.click();
        await expect(page.getByText("That’s right. He always knows how to capture a moment.")).toBeVisible();
      }
      await page.getByTestId("story-next").click();
    }

    // Kode: belum lengkap, salah (input tidak hilang), petunjuk, lalu benar.
    const input = page.getByLabel("Six-digit secret code");
    await input.fill("1112");
    await page.getByTestId("code-submit").click();
    await expect(page.getByText("Your key needs all six digits.")).toBeVisible();
    await input.fill("111203");
    await page.getByTestId("code-submit").click();
    await expect(page.getByText("Hmm… that key doesn’t quite fit.")).toBeVisible();
    await expect(input).toHaveValue("111203");
    for (let i = 0; i < 3; i++) {
      await page.getByTestId(`hint-open-${i}`).click();
      await page.getByTestId(`hint-reveal-${i}`).click();
    }
    await expect(page.getByTestId("hint-value-2")).toHaveText("02");
    await input.press("Backspace");
    await input.press("2");
    await expect(input).toHaveValue("111202");
    await input.press("Enter");
    await page.getByTestId("skip-unlock").click();

    // The poem can be opened and read from the welcome screen.
    await page.getByTestId("open-poem").click();
    await expect(page.getByTestId("poem-body")).toContainText("Last night, I saw a dream about us.");
    await expect(page.getByTestId("poem-body")).toContainText("laughing as I try to catch you.");
    await page.getByTestId("poem-close").click();

    // Welcome & world.
    await page.getByTestId("enter-world").click();
    await page.getByTestId("tutorial-done").click();
    await page.getByTestId("toggle-easy").click();

    const next = page.getByTestId("world-next");
    const action = page.getByTestId("world-action");

    // Kuis jarak: salah dua kali → bantuan tambahan → benar.
    await next.click();
    await expect(action).toHaveText("Read the project board");
    await action.click();
    await page.getByTestId("quiz-option-260").click();
    await expect(page.getByText(/Add the two parts of the path together/)).toBeVisible();
    await page.getByTestId("quiz-option-320").click();
    await expect(page.getByText(/Hint: 120 \+ 180/)).toBeVisible();
    await page.getByTestId("quiz-option-300").click();
    await expect(page.getByText("That’s right! 300 metres.")).toBeVisible();
    await page.getByTestId("quiz-continue").click();

    // Foto pertama.
    await next.click();
    await expect(action).toHaveText("Look inside");
    await action.click();
    await expect(page.getByText("A little glimpse of the boy who grew up to become my favourite person.")).toBeVisible();
    await page.getByTestId("photo-close").click();
    await expect(page.getByTestId("open-album")).toContainText("1");

    // Kuis perkalian.
    await next.click();
    await expect(action).toHaveText("Talk to the crab");
    await action.click();
    await page.getByTestId("quiz-option-54").click();
    await expect(page.getByText(/7 × 4 is 28/)).toBeVisible();
    await page.getByTestId("quiz-option-56").click();
    await page.getByTestId("quiz-continue").click();

    // Bow-and-arrow game: aim with keyboard controls and earn all three photo rewards.
    await next.click();
    await expect(action).toHaveText("Play the bow-and-arrow game");
    await action.click();
    const aim = page.getByTestId("archery-aim");
    await aim.press("ArrowLeft");
    await aim.press("ArrowLeft");
    await page.getByTestId("archery-shoot").click();
    await aim.press("End");
    for (let i = 0; i < 33; i++) await aim.press("ArrowLeft");
    await page.getByTestId("archery-shoot").click();
    await aim.press("Home");
    for (let i = 0; i < 35; i++) await aim.press("ArrowRight");
    await page.getByTestId("archery-shoot").click();
    await expect(page.getByTestId("archery-feedback")).toHaveText("Bullseye! You won three photo memories.");
    await page.getByTestId("archery-collect").click();
    for (const [title, caption] of [
      ["A little love note", "A little reminder that you make every ordinary day feel more beautiful."],
      ["My favorite view", "The dress I wore when we became us"],
      ["From the very beginning", "Before I knew what love would feel like."],
    ] as const) {
      await expect(page.getByRole("dialog")).toContainText(title);
      await expect(page.getByRole("dialog")).toContainText(caption);
      await page.getByTestId("photo-close").click();
    }

    // Taman kenangan.
    await expect(page.getByTestId("memory-progress")).toHaveText("Memories found: 0/3");
    for (const label of ["Look at the photo by the bench", "Look at the photo by the lamp"]) {
      await next.click();
      await expect(action).toHaveText(label);
      await action.click();
      await page.getByTestId("photo-close").click();
    }
    await next.click();
    await expect(action).toHaveText("Open the letter");
    await action.click();
    await expect(page.getByTestId("letter-body")).toContainText("I love you, more than these words could ever hold.");
    await page.getByTestId("letter-close").click();
    await expect(page.getByTestId("memory-progress")).toHaveText("Memories found: 3/3");

    // Album: foto tidak dihitung dua kali.
    await page.getByTestId("open-album").click();
    await expect(page.locator("[data-testid^=album-photo-]")).toHaveCount(6);
    await page.keyboard.press("Escape");

    // Panggung.
    await next.click();
    await expect(action).toHaveText("Enter the stage");
    await action.click();
    await page.getByTestId("open-curtain").click();
    await expect(page.getByRole("heading", { name: "Happy Birthday, My Love! 🎂🤍" })).toBeVisible();
    await page.getByTestId("wish-ready").click();
    await page.getByTestId("blow-click").click();
    await expect(page.getByTestId("final-message")).toContainText("Stay Blessed baby!");
    await expect(page.getByRole("img", { name: "Prashant and Devanshi share a gentle kiss" })).toBeVisible();

    // Refresh → resume ke checkpoint stabil.
    await page.reload();
    await page.getByTestId("resume-continue").click();
    await expect(page.getByTestId("final-message")).toBeVisible();

    // Restart dengan konfirmasi.
    await page.getByTestId("final-restart").click();
    await page.getByTestId("confirm-restart").click();
    await expect(page.getByRole("button", { name: "Follow the waves" })).toBeVisible();
    const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}"), STORAGE_KEY);
    expect(stored.stage).toBe("intro");
    expect(stored.foundPhotos).toEqual([]);

    expect(errors).toEqual([]);
  });
});

test.describe("story choices", () => {
  test.use({ reducedMotion: "reduce" });

  test("choosing parachute gliding lets him start the story again", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Follow the waves" }).click();
    await page.getByTestId("start-story").click();
    await page.getByTestId("story-next").click();
    await page.getByRole("button", { name: /He loves going parachute gliding/ }).click();
    await expect(page.getByText("That brings back an unpleasant memory for him. Let’s start again.")).toBeVisible();
    await page.getByRole("button", { name: "Start again" }).click();
    await expect(page.getByTestId("story-panel").locator('span[aria-hidden="true"]')).toContainText("Once upon a time, a little family welcomed someone");
  });
});

test.describe("gerak karakter", () => {
  test("keyboard: berjalan, berhenti di batas, berhenti saat dialog terbuka", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard hanya di desktop");
    await seed(page, {});
    await page.goto("/");
    await page.getByTestId("resume-continue").click();
    const start = await playerX(page);
    const playerPose = page.getByTestId("player-pose");
    await expect(playerPose.locator(".nindy")).toHaveCount(2);

    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(600);
    await expect(playerPose).toHaveAttribute("data-pose", "walk");
    expect(await playerX(page)).toBeGreaterThan(start + 50);
    await page.waitForTimeout(2500);
    await page.keyboard.up("ArrowRight");
    // Batas sebelum jembatan.
    expect(await playerX(page)).toBeLessThanOrEqual(930 - 44 + 1);
    await expect(page.getByText(/The bridge is still up/)).toBeVisible();

    // Mundur sedikit ke dekat papan proyek.
    await page.keyboard.down("ArrowLeft");
    await page.waitForTimeout(250);
    await page.keyboard.up("ArrowLeft");
    const action = page.getByTestId("world-action");
    await expect(action).toHaveText("Read the project board");
    await page.keyboard.press("e");
    await expect(page.getByRole("dialog")).toBeVisible();
    const before = await playerX(page);
    await page.keyboard.down("ArrowLeft");
    await page.waitForTimeout(500);
    await page.keyboard.up("ArrowLeft");
    expect(await playerX(page)).toBe(before);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Fokus kembali ke halaman, gerak jalan lagi.
    await page.keyboard.down("a");
    await page.waitForTimeout(400);
    await page.keyboard.up("a");
    expect(await playerX(page)).toBeLessThan(before - 30);
  });

  test("sentuh: tekan-tahan berjalan, lepas berhenti", async ({ page }) => {
    await seed(page, { completedQuizzes: ["distance"] });
    await page.goto("/");
    await page.getByTestId("resume-continue").click();
    const right = page.getByTestId("move-right");
    const box = await right.boundingBox();
    if (!box) throw new Error("tombol tidak terlihat");
    const start = await playerX(page);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    const afterRelease = await playerX(page);
    expect(afterRelease).toBeGreaterThan(start + 50);
    await page.waitForTimeout(500);
    expect(await playerX(page)).toBe(afterRelease);
  });
});
