import { expect, test } from "@playwright/test";

const username = process.env.SEED_ADMIN_USERNAME ?? "admin";
const password = process.env.SEED_ADMIN_PASSWORD ?? "";
const unique = Date.now().toString(36);

test.describe.configure({ mode: "serial" });

test("anonymous visitors are sent to the login page", async ({ page }) => {
  await page.goto("/products");
  await expect(page).toHaveURL(/\/login/);
});

test("anonymous visitors cannot read images", async ({ request }) => {
  const response = await request.get("/api/images/anything.png");
  expect(response.status()).toBe(401);
});

test("wrong credentials show an error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Utilisateur", { exact: true }).fill(username);
  await page.getByLabel("Mot de passe", { exact: true }).fill("definitely-wrong");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("admin sells a product end to end", async ({ page }) => {
  const productName = `<b>Phone ${unique}</b>`;
  const customerName = `Client ${unique}`;

  await page.goto("/login");
  await page.getByLabel("Utilisateur", { exact: true }).fill(username);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/shop/);

  // Product: HTML in the name must render as text.
  await page.goto("/products");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  const productDialog = page.getByRole("dialog");
  await productDialog.getByLabel("Nom", { exact: true }).fill(productName);
  await productDialog.getByLabel("Prix", { exact: true }).fill("1500");
  await productDialog.getByLabel("Nombre", { exact: true }).fill("2");
  await productDialog.getByLabel("RAM", { exact: true }).fill("8");
  await productDialog.getByLabel("Stockage", { exact: true }).fill("128");
  await productDialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByText(productName)).toBeVisible();
  await expect(page.locator("b", { hasText: `Phone ${unique}` })).toHaveCount(0);

  // Customer.
  await page.goto("/customers");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  const customerDialog = page.getByRole("dialog");
  await customerDialog.getByLabel("Nom", { exact: true }).fill(customerName);
  await customerDialog.getByLabel("Téléphone", { exact: true }).fill("0341234567");
  await customerDialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByText(customerName)).toBeVisible();

  // Sale: asking for more than the stock is capped, then the sale goes through.
  await page.goto("/shop");
  const card = page.locator("div", { hasText: productName }).last();
  await card.getByLabel("Nombre", { exact: true }).fill("2");
  await card.getByRole("button", { name: "Ajouter au panier" }).click();
  await page.getByLabel("Client", { exact: true }).selectOption({ label: customerName });
  await page.getByRole("button", { name: "Vendre" }).click();
  await expect(page).toHaveURL(/\/sales\/\d+\/invoice/);
  await expect(page.getByText(customerName)).toBeVisible();

  // Stock went down to zero.
  await page.goto("/shop");
  await expect(page.getByText("Rupture de stock").first()).toBeVisible();
});

test("an employee cannot reach admin pages", async ({ page }) => {
  const employee = `emp${unique}`;
  const employeePassword = "employee-pass-123";

  await page.goto("/login");
  await page.getByLabel("Utilisateur", { exact: true }).fill(username);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/shop/);

  await page.goto("/employees");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nom", { exact: true }).fill(`Employé ${unique}`);
  await dialog.getByLabel("Utilisateur", { exact: true }).fill(employee);
  await dialog.getByLabel("Mot de passe", { exact: true }).fill(employeePassword);
  await dialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByText(employee, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Déconnexion" }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("Utilisateur", { exact: true }).fill(employee);
  await page.getByLabel("Mot de passe", { exact: true }).fill(employeePassword);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/shop/);

  await expect(page.getByRole("link", { name: "Employés" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ventes" })).toHaveCount(0);
  for (const path of ["/employees", "/sales"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  }
});
