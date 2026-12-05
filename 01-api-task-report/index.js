const API_URL = "https://jsonplaceholder.typicode.com/todos";
const TIMEOUT_MS = 10000;

// Retrieve data from the external API
async function fetchTasks(url) {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();

  validateTasks(data);

  return data;
}

// Validate the API response
function validateTasks(tasks) {
  if (!Array.isArray(tasks)) {
    throw new Error("Invalid response: expected an array.");
  }

  for (const task of tasks) {
    if (
      task === null ||
      typeof task !== "object" ||
      !Number.isInteger(task.id) ||
      !Number.isInteger(task.userId) ||
      typeof task.title !== "string" ||
      typeof task.completed !== "boolean"
    ) {
      throw new Error("Invalid task data received.");
    }
  }
}

// Process raw data into business information
function generateReport(tasks) {
  const total = tasks.length;

  const completed = tasks.filter((task) => task.completed).length;

  const pending = total - completed;

  const completionRate = total === 0 ? 0 : (completed / total) * 100;

  return {
    total,
    completed,
    pending,
    completionRate: completionRate.toFixed(2) + "%",
  };
}

// Display the report
function displayReport(report) {
  console.log("\n=== EMPLOYEE TASK REPORT ===\n");

  console.table(report);

  console.log("Report generated:", new Date().toISOString());
}

// Application entry point
async function main() {
  try {
    console.log("Retrieving employee tasks...");

    const tasks = await fetchTasks(API_URL);
    const report = generateReport(tasks);

    displayReport(report);
  } catch (error) {
    if (error.name === "TimeoutError") {
      console.error("Error: API request timed out.");
    } else if (error instanceof SyntaxError) {
      console.error("Error: API returned invalid JSON.");
    } else {
      console.error("Error:", error.message);
    }

    process.exitCode = 1;
  }
}

main();
