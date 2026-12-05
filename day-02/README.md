# Customer Data Integration

## 1. Client Assignment

Imagine I am a business owner.

I have customer information stored in an external application. Every day, my employees manually copy customer information into another system. I want you to automate this process.

**Your job:** Build a Node.js program that retrieves, transforms, validates and exports customer information.

Use this free practice API:

`https://jsonplaceholder.typicode.com/users`

## 2. Overview

A Node.js application that retrieves customer information from an external API, cleans the data and exports it into JSON and CSV files.

## 3. Features

- REST API integration
- Customer data transformation
- Email normalization
- Required field validation
- Duplicate ID removal
- JSON and CSV export
- HTTP and network error handling
- Automated testing

## 4. Technologies

- JavaScript
- Node.js
- REST API
- JSON and CSV
- Node.js File System
- Node.js Test Runner

## 5. Installation and Usage

Requires Node.js 22 or newer.

No external dependencies are required.

Run the application from the project folder:

`node index.js`

Generated files:

- `customers.json`
- `customers.csv`

## 6. Testing and Failure Scenarios

Run automated tests:

`node --test customers.test.js`

| Test Scenario          | How to Simulate                        | Expected Result                 |
| ---------------------- | -------------------------------------- | ------------------------------- |
| Successful request     | Use the original API URL               | Export valid customer records   |
| Missing fields         | Run automated tests                    | Remove invalid records          |
| Duplicate IDs          | Run automated tests                    | Keep the first valid record     |
| Empty response         | Run automated tests                    | Empty JSON array and CSV header |
| HTTP error             | Change `/users` to `/invalid-endpoint` | Display HTTP error              |
| Network failure        | Disconnect the internet                | Display network error           |
| Invalid data structure | Change `/users` to `/users/1`          | Display validation error        |

Restore the original code after manual testing.

## 7. Limitations

The application uses a public mock API. It exports customer information to local files rather than directly importing it into another business system. CSV values are escaped for CSV formatting, but additional spreadsheet formula-injection protection would be needed for untrusted production data.

## 8. Business Use Cases

- Customer data migration
- CRM data integration
- Automated data exports
- Customer database cleaning
