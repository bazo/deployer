# Deploy to Docker Swarm - GitHub Action

GitHub Action for deploying containerized applications to Docker Swarm via deployment API.

## Usage

### Basic Example

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        uses: ./deployer/packages/github-action
        with:
          api-token: ${{ secrets.DEPLOY_API_TOKEN }}
          app-id: 'b68f7c30-688e-473b-bfff-697fb50a2081'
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

### Multi-Container Setup

```yaml
- name: Deploy PrestaShop
  uses: ./deployer/packages/github-action
  with:
    api-token: ${{ secrets.DEPLOY_API_TOKEN }}
    app-id: 'b68f7c30-688e-473b-bfff-697fb50a2081'
    stack-name: 'presta9-prod'
    containers: |
      [
        {
          "name": "php",
          "image": "ghcr.io/bazo/prestashop/php:${{ github.sha }}",
          "replicas": 2,
          "volumes": [
            {"source": "prestashop-socket", "target": "/run/php"},
            {"source": "prestashop-var", "target": "/www/var"}
          ],
          "resources": {
            "limits": {"cpus": "2", "memory": "2G"},
            "reservations": {"cpus": "0.5", "memory": "512M"}
          }
        },
        {
          "name": "web",
          "image": "ghcr.io/bazo/prestashop/nginx:${{ github.sha }}",
          "subdomain": "shop",
          "port": 80,
          "replicas": 2,
          "volumes": [
            {"source": "prestashop-socket", "target": "/run/php"}
          ]
        }
      ]
```

### With Environment Variables

```yaml
- name: Deploy with environment
  uses: ./deployer/packages/github-action
  with:
    api-token: ${{ secrets.DEPLOY_API_TOKEN }}
    app-id: 'b68f7c30-688e-473b-bfff-697fb50a2081'
    stack-name: 'myapp-prod'
    containers: |
      [
        {
          "name": "api",
          "image": "myapp/api:latest",
          "subdomain": "api",
          "port": 8080,
          "env": {
            "NODE_ENV": "production",
            "DATABASE_URL": "${{ secrets.DATABASE_URL }}",
            "API_KEY": "${{ secrets.API_KEY }}"
          }
        }
      ]
```

## Inputs

| Input | Required | Default | Description |
|-------|----------|---------|-------------|
| `api-token` | Yes | - | Deployment API authentication token |
| `app-id` | Yes | - | Application UUID |
| `stack-name` | Yes | - | Docker Swarm stack name |
| `network` | No | `traefik-public` | Docker network name |
| `containers` | Yes | - | JSON array of container configurations |
| `api-endpoint` | No | `https://deploy.brainzdev.com` | Deployment API endpoint |
| `timeout` | No | `30000` | Request timeout in milliseconds |
| `debug` | No | `false` | Enable debug logging |

## Outputs

| Output | Description |
|--------|-------------|
| `deployment-id` | Deployment ID from the API |
| `success` | Whether deployment succeeded (`true`/`false`) |

## Container Configuration

Each container in the `containers` array supports:

```typescript
{
  name: string;              // Container name
  image: string;             // Docker image
  subdomain?: string;        // Subdomain for Traefik routing
  port?: number;             // Container port
  replicas?: number;         // Number of replicas (default: 1)
  env?: Record<string, string>;  // Environment variables
  volumes?: Array<{          // Volume mounts
    source: string;
    target: string;
    type?: "volume" | "bind" | "tmpfs";
    readonly?: boolean;
  }>;
  resources?: {              // Resource limits
    limits?: {
      cpus?: string;
      memory?: string;
    };
    reservations?: {
      cpus?: string;
      memory?: string;
    };
  };
  healthCheck?: {            // Health check configuration
    test: string[];
    interval?: string;
    timeout?: string;
    retries?: number;
    startPeriod?: string;
  };
  command?: string[];        // Override command
  entrypoint?: string[];     // Override entrypoint
}
```

## Example Workflow

Complete workflow example with build and deploy:

```yaml
name: Build and Deploy

on:
  push:
    branches: [main, staging]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      image-tag: ${{ steps.meta.outputs.tags }}
    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to production
        uses: ./deployer/packages/github-action
        with:
          api-token: ${{ secrets.DEPLOY_API_TOKEN }}
          app-id: ${{ secrets.APP_ID }}
          stack-name: 'myapp-prod'
          containers: |
            [
              {
                "name": "app",
                "image": "${{ needs.build.outputs.image-tag }}",
                "subdomain": "app",
                "port": 8080,
                "replicas": 2
              }
            ]
```

## Development

Build the action:

```bash
cd deployer/packages/github-action
bun install
bun run build
```

## License

MIT
