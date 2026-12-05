const fs = require("node:fs/promises");
const path = require("node:path");

const BASE_URL = "https://jsonplaceholder.typicode.com";

// Retrieve and validate API responses
// async function fetchData(endpoint) {
//   const response = await fetch(`${BASE_URL}/${endpoint}`, {
//     signal: AbortSignal.timeout(10000),
//   });

//   if (!response.ok) {
//     throw new Error(`${endpoint}: HTTP error ${response.status}`);
//   }

//   const data = await response.json();

//   if (!Array.isArray(data)) {
//     throw new Error(`${endpoint}: expected an array.`);
//   }

//   return data;
// }

async function fetchData(endpoint) {
  const { fetchWithRetry } = await import("../day-04/src/api-client.js");

  const data = await fetchWithRetry(`${BASE_URL}/${endpoint}`, {
    method: "GET",
    maxRetries: 3,
    timeout: 5000,
    retryDelay: 1000,
  });

  if (!Array.isArray(data)) {
    throw new Error(`${endpoint}: expected an array.`);
  }

  return data;
}

// Calculate completion percentage
function calculateRate(completed, total) {
  return total === 0 ? 0 : Number(((completed / total) * 100).toFixed(2));
}

// Connect customers, posts and tasks
function generateCustomerReport(users, posts, tasks) {
  const customerMap = new Map();

  // Initialize customer records
  for (const user of users) {
    if (
      !Number.isInteger(user?.id) ||
      user.id <= 0 ||
      typeof user.name !== "string" ||
      !user.name.trim() ||
      typeof user.email !== "string" ||
      !user.email.trim() ||
      customerMap.has(user.id)
    ) {
      throw new Error("Invalid or duplicate customer data.");
    }

    customerMap.set(user.id, {
      id: user.id,
      name: user.name,
      email: user.email,
      totalPosts: 0,
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      completionRate: 0,
    });
  }

  // Count posts for each customer
  for (const post of posts) {
    const customer = customerMap.get(post?.userId);

    if (!customer) {
      throw new Error("Post has an invalid customer ID.");
    }

    customer.totalPosts++;
  }

  // Count tasks for each customer
  for (const task of tasks) {
    const customer = customerMap.get(task?.userId);

    if (!customer || typeof task.completed !== "boolean") {
      throw new Error("Invalid task data.");
    }

    customer.totalTasks++;

    if (task.completed) {
      customer.completedTasks++;
    } else {
      customer.pendingTasks++;
    }
  }

  // Calculate individual completion rates
  const customers = [...customerMap.values()].map((customer) => ({
    ...customer,
    completionRate: calculateRate(customer.completedTasks, customer.totalTasks),
  }));

  // Sort from highest to lowest completion rate
  return customers.sort((a, b) => b.completionRate - a.completionRate);
}

// Calculate company-wide statistics
function generateCompanySummary(customers) {
  const summary = customers.reduce(
    (acc, customer) => {
      acc.totalPosts += customer.totalPosts;
      acc.totalTasks += customer.totalTasks;
      acc.completedTasks += customer.completedTasks;
      acc.pendingTasks += customer.pendingTasks;

      return acc;
    },
    {
      totalCustomers: customers.length,
      totalPosts: 0,
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
    },
  );

  summary.completionRate = calculateRate(
    summary.completedTasks,
    summary.totalTasks,
  );

  return summary;
}

// Convert customer reports into CSV
function convertToCSV(customers) {
  const headers = [
    "id",
    "name",
    "email",
    "totalPosts",
    "totalTasks",
    "completedTasks",
    "pendingTasks",
    "completionRate",
  ];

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
async function exportReports(customers, summary) {
  await fs.writeFile(
    path.join(__dirname, "customer-report.json"),
    JSON.stringify({ summary, customers }, null, 2),
    "utf8",
  );

  await fs.writeFile(
    path.join(__dirname, "customer-report.csv"),
    convertToCSV(customers),
    "utf8",
  );
}

// Application entry point
async function main() {
  try {
    console.log("Retrieving data from multiple APIs...");

    // Fetch all three APIs concurrently
    const [users, posts, tasks] = await Promise.all([
      fetchData("users"),
      fetchData("posts"),
      fetchData("todos"),
    ]);

    const customers = generateCustomerReport(users, posts, tasks);

    const summary = generateCompanySummary(customers);

    console.log("\n=== CUSTOMER REPORT ===");
    console.table(customers);

    console.log("\n=== COMPANY SUMMARY ===");
    console.table(summary);

    await exportReports(customers, summary);

    console.log("\nReports exported successfully.");
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}

main();
