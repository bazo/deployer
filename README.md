# bazo Deployer

Bun monorepo for deploying containerized applications to Docker Swarm via the Brainz deployment API.

[![GitHub Release](https://img.shields.io/github/v/release/bazo/deployer)](https://github.com/bazo/deployer/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Packages

### [@bazo/deployer-client](./packages/deployer-client)
TypeScript/JavaScript client library for programmatic deployments.

**Install:**
```bash
bun add @bazo/deployer-client
# or
npm install @bazo/deployer-client
```

**Usage:**
```typescript
import { DeployerClient } from "@bazo/deployer-client";

const client = new DeployerClient(apiKey, appId);
await client.deploy({
  stack_name: "myapp-prod",
  network: "traefik-public",
  containers: [...]
});
```

### [@bazo/github-action-deploy](./packages/github-action)
GitHub Action for automated CI/CD deployments.

**Usage:**
```yaml
- uses: bazo/deployer@v1
  with:
    api-token: ${{ secrets.DEPLOY_API_TOKEN }}
    app-id: 'your-app-id'
    stack-name: 'myapp-prod'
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

## Quick Start

### Development

```bash
# Install dependencies
bun install

# Build all packages
bun run build

# Format code
bun run format

# Lint code
bun run lint
```

### Using the GitHub Action

1. **In your workflow file:**
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Docker Swarm
        uses: bazo/deployer@v1
        with:
          api-token: ${{ secrets.DEPLOY_API_TOKEN }}
          app-id: ${{ secrets.APP_ID }}
          stack-name: 'myapp-prod'
          network: 'traefik-public'
          containers: |
            [
              {
                "name": "app",
                "image": "ghcr.io/myorg/myapp:${{ github.sha }}",
                "subdomain": "app",
                "port": 8080,
                "replicas": 2
              }
            ]
```

2. **Set GitHub secrets:**
   - `DEPLOY_API_TOKEN` - Your deployment API token
   - `APP_ID` - Your application UUID

## Publishing

This repository uses GitHub Actions to automatically publish packages to GitHub Packages.

### Automatic Publishing

1. **Create a new release:**
```bash
git tag v1.0.0
git push origin v1.0.0
```

2. **Or use GitHub's UI:**
   - Go to Releases → Create new release
   - Create a new tag (e.g., `v1.0.0`)
   - Publish release

The workflow will automatically:
- Build both packages
- Publish to GitHub Packages (@bazo scope)
- Create a release branch with the built action
- Update major version tags (v1, v2, etc.)

### Manual Publishing

Trigger the workflow manually:

1. Go to Actions → Publish Packages
2. Click "Run workflow"
3. Enter the version (e.g., `1.0.0`)

## Using Published Packages

### NPM Package

```bash
# Configure GitHub Packages registry (one-time setup)
echo "@bazo:registry=https://npm.pkg.github.com" >> .npmrc

# Install
bun add @bazo/deployer-client
```

```typescript
import { DeployerClient } from "@bazo/deployer-client";

const client = new DeployerClient(
  process.env.DEPLOY_API_TOKEN,
  process.env.APP_ID
);

const result = await client.deploy({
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

console.log(result.success ? "Deployed!" : result.error);
```

### GitHub Action

Use specific version:
```yaml
- uses: bazo/deployer@v1.0.0
```

Use major version (recommended):
```yaml
- uses: bazo/deployer@v1
```

Use latest:
```yaml
- uses: bazo/deployer@main
```

## Documentation

- [Deployer Client README](./packages/deployer-client/README.md)
- [GitHub Action README](./packages/github-action/README.md)
- [CLAUDE.md](./CLAUDE.md) - Detailed project documentation

## Features

- ✅ **Type-Safe**: Full TypeScript support with exported types
- ✅ **Validated**: Configuration validation before deployment
- ✅ **Multi-Container**: Support for complex multi-container setups
- ✅ **Resources**: CPU/Memory limits and reservations
- ✅ **Health Checks**: Container health monitoring
- ✅ **Volumes**: Persistent storage configuration
- ✅ **Environment**: Environment variable management
- ✅ **CI/CD Ready**: GitHub Action for automated deployments

## Architecture

```
deployer/
├── packages/
│   ├── deployer-client/       # NPM package
│   │   ├── src/
│   │   │   ├── types.ts        # TypeScript types
│   │   │   ├── client.ts       # DeployerClient class
│   │   │   └── index.ts        # Exports
│   │   └── dist/               # Built output
│   └── github-action/          # GitHub Action
│       ├── src/
│       │   └── index.ts        # Action entrypoint
│       ├── action.yml          # Action metadata
│       └── dist/               # Bundled action
├── .github/
│   └── workflows/
│       └── publish.yml         # Publishing workflow
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `bun run format` and `bun run lint`
5. Build with `bun run build`
6. Submit a pull request

## Version Management

This project uses semantic versioning:
- **Major** (v1, v2): Breaking changes
- **Minor** (v1.1, v1.2): New features, backwards compatible
- **Patch** (v1.0.1, v1.0.2): Bug fixes

## License

MIT © bazo

## Support

- [Issues](https://github.com/bazo/deployer/issues)
- [Discussions](https://github.com/bazo/deployer/discussions)

## Related Projects

- [PrestaShop 9 Deployment](https://github.com/bazo/prestashop) - Uses this deployer
