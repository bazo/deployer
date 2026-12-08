# CLAUDE.md

This file provides guidance to Claude Code when working with the bazo Deployer monorepo.

## Project Overview

Bun-based TypeScript monorepo for deploying containerized applications to Docker Swarm via the Brainz deployment API. Contains a reusable client library and GitHub Action for CI/CD integration.

## Architecture

### Monorepo Structure

```
deployer/
├── packages/
│   ├── deployer-client/       # TypeScript/JavaScript client library
│   │   ├── src/
│   │   │   ├── types.ts        # TypeScript type definitions
│   │   │   ├── client.ts       # DeployerClient class
│   │   │   └── index.ts        # Package exports
│   │   ├── dist/               # Built output (ESM + types)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── README.md
│   └── github-action/          # GitHub Action wrapper
│       ├── src/
│       │   └── index.ts        # Action entrypoint
│       ├── dist/               # Built output (Node 20 bundle)
│       ├── action.yml          # GitHub Action metadata
│       ├── package.json
│       ├── tsconfig.json
│       └── README.md
├── package.json                # Monorepo configuration
├── biome.json                  # Code formatting & linting
├── bun.lock                    # Dependency lockfile
└── README.md                   # Project documentation
```

### Key Components

**DeployerClient (`packages/deployer-client/src/client.ts`)**
- Main API client class for programmatic deployments
- Validates configuration before sending to API
- Handles authentication via Bearer token
- Supports timeout, debug mode, custom endpoints
- Returns typed responses

**Types (`packages/deployer-client/src/types.ts`)**
- Complete TypeScript definitions for all configuration objects
- Exported for external TypeScript projects
- Supports containers, volumes, resources, health checks, environment variables

**GitHub Action (`packages/github-action/src/index.ts`)**
- Wraps DeployerClient for GitHub Actions environment
- Uses `@actions/core` for input/output handling
- Parses JSON container configuration from workflow
- Provides detailed logging and error messages
- Sets outputs for deployment status and ID

## Development Environment

### Prerequisites

- **Bun** (latest): Primary runtime and package manager
- **Node.js 20+**: Required for GitHub Actions runtime
- **TypeScript 5+**: Type checking (peer dependency)

### Setup

```bash
# Install dependencies
bun install

# Build all packages
bun run build

# Format code with Biome
bun run format

# Lint code with Biome
bun run lint
```

### Build Commands

All commands run from project root:

```bash
bun run build              # Build both packages
bun run test               # Run tests (if available)
bun run lint               # Check code with Biome
bun run format             # Format code with Biome
```

### Building Individual Packages

```bash
# Build deployer-client only
cd packages/deployer-client
bun run build              # Builds to dist/ with types

# Build github-action only
cd packages/github-action
bun run build              # Bundles to single dist/index.js
```

## Package Details

### @bazo/deployer-client

**Purpose:** Reusable TypeScript/JavaScript library for deployment API integration

**Build Output:**
- `dist/index.js` - ESM module bundle
- `dist/*.d.ts` - TypeScript declaration files

**Key Features:**
- Type-safe container configuration
- Configuration validation before API calls
- Multi-container support
- Comprehensive error handling
- Debug logging option

**Usage Example:**
```typescript
import { DeployerClient } from "@bazo/deployer-client";

const client = new DeployerClient(apiKey, appId, {
  debug: true,
  timeout: 60000
});

const response = await client.deploy({
  stack_name: "myapp-prod",
  network: "traefik-public",
  containers: [
    {
      name: "web",
      image: "nginx:latest",
      subdomain: "www",
      port: 80,
      replicas: 2
    }
  ]
});
```

### @bazo/github-action-deploy

**Purpose:** GitHub Action for automated deployments in CI/CD workflows

**Build Output:**
- `dist/index.js` - Bundled Node 20 executable (includes all dependencies)

**Key Features:**
- Simple YAML configuration
- JSON container configuration parsing
- Automatic validation with clear error messages
- GitHub Actions outputs (deployment-id, success)
- Detailed step logging

**Usage Example:**
```yaml
- uses: ./deployer/packages/github-action
  with:
    api-token: ${{ secrets.DEPLOY_API_TOKEN }}
    app-id: 'app-uuid'
    stack-name: 'myapp-prod'
    network: 'traefik-public'
    containers: |
      [
        {
          "name": "web",
          "image": "nginx:latest",
          "subdomain": "www",
          "port": 80,
          "replicas": 2
        }
      ]
```

## Type System

### Core Types

**ContainerConfig** - Complete container specification:
- Required: `name`, `image`
- Optional: `subdomain`, `port`, `replicas`, `env`, `volumes`, `resources`, `healthCheck`, `command`, `entrypoint`

**VolumeConfig** - Volume mount specification:
- `source` - Volume name
- `target` - Mount path in container
- `type` - Volume type (volume, bind, tmpfs)
- `readonly` - Read-only flag

**ResourceConfig** - CPU and memory limits:
- `limits` - Maximum resources
- `reservations` - Guaranteed resources

**HealthCheckConfig** - Container health check:
- `test` - Health check command array
- `interval`, `timeout`, `retries`, `startPeriod`

**DeploymentConfig** - Complete deployment specification:
- `stack_name` - Docker Swarm stack name
- `network` - Network name (usually "traefik-public")
- `containers` - Array of ContainerConfig

