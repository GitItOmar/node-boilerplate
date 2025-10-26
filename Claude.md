# Development Guidelines

## Project Structure

### Component-Based Architecture
Organize by business components, not technical roles. Each component = self-contained feature with 3-layer structure.

```
project-root/
├── src/
│   ├── components/
│   │   ├── user/
│   │   │   ├── presentation/           # Layer 1: Web/HTTP
│   │   │   │   ├── userRoutes.js       #   - API route definitions
│   │   │   │   └── userController.js   #   - Request handlers
│   │   │   ├── business/               # Layer 2: Business Logic
│   │   │   │   └── userService.js      #   - Domain logic, validation
│   │   │   ├── data/                   # Layer 3: Data Access
│   │   │   │   ├── userRepository.js   #   - Database queries
│   │   │   │   └── userModel.js        #   - Schema/entity definition
│   │   │   └── index.js                # Public API exports only
│   │   └── product/
│   │       ├── presentation/
│   │       │   ├── productRoutes.js
│   │       │   └── productController.js
│   │       ├── business/
│   │       │   └── productService.js
│   │       └── data/
│   │           ├── productRepository.js
│   │           └── productModel.js
│   ├── config/
│   │   ├── default.json
│   │   ├── development.json
│   │   ├── production.json
│   │   └── index.js                    # Config loader with validation
│   ├── app.js                          # Express app (testable)
│   └── server.js                       # Server init (not tested)
├── libraries/                          # Shared utilities as packages
│   ├── logger/
│   │   ├── src/
│   │   │   └── index.js                # Logger implementation
│   │   ├── package.json                # Independent package
│   ├── errors/
│   │   ├── src/
│   │   │   └── index.js                # Error classes (AppError, etc.)
│   │   ├── package.json                # Independent package
├── tests/
│   ├── unit/                           # Mirror src/ structure
│   │   └── components/
│   │       ├── user/
│   │       │   ├── userService.test.js
│   │       │   └── userRepository.test.js
│   │       └── product/
│   ├── integration/                    # API-level tests
│   └── e2e/                           # Full workflow tests
├── package.json                        # Main app dependencies
└── .env.example                        # Required env variables
```

### Structure Principles
- **Component = business capability** (users, orders, products), not technical function
- **Each component folder**: Small, simple, self-contained with all layers
- **3-layer separation**: Presentation → Business → Data Access
- **No layer mixing**: Never pass `req`/`res` to service/repository layers
- **Shared utilities = packages**: Extract to `libraries/` as independent packages
- **Wrap external dependencies**: Never import 3rd-party libs directly in components
- **Separate app/server**: `app.js` (API declarations) + `server.js` (networking)
- **ES6 Modules**: Use `import`/`export` syntax, add `"type": "module"` to package.json
- **Library imports**: Import from `libraries/` using scoped package names (e.g., `@lol-mcp/errors`, `@lol-mcp/logger`)
- **Global logger**: Use the global `logger` instance (imported from `@lol-mcp/logger`) throughout the project

### Component Size Rules
- Max 300 LOC per file
- Max 50 LOC per function
- Max 5-7 imports per file
- Max 3-4 directory depth
- Keep components small enough to understand in 10 minutes

### 3-Layer Architecture Rules

**Layer 1: Web/Presentation (routes, controllers)**
- Extract/validate request data
- Call service layer with plain data
- Return HTTP response (status, JSON)
- Handle HTTP-specific concerns (headers, cookies, status codes)
- Never contain business logic
- Never access database directly

**Layer 2: Business Logic (services)**
- Contains all business rules and domain logic
- Framework-agnostic (no Express, no HTTP)
- Accepts and returns plain JavaScript objects/primitives
- Orchestrates data access layer
- Performs validation, transformation, calculations
- Never receives `req`/`res`/`next` objects
- Never knows about HTTP status codes or headers

**Layer 3: Data Access (repositories, models)**
- Database queries and mutations only
- CRUD operations
- Schema/entity definitions
- Returns domain objects
- No business logic or validation
- Framework-agnostic (can swap DB without affecting other layers)

### Dependency Direction
- **Web → Service → Data Access** (one direction only)
- Lower layers never import from higher layers
- Services never import from controllers
- Repositories never import from services
- Use dependency injection to invert control when needed

### Error Handling

**Core Principles**: 
1. Use async/await with try-catch for all asynchronous operations
2. Always extend built-in `Error` object, never throw strings or plain objects
3. Distinguish operational errors from programmer errors

**Error Object Rules**:
- **Always throw Error objects** - never strings, numbers, or plain objects
- **Extend Error for custom errors** - inherit from built-in `Error` class
- **Preserve stack traces** - use `Error.captureStackTrace()`
- **Add custom properties** - statusCode, isOperational, errorCode, etc.
- **Set error name** - helps identify error type in logs

**Operational vs Programmer Errors** (Critical Distinction):

**Operational Errors** (`isOperational: true`):
- **Definition**: Expected errors during normal operation
- **Examples**:
  - Invalid user input (validation failed)
  - Request timeout
  - Database connection failed
  - Resource not found (404)
  - Permission denied (403)
  - API rate limit exceeded
  - External service unavailable
- **Handling**:
  - Handle gracefully, don't crash
  - Return error response to client
  - Log for monitoring
  - Retry if appropriate
  - Continue running the application
- **Recovery**: Application stays alive

**Programmer Errors** (`isOperational: false` or undefined):
- **Definition**: Bugs in code that shouldn't happen
- **Examples**:
  - Accessing undefined variable
  - Type errors (calling number as function)
  - Null reference errors
  - Logic bugs
  - Missing required dependency
  - Unhandled promise rejection
  - Stack overflow
- **Handling**:
  - Log error with full context
  - Exit process immediately
  - Let process manager (PM2, systemd) restart app
  - Never continue with corrupted state
  - Alert team immediately
- **Recovery**: Application must restart

**Async Error Handling Rules**:
1. **Always use try-catch** with async/await
2. **Never use `.then()`** - use async/await exclusively
3. **Wrap await in try-catch** - errors become catchable exceptions
4. **Always await promises** - forgotten await = swallowed errors
5. **Always return** - don't forget to return from async functions

**Returning Promises**:

**Core Rule**: Always `return await` in async functions to preserve full stack traces and enable proper error handling.

**Fail Fast Principle**:

**Definition**: Detect and report errors as early as possible, terminate immediately when encountering invalid state or arguments.

**Core Rules**:
1. **Validate at startup** - Check config, env vars, dependencies before accepting requests
2. **Validate inputs immediately** - Check function arguments at function start
3. **Exit on critical failures** - Don't continue with invalid/corrupted state
4. **Use assertions** - Check assumptions and preconditions
5. **No silent failures** - Always throw or return error, never ignore

**Project-Specific Conventions**:
- **Import errors from**: `@lol-mcp/errors` (not relative paths)
- **Import logger from**: `@lol-mcp/logger` (global logger instance)
- **Error classes location**: `libraries/errors/src/index.js`
- **All components**: Use scoped package imports for shared libraries