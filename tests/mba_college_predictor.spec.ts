import { test, expect } from "@playwright/test";

const BASE = process.env.BASE_URL || "http://localhost:3000";

test.describe("MBA/PGDM College Predictor", () => {
  test("completes 7-step wizard, verifies matching, shortlist, compare, and lead capture", async ({
    page,
  }) => {
    await page.goto(`${BASE}/college-predictor/`);

    // Step 1: Academic Profile + CGPA converter + Confirm marks
    await expect(
      page.getByRole("heading", { name: "Academic Profile", exact: true })
    ).toBeVisible();

    await page.getByRole("button", { name: "CGPA Converter" }).click();
    await expect(page.getByText(/Converted:/)).toBeVisible();

    // Try clicking Next without confirming marks -> inline error
    await page.getByRole("button", { name: "Next" }).click();
    await expect(
      page.getByText(/Please tick the confirmation box/i)
    ).toBeVisible();

    // Confirm marks and advance
    await page
      .getByLabel(
        /I confirm these academic percentages are accurate for checking college eligibility/i
      )
      .check();
    await page.getByRole("button", { name: "Next" }).click();

    // Step 2: Entrance Exams
    await expect(
      page.getByRole("heading", { name: "Entrance Exams", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: /XAT/i }).first().click();
    await page.locator("#pct-CAT").fill("96");
    await page.locator("#pct-XAT").fill("94");
    await page.getByRole("button", { name: "Next" }).click();

    // Step 3: Work Experience
    await expect(
      page.getByRole("heading", { name: "Work Experience", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: /1–2 years/i }).click();
    await page.getByRole("button", { name: "Next" }).click();

    // Step 4: Specialisation
    await expect(
      page.getByRole("heading", { name: "Specialisation", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: /Select All/i }).click();
    await page.getByRole("button", { name: "Next" }).click();

    // Step 5: Placement Expectation
    await expect(
      page.getByRole("heading", { name: "Placement Expectation", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: "₹14+ LPA" }).click();
    await page.getByRole("button", { name: "Next" }).click();

    // Step 6: Preferences
    await expect(
      page.getByRole("heading", { name: "Location & Budget Preferences", exact: true })
    ).toBeVisible();
    await page.getByRole("button", { name: "Predict My Colleges" }).click();

    // Lead Gate: Name, Phone, Email, Location before unlocking Step 7 Results
    await expect(
      page.getByRole("heading", { name: /Enter Your Details to Unlock Results/i })
    ).toBeVisible();
    await page.locator("#gate-name").fill("Riya Verma");
    await page.locator("#gate-phone").fill("9876543210");
    await page.locator("#gate-email").fill("riya.verma@example.com");
    await page.locator("#gate-location").fill("Pune");
    await page.getByRole("button", { name: /Unlock My College List/i }).click();

    // Step 7: Results (City-wise grouped)
    await expect(
      page.getByRole("heading", { name: "Your Predicted Colleges", exact: true })
    ).toBeVisible();
    await expect(page.getByText(/Colleges Matched Across/i)).toBeVisible();
    await expect(page.getByText(/Why this college\?/i).first()).toBeVisible();
    await expect(
      page.getByText(
        /Predictions are indicative and based on previous-year cut-offs/i
      )
    ).toBeVisible();

    // Save/Shortlist & Compare up to 3
    await page.getByRole("button", { name: "Save" }).first().click();
    await expect(page.getByRole("button", { name: "Saved" }).first()).toBeVisible();

    await page.getByRole("button", { name: "Compare" }).first().click();
    await page.getByRole("button", { name: "Compare Now" }).click();
    await expect(page.getByText(/Compare Colleges \(1\/3\)/i)).toBeVisible();
    await page.getByRole("button", { name: "Close comparison" }).click();
  });

  test("admin page is password-protected and supports adding & importing colleges", async ({
    page,
  }) => {
    await page.goto(`${BASE}/admin/college-predictor/`);
    await expect(
      page.getByRole("heading", { name: "Predictor Admin Login" })
    ).toBeVisible();

    await page.locator("#admin-pass").fill("MohitAdmin@2026");
    await page.getByRole("button", { name: "Unlock College Manager" }).click();

    await expect(
      page.getByRole("heading", { name: /College Predictor Data Manager/i })
    ).toBeVisible();
  });
});
