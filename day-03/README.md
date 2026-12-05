# Multi-API Data Integration

## 1. Client Assignment

A company stores customer information, customer posts and tasks in separate systems.

The company wants a single report that shows each customer's activity and task completion statistics instead of manually checking three different sources.

**Your job:** Build a Node.js program that retrieves, combines, validates and processes data from multiple APIs and exports customer activity reports.

## 2. Overview

A Node.js application that integrates multiple REST APIs to generate individual customer reports and company-wide statistics.

## 3. API Endpoints

| Data      | Endpoint                                   |
| --------- | ------------------------------------------ |
| Customers | https://jsonplaceholder.typicode.com/users |
| Posts     | https://jsonplaceholder.typicode.com/posts |
| Tasks     | https://jsonplaceholder.typicode.com/todos |

## 4. Features

- Concurrent API requests using Promise.all()
- API response validation
- Data integration using customer IDs
- Individual customer statistics
- Company-wide statistics
- Sorting by task completion rate
- JSON and CSV exports
- HTTP, network and timeout error handling

## 5. Technologies

- JavaScript
- Node.js
- REST API
- JSON and CSV
- Node.js File System

## 6. Installation and Usage

Requires Node.js 22 or newer.

No external dependencies are required.

Run the application from the project folder:

`node index.js`

Generated files:

- `customer-report.json`
- `customer-report.csv`

## 7. Testing and Failure Scenarios

| Test Scenario         | How to Simulate                                          | Expected Result            |
| --------------------- | -------------------------------------------------------- | -------------------------- |
| Successful request    | Run original code                                        | Generate both reports      |
| HTTP error            | Use an invalid API endpoint                              | Display HTTP error         |
| Network failure       | Change BASE_URL to https://nonexistent.invalid           | Display network error      |
| Invalid response      | Fetch `/users/1` instead of `/users`                     | Display validation error   |
| Missing customer data | Delete `users[0].name` before generating the report      | Display validation error   |
| Invalid task data     | Delete `tasks[0].completed` before generating the report | Display validation error   |
| Unmatched customer ID | Set `posts[0].userId = 999` before generating the report | Display validation error   |
| Zero tasks            | Pass an empty task array                                 | Display 0% completion rate |
| Empty dataset         | Pass three empty arrays to `generateCustomerReport()`    | Generate an empty report   |

Restore the original code after manual testing.

## 8. Limitations

- Uses public mock APIs.
- Requires all three APIs to succeed before generating reports.
- Rejects invalid required fields and unmatched customer IDs.
- Generates reports locally without storing historical data.
- Production CSV exports would require additional protection against spreadsheet formula injection.

## 9. Business Use Cases

- Multi-system data integration
- Customer activity reporting
- Business performance reporting
- Automated management reports
- CRM data aggregation