## API Integration

### Deployment API

**Endpoint:** `https://deploy.brainzdev.com/api/deployments` (default)

**Authentication:** Bearer token via `Authorization` header

**Request Format:**
```json
{
  "app_id": "uuid",
  "deployment": {
    "stack_name": "string",
    "network": "string",
    "containers": [...]
  }
}
```

**Response Format:**
```json
{
  "success": boolean,
  "message": "string",
  "deployment_id": "string"
}
```

### Configuration Validation

The client validates configuration before sending:
- `stack_name` and `network` are required
- At least one container is required
- Each container must have `name` and `image`
- If `subdomain` is specified, `port` is required

Validation errors are returned as an array of strings.

## Code Quality

### Biome Configuration (`biome.json`)

- **Formatting:** 2-space indentation, double quotes, 100 char line width
- **Linting:** Recommended rules enabled
- **VCS Integration:** Git-aware, uses .gitignore

### TypeScript Configuration

- **Target:** ESNext
- **Module:** ESNext with bundler resolution
- **Strict mode:** Enabled
- **Types:** Bun types included

## Common Development Tasks

### Adding New Container Configuration Options

1. Update `ContainerConfig` interface in `packages/deployer-client/src/types.ts`
2. Update validation logic in `client.ts` if needed
3. Rebuild: `bun run build`
4. Update README documentation

### Modifying GitHub Action Inputs

1. Update `action.yml` with new input definition
2. Update `packages/github-action/src/index.ts` to read new input
3. Rebuild: `cd packages/github-action && bun run build`
4. Update README with usage example

### Testing Locally

**Test deployer-client:**
```bash
cd packages/deployer-client
bun run dev  # Watch mode
```

**Test GitHub Action:**
```bash
cd packages/github-action
bun run build
# Then test in actual GitHub workflow
```

### Debugging

Enable debug mode for detailed logging:

**In code:**
```typescript
const client = new DeployerClient(apiKey, appId, { debug: true });
```

**In GitHub Action:**
```yaml
with:
  debug: 'true'
```

## Integration with PrestaShop 9

This monorepo is used by the PrestaShop 9 deployment pipeline located at `/Users/bazo/apps/bazo/presta-9/`.

The workflow builds the deployer packages and uses the GitHub Action:

```yaml
# .github/workflows/deploy.yml
- name: Setup Bun
  uses: oven-sh/setup-bun@v1

- name: Build deployer packages
  run: |
    cd ../deployer  # Two levels up from presta-9
    bun install
    bun run build

- name: Deploy to Docker Swarm
  uses: ../deployer/packages/github-action
  with:
    api-token: ${{ secrets.DEPLOY_API_TOKEN }}
    app-id: 'b68f7c30-688e-473b-bfff-697fb50a2081'
    stack-name: 'presta9-prod'
    containers: |
      [...]
```

## Error Handling

### Common Errors

**"Could not resolve: @bazo/deployer-client"**
- Ensure workspace dependencies are installed: `bun install`
- Build deployer-client first: `cd packages/deployer-client && bun run build`

**GitHub Action: "Configuration validation failed"**
- Check container JSON syntax
- Ensure required fields are present (name, image)
- Verify subdomain has corresponding port

**API Error: "HTTP 401"**
- Check `DEPLOY_API_TOKEN` secret is set correctly
- Verify token has not expired

**API Error: "HTTP 400"**
- Configuration validation failed server-side
- Check API documentation for valid values
- Enable debug mode to see full request payload

## Best Practices

1. **Always validate configuration** before deploying (use `validateConfig()`)
2. **Use TypeScript** for type safety when possible
3. **Format code** before committing (`bun run format`)
4. **Build before testing** GitHub Action in workflows
5. **Keep container config simple** - add complexity only when needed
6. **Document non-obvious configurations** in code comments
7. **Test with staging** before production deployments

## Code Style

- **Formatting:** Biome with 2-space indentation, double quotes
- **Naming:** camelCase for variables/functions, PascalCase for types/classes
- **Imports:** Use `.ts` extensions in source (stripped during build)
- **Exports:** Named exports preferred, default exports for React components only
- **Comments:** JSDoc for public APIs, inline comments for complex logic

## Deployment Workflow

1. Make changes to source files in `packages/*/src/`
2. Format code: `bun run format`
3. Build packages: `bun run build`
4. Test in actual workflow (push to GitHub)
5. Verify deployment via API response or Docker Swarm

## Version Management

Both packages use semantic versioning:
- Current version: `0.1.0`
- Update version in `package.json` when publishing changes
- Document breaking changes in README

## Related Projects

- **PrestaShop 9 Deployment:** `/Users/bazo/apps/bazo/presta-9/`
- **Deployment API:** `https://deploy.brainzdev.com`
- **Container Registry:** `ghcr.io/bazo/prestashop/*`

## Support & Documentation

- **Deployer Client README:** `packages/deployer-client/README.md`
- **GitHub Action README:** `packages/github-action/README.md`
- **Bun Documentation:** `node_modules/bun-types/docs/`
- **API Platform:** Contact infrastructure team

## Working Directory

- Project root: `/Users/bazo/apps/bazo/deployer/`
- Integrated with: `/Users/bazo/apps/bazo/presta-9/` (GitHub workflows)
