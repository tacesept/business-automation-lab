const fs = require("node:fs/promises");
const path = require("node:path");

const API_URL = "https://jsonplaceholder.typicode.com/users";

// Retrieve customer data
async function fetchCustomers() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid API response: expected an array.");
  }

  return data;
}

// Normalize string values
function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Validate customer information
function isValidCustomer(customer) {
  return (
    Number.isInteger(customer.id) &&
    customer.id > 0 &&
    customer.fullName !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) &&
    customer.company !== "" &&
    customer.city !== ""
  );
}

// Transform, validate and remove duplicates
function processCustomers(customers) {
  const seenIds = new Set();

  return customers
    .map((customer) => ({
      id: customer?.id,
      fullName: cleanString(customer?.name),
      email: cleanString(customer?.email).toLowerCase(),
      company: cleanString(customer?.company?.name),
      city: cleanString(customer?.address?.city),
    }))
    .filter((customer) => {
      if (!isValidCustomer(customer)) {
        return false;
      }

      if (seenIds.has(customer.id)) {
        return false;
      }

      seenIds.add(customer.id);
      return true;
    });
}

// Convert customer data to CSV
function convertToCSV(customers) {
  const headers = ["id", "fullName", "email", "company", "city"];

  const rows = customers.map((customer) =>
    headers
      .map((header) => {
        const value = String(customer[header]);

        return `"${value.replace(/"/g, '""')}"`;
      })
      .join(","),
  );

  return [headers.join(","), ...rows].join("\r\n");
}

// Export JSON and CSV files
async function exportCustomers(customers) {
  await fs.writeFile(
    path.join(__dirname, "customers.json"),
    JSON.stringify(customers, null, 2),
    "utf8",
  );

  await fs.writeFile(
    path.join(__dirname, "customers.csv"),
    convertToCSV(customers),
    "utf8",
  );
}

// Application entry point
async function main() {
  try {
    console.log("Retrieving customer data...");

    const rawCustomers = await fetchCustomers();
    const customers = processCustomers(rawCustomers);

    await exportCustomers(customers);

    console.log("\n=== CUSTOMER INTEGRATION REPORT ===");

    console.table({
      received: rawCustomers.length,
      valid: customers.length,
      removed: rawCustomers.length - customers.length,
    });

    console.log("Exported customers.json and customers.csv.");
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}

// Run only when executed directly
if (require.main === module) {
  main();
}

module.exports = { processCustomers, convertToCSV };
