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
        version: 1,
        stage: "world",
        finaleStep: "curtain",
        completedQuizzes: [],
        foundPhotos: [],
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
    await page.getByRole("button", { name: "Ikuti ombaknya" }).click();
    await page.getByTestId("start-story").click();

    // Cerita: lima potongan, satu pilihan.
    for (let i = 0; i < 5; i++) {
      const choice = page.getByRole("button", { name: /Memang begitu orangnya/ });
      if (await choice.isVisible()) {
        await choice.click();
        await expect(page.getByText("Tenang, kami sudah mulai terbiasa kok.")).toBeVisible();
      }
      await page.getByTestId("story-next").click();
    }

    // Kode: belum lengkap, salah (input tidak hilang), petunjuk, lalu benar.
    const input = page.getByLabel("Kode rahasia enam angka");
    await input.fill("2811");
    await page.getByTestId("code-submit").click();
    await expect(page.getByText("Kuncinya butuh enam angka, ya.")).toBeVisible();
    await input.fill("281101");
    await page.getByTestId("code-submit").click();
    await expect(page.getByText("Hmm… kuncinya belum cocok.")).toBeVisible();
    await expect(input).toHaveValue("281101");
    for (let i = 0; i < 3; i++) {
      await page.getByTestId(`hint-open-${i}`).click();
      await page.getByTestId(`hint-reveal-${i}`).click();
    }
    await expect(page.getByTestId("hint-value-2")).toHaveText("00");
    await input.press("Backspace");
    await input.press("0");
    await expect(input).toHaveValue("281100");
    await input.press("Enter");
    await page.getByTestId("skip-unlock").click();

    // Sambutan & dunia.
    await page.getByTestId("enter-world").click();
    await page.getByTestId("tutorial-done").click();
    await page.getByTestId("toggle-easy").click();

    const next = page.getByTestId("world-next");
    const action = page.getByTestId("world-action");

    // Kuis jarak: salah dua kali → bantuan tambahan → benar.
    await next.click();
    await expect(action).toHaveText("Baca papan proyek");
    await action.click();
    await page.getByTestId("quiz-option-260").click();
    await expect(page.getByText(/Coba jumlahkan dua ruas jalannya dulu/)).toBeVisible();
    await page.getByTestId("quiz-option-320").click();
    await expect(page.getByText(/Bantuan: 120 \+ 180/)).toBeVisible();
    await page.getByTestId("quiz-option-300").click();
    await expect(page.getByText("Betul! 300 meter.")).toBeVisible();
    await page.getByTestId("quiz-continue").click();

    // Foto pertama.
    await next.click();
    await expect(action).toHaveText("Lihat isinya");
    await action.click();
    await expect(page.getByText("Oh, ternyata ada kamu di sini.")).toBeVisible();
    await page.getByTestId("photo-close").click();
    await expect(page.getByTestId("open-album")).toContainText("1");

    // Kuis perkalian.
    await next.click();
    await expect(action).toHaveText("Ngobrol sama kepiting");
    await action.click();
    await page.getByTestId("quiz-option-54").click();
    await expect(page.getByText(/7 × 4 itu 28/)).toBeVisible();
    await page.getByTestId("quiz-option-56").click();
    await page.getByTestId("quiz-continue").click();

    // Taman kenangan.
    await expect(page.getByTestId("memory-progress")).toHaveText("Kenangan ditemukan: 0/3");
    for (const label of ["Lihat foto di bangku", "Lihat foto di lampu"]) {
      await next.click();
      await expect(action).toHaveText(label);
      await action.click();
      await page.getByTestId("photo-close").click();
    }
    await next.click();
    await expect(action).toHaveText("Buka surat");
    await action.click();
    await expect(page.getByTestId("letter-body")).toContainText("Terima kasih sudah jadi temanku.");
    await page.getByTestId("letter-close").click();
    await expect(page.getByTestId("memory-progress")).toHaveText("Kenangan ditemukan: 3/3");

    // Album: foto tidak dihitung dua kali.
    await page.getByTestId("open-album").click();
    await expect(page.locator("[data-testid^=album-photo-]")).toHaveCount(3);
    await page.keyboard.press("Escape");

    // Panggung.
    await next.click();
    await expect(action).toHaveText("Masuk ke panggung");
    await action.click();
    await page.getByTestId("open-curtain").click();
    await expect(page.getByRole("heading", { name: "Happy Birthday, Nindy Kumala Sari!" })).toBeVisible();
    await page.getByTestId("wish-ready").click();
    await page.getByTestId("blow-click").click();
    await expect(page.getByTestId("final-message")).toContainText("Lovee sekebonnn");

    // Refresh → resume ke checkpoint stabil.
    await page.reload();
    await page.getByTestId("resume-continue").click();
    await expect(page.getByTestId("final-message")).toBeVisible();

    // Restart dengan konfirmasi.
    await page.getByTestId("final-restart").click();
    await page.getByTestId("confirm-restart").click();
    await expect(page.getByRole("button", { name: "Ikuti ombaknya" })).toBeVisible();
    const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}"), STORAGE_KEY);
    expect(stored.stage).toBe("intro");
    expect(stored.foundPhotos).toEqual([]);

    expect(errors).toEqual([]);
  });
});

test.describe("gerak karakter", () => {
  test("keyboard: berjalan, berhenti di batas, berhenti saat dialog terbuka", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard hanya di desktop");
    await seed(page, {});
    await page.goto("/");
    await page.getByTestId("resume-continue").click();
    const start = await playerX(page);

    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(600);
    expect(await playerX(page)).toBeGreaterThan(start + 50);
    await page.waitForTimeout(2500);
    await page.keyboard.up("ArrowRight");
    // Batas sebelum jembatan.
    expect(await playerX(page)).toBeLessThanOrEqual(930 - 44 + 1);
    await expect(page.getByText(/Jembatannya belum turun/)).toBeVisible();

    // Mundur sedikit ke dekat papan proyek.
    await page.keyboard.down("ArrowLeft");
    await page.waitForTimeout(250);
    await page.keyboard.up("ArrowLeft");
    const action = page.getByTestId("world-action");
    await expect(action).toHaveText("Baca papan proyek");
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
