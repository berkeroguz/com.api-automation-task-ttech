# QA Engineer - API Automation Case Study

This project is an API test automation framework built with Playwright and TypeScript. It tests the DummyJSON API and includes database integration for logging requests and responses using TestContainers.

## Technologies

* **Language:** TypeScript
* **Framework:** Playwright
* **Database:** PostgreSQL (via TestContainers)
* **Runtime:** Node.js
* **Libraries:** dotenv, faker-js

## Design Patterns & Architecture

The framework implements several design patterns to ensure scalability and maintainability:

* **Singleton Pattern:** Used in `DatabaseManager` to ensure a single database connection instance throughout the test execution.
* **Builder Pattern:** Used in `UserBuilder` to create complex test data objects fluently and readably.
* **Service Layer Pattern:** API logic is abstracted into service classes (`UserService`, `AuthService`) to separate test logic from API implementation details.
* **Wrapper Pattern:** The `BaseAPI` class wraps Playwright's native request context to handle central logging to the database and error handling.

# Folder Structure
* **src/api:** Base API wrapper and request handling.
* **src/db:** Database connection and schema management.
* **src/services:** Business logic for API endpoints.
* **src/utils:** Builders and Data Models.
* **tests:** Test specifications (specs).
* **playwright.config.ts:** Main configuration file.

## Prerequisites

* Node.js (v18 or higher)
* Docker (Required for TestContainers to spin up the PostgreSQL database)

## Installation

1.  Clone the repository:
    ```bash
    git clone <repository_url>
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

## Configuration

The project manages database configurations automatically for local development via TestContainers.

* **Local Execution:** Ensure Docker is running. The framework will start a Postgres container and generate a `db-config.json` file.
* **CI/CD Pipeline:** You can override database configurations using environment variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) by setting `USE_TESTCONTAINERS=false`.

# Running Tests

## Run all tests

```bash
npx playwright test
```

## Run only Smoke tests
```bash
npx playwright test --grep @Smoke
```

## Run only Regression tests
```bash
npx playwright test --grep @Regression
```

## View the HTML test report
```bash
npx playwright show-report
```
# Important Note: Data Persistence & Static Data

DummyJSON is a mock API and does not save data. Because of this, some CRUD tests use static data to keep the tests stable.
Note: In a real production system, dynamic data should be used. For example, a resource should be created first and its ID should be used in UPDATE and DELETE requests.

