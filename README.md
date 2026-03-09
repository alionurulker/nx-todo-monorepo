# NX Todo Monorepo 🚀

> A comprehensive NX Monorepo project demonstrating modular architecture with React 19 + Express (MERN-ready). Learn modern monorepo patterns, dependency management, and scalable TypeScript development.

[![NX](https://img.shields.io/badge/NX-20.0.0-blue.svg)](https://nx.dev)
[![React](https://img.shields.io/badge/React-19.0.0-blue.svg)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-blue.svg)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🎯 Project Overview

This is a **learning-focused monorepo** that showcases best practices for building scalable applications using NX. The project implements a full-stack Todo application with:

- **Modular Architecture**: Clean separation of concerns with shared libraries
- **Type Safety**: End-to-end TypeScript with shared type definitions
- **Modern Tooling**: React 19, Vite, Express, and NX workspace management
- **Developer Experience**: Smart caching, affected builds, and dependency visualization

---

## 📁 Project Structure

```
nx-todo-monorepo/
├── apps/
│   ├── web/          # React 19 frontend (Vite)       → tag: type:app
│   └── api/          # Express backend (Node.js)       → tag: type:app
│
├── libs/
│   ├── shared-types/ # TypeScript interfaces only      → tag: type:shared-types
│   ├── ui/           # Dumb React UI components        → tag: type:ui
│   └── data-access/  # API service + useTodos() hook  → tag: type:data-access
│
├── nx.json           # NX workspace configuration
├── tsconfig.base.json# Root TS config with path aliases
└── .eslintrc.json    # Module boundary enforcement rules
```

---

## 🏗️ NX Core Concepts Demonstrated

### 1. Path Aliases (`tsconfig.base.json`)
Instead of fragile relative imports (`../../libs/ui/src`), NX maps workspace
libraries to clean aliases:

```ts
// ✅ Monorepo import — always works regardless of where you are
import { Button, TodoItem } from '@nx-todo/ui';
import { useTodos }         from '@nx-todo/data-access';
import type { Todo }        from '@nx-todo/shared-types';
```

### 2. Dependency Graph (Module Boundaries)
The `.eslintrc.json` enforces which library types can import from which:

```
app  →  feature | ui | data-access | shared-types
ui   →  ui | shared-types
data-access  →  shared-types
shared-types →  (nothing)
```

Breaking these rules fails the `nx lint` command. This keeps the architecture clean.

### 3. Affected Builds (Smart CI)
NX tracks which files changed and only rebuilds what's affected:

```bash
# Only rebuild & test projects changed since main branch
nx affected --target=build --base=main
nx affected --target=test  --base=main
```

### 4. Computation Caching
NX hashes inputs and caches outputs. Running the same build twice is instant:

```
> nx build ui
✔ [existing outputs match the cache, left as is]  # ← 0ms instead of 8s
```

### 5. Dependency Visualization
```bash
nx graph  # Opens interactive graph in your browser
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install dependencies
```bash
npm install
```

### Start both apps in parallel
```bash
npm run start:all
# API  → http://localhost:3333
# Web  → http://localhost:4200
```

Or start them separately:
```bash
npm run start:api   # Start Express API only
npm run start       # Start React frontend only
```

---

## 🛠️ Development Commands

| Command | Description |
|---|---|
| `npm run start:all` | Start both frontend and backend in parallel |
| `npm run start` | Start React frontend only |
| `npm run start:api` | Start Express backend only |
| `npm run build:all` | Build all projects |
| `npm run test` | Run all tests |
| `npm run lint` | Lint all projects |
| `npm run affected:build` | Build only changed projects |
| `npm run affected:test` | Test only changed projects |

### NX Commands Reference
| Command | Description |
|---|---|
| `nx graph` | Visualise the dependency graph |
| `nx build web` | Build the React frontend |
| `nx build api` | Build the Express backend |
| `nx serve web` | Serve frontend in dev mode |
| `nx serve api` | Serve backend in watch mode |
| `nx lint web` | Lint the web app |
| `nx run-many --target=build --all` | Build all projects |
| `nx affected --target=test --base=main` | Test only changed projects |
| `nx reset` | Clear the NX computation cache |

---

## 📡 API Documentation

### Endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/todos` | Get all todos |
| GET | `/api/todos/:id` | Get todo by ID |
| POST | `/api/todos` | Create todo |
| PATCH | `/api/todos/:id` | Update todo |
| PATCH | `/api/todos/:id/toggle` | Toggle completed |
| DELETE | `/api/todos/:id` | Delete todo |

### Request/Response Examples

#### Create a Todo
```bash
curl -X POST http://localhost:3333/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn NX Monorepo", "priority": "high"}'
```

#### Get All Todos
```bash
curl http://localhost:3333/api/todos
```

#### Update a Todo
```bash
curl -X PATCH http://localhost:3333/api/todos/123 \
  -H "Content-Type: application/json" \
  -d '{"completed": true, "status": "completed"}'
```

---

## 🗄️ Database Integration

### In-Memory Storage (Default)
The API uses in-memory storage for quick development and testing.

### MongoDB Integration
To switch to MongoDB:

1. **Install Mongoose** (already in package.json dependencies):
   ```bash
   npm install mongoose
   ```

2. **Connect in `apps/api/src/main.ts`**:
   ```ts
   import mongoose from 'mongoose';
   await mongoose.connect(process.env.MONGODB_URI!);
   ```

3. **Replace `todoStore` in `apps/api/src/app/models/todo.model.ts`**
   with a Mongoose model (commented schema is provided in the file).

---

## 🔧 Configuration

### Environment Variables
Create `.env` in the project root:

```env
# API Configuration
PORT=3333
HOST=localhost
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:4200
MONGODB_URI=mongodb://localhost:27017/nx-todo   # Optional

# Frontend (Vite)
VITE_API_URL=http://localhost:3333/api
```

### NX Configuration
- `nx.json`: Workspace configuration, caching rules, and target defaults
- `tsconfig.base.json`: TypeScript path aliases and compiler options
- `.eslintrc.json`: Module boundary enforcement and linting rules

---

## 📊 Library Architecture

### Dependency Graph
```
apps/web ──────────────────────────────┐
  ├── @nx-todo/ui         ──────────── │──► @nx-todo/shared-types
  ├── @nx-todo/data-access ──────────► │──► @nx-todo/shared-types
  └── @nx-todo/shared-types            │
                                       │
apps/api ──────────────────────────────┘
  └── @nx-todo/shared-types
```

### Library Responsibilities

#### `@nx-todo/shared-types`
- **Purpose**: TypeScript interfaces shared across the entire monorepo
- **Dependencies**: None (lowest layer in dependency graph)
- **Exports**: `Todo`, `CreateTodoDto`, `UpdateTodoDto`, `ApiResponse`, etc.

#### `@nx-todo/ui`
- **Purpose**: Dumb React UI components
- **Dependencies**: `@nx-todo/shared-types`
- **Exports**: `Button`, `TodoItem`, `TodoList`, etc.

#### `@nx-todo/data-access`
- **Purpose**: API service and custom hooks
- **Dependencies**: `@nx-todo/shared-types`
- **Exports**: `useTodos`, `todoService`, etc.

---

## 🧪 Testing

### Running Tests
```bash
# Test all projects
npm run test

# Test specific project
nx test web
nx test api

# Test with coverage
nx test web --coverage
```

### Test Structure
- Unit tests for libraries
- Integration tests for API endpoints
- Component tests for React components

---

## 🚀 Deployment

### Frontend Deployment
```bash
# Build for production
nx build web --prod

# Output: dist/apps/web/
```

### Backend Deployment
```bash
# Build for production
nx build api

# Output: dist/apps/api/
```

### Docker Support (Optional)
You can add Dockerfiles to each app for containerization:
- `apps/web/Dockerfile` - Multi-stage build for React app
- `apps/api/Dockerfile` - Node.js server build

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and run tests: `npm run test && npm run lint`
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Development Guidelines
- Follow the established module boundaries
- Use TypeScript path aliases instead of relative imports
- Write tests for new features
- Update documentation as needed

---

## 📚 Learning Resources

This project demonstrates several key concepts:

### NX Monorepo Patterns
- [NX Documentation](https://nx.dev/)
- [Module Boundaries](https://nx.dev/concepts/module-boundaries)
- [Affected Commands](https://nx.dev/features/affected)

### Modern React Development
- [React 19 Documentation](https://react.dev/)
- [Vite Build Tool](https://vitejs.dev/)

### TypeScript Best Practices
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Path Mapping](https://www.typescriptlang.org/tsconfig#paths)

---

## 🐛 Troubleshooting

### Common Issues

#### NX Cache Issues
```bash
# Clear NX cache
nx reset
```

#### Port Conflicts
```bash
# Kill processes on ports 3333 and 4200
npx kill-port 3333 4200
```

#### Module Resolution Issues
- Ensure all imports use path aliases (`@nx-todo/*`)
- Check `tsconfig.base.json` for correct path mappings
- Run `nx lint` to verify module boundaries

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [NX](https://nx.dev/) for the powerful monorepo tooling
- [React](https://reactjs.org/) for the UI framework
- [Express](https://expressjs.com/) for the backend framework
- [TypeScript](https://www.typescriptlang.org/) for type safety
- [Vite](https://vitejs.dev/) for the fast build tool

---

**Happy coding! 🎉** 

If you find this project helpful, please give it a ⭐️ on GitHub!
