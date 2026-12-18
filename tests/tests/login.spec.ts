import { test, expect } from "@playwright/test";

test("lägg till önskelista", async ({ page }) => {
    const username = "test-" + Date.now();

    //register
    await page.goto("/register");
    await page.getByTestId("username").fill(username);
    await page.getByTestId("password").fill("hemligt123");
    await page.getByRole("button", { name: "register" }).click();

    //login
    await page.goto("/login")
    await page.getByTestId("username").fill(username)
    await page.getByTestId("password").fill("hemligt123");
    await page.getByRole("button", { name: "login" }).click();
    
    //lägg till
    await page.getByRole("button", {name: "lägg till"}).click();

    const wishlist = page.getByRole("listitem").first();

    await expect(wishlist).toBeVisible();
});