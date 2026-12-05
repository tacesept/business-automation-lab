# Employee Task Report Automation

## Overview

A Node.js command-line application that retrieves employee task data from an external REST API and generates a business performance report.

## Features

- REST API integration
- JSON response validation
- Task completion statistics
- HTTP error handling
- Network failure handling
- Request timeout handling
- Empty dataset handling

## Technologies

- JavaScript
- Node.js
- REST API
- Git and GitHub

## Installation and Usage

Requires Node.js 22 or newer.

No external dependencies are required.

Run the following command from the project directory:

`node index.js`

## API Endpoint

https://jsonplaceholder.typicode.com/todos

## Architecture

The application separates API communication, data validation, business logic and report presentation into independent functions.

## Business Use Cases

- Employee productivity reporting
- Automated management reports
- Task progress monitoring
- Business data processing

## Limitations

The application uses a mock API and does not require authentication. It generates an overall task summary rather than individual employee reports. It does not store historical reports or automatically schedule execution.

## Testing and Failure Scenarios

The application should be tested under both normal and
unexpected conditions to ensure reliability and proper
error handling.

| Test Scenario             | How to Simulate                                                      | Expected Result                                                  |
| ------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Successful request        | Use the original API URL                                             | Display the task summary report                                  |
| HTTP error                | Change `/todos` to `/invalid-endpoint`                               | Display an HTTP error message                                    |
| Network failure           | Disconnect your internet                                             | Display a network error message                                  |
| Request timeout           | Change `TIMEOUT_MS` to `1`                                           | Display a timeout error message if the request exceeds the limit |
| Unexpected data structure | Change `/todos` to `/todos/1`                                        | Display a data validation error                                  |
| Invalid JSON              | Temporarily use `JSON.parse("invalid")` instead of `response.json()` | Display an invalid JSON error message                            |
| Empty dataset             | Pass `[]` to `generateReport()`                                      | Display zero tasks and a 0.00% completion rate                   |

### Testing Notes

- Restore the original code after testing each scenario.
- Ensure the application handles errors without an unhandled exception.
- Verify that fatal errors produce a nonzero exit code.
- Verify that successful requests produce accurate calculations.

These manual tests help verify the reliability, data
integrity and error handling of the application.

## Client Assignment

Imagine I am a small business owner managing a team of employees.

Every day, my manager manually checks our task management system to calculate how many tasks are completed and how many are still pending. I want you to automate this process.

**Your job:** Build a Node.js program that retrieves, validates and processes employee task information, generates a task completion report and handles unexpected API failures.

Use this free practice API:

`https://jsonplaceholder.typicode.com/todos`
