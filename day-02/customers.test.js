const test = require("node:test");
const assert = require("node:assert/strict");

const { processCustomers, convertToCSV } = require("./index");

const customer = {
  id: 1,
  name: " Leanne Graham ",
  email: " Sincere@April.biz ",
  company: { name: "Romaguera-Crona" },
  address: { city: "Gwenborough" },
};

test("transforms and normalizes customer data", () => {
  assert.deepEqual(processCustomers([customer]), [
    {
      id: 1,
      fullName: "Leanne Graham",
      email: "sincere@april.biz",
      company: "Romaguera-Crona",
      city: "Gwenborough",
    },
  ]);
});

test("removes records with missing required fields", () => {
  assert.deepEqual(processCustomers([{ ...customer, email: undefined }]), []);
});

test("removes duplicate IDs", () => {
  assert.equal(processCustomers([customer, { ...customer }]).length, 1);
});

test("handles an empty response", () => {
  assert.deepEqual(processCustomers([]), []);

  assert.equal(convertToCSV([]), "id,fullName,email,company,city");
});
