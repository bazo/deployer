# @bazo/deployer-client

TypeScript/JavaScript client library for deploying applications to Docker Swarm via the Brainz deployment API.

## Installation

```bash
bun add @bazo/deployer-client
```

## Usage

### Basic Example

```typescript
import { DeployerClient } from "@bazo/deployer-client";

const deployer = new DeployerClient(
  process.env.DEPLOY_API_TOKEN!,
  "b68f7c30-688e-473b-bfff-697fb50a2081"
);

const response = await deployer.deploy({
  stack_name: "myapp-prod",
  network: "traefik-public",
  containers: [
    {
      name: "web",
      image: "nginx:latest",
      subdomain: "www",
      port: 80,
      replicas: 2,
      env: {
        ENVIRONMENT: "production"
      }
    }
  ]
});

if (response.success) {
  console.log("Deployed successfully:", response.deployment_id);
} else {
  console.error("Deployment failed:", response.error);
}
```

### Multi-Container Setup

```typescript
const response = await deployer.deploy({
  stack_name: "presta9-prod",
  network: "traefik-public",
  containers: [
    {
      name: "php",
      image: "ghcr.io/bazo/prestashop/php:latest",
      replicas: 2,
      volumes: [
        { source: "prestashop-socket", target: "/run/php" },
        { source: "prestashop-var", target: "/www/var" }
      ],
      resources: {
        limits: { cpus: "2", memory: "2G" },
        reservations: { cpus: "0.5", memory: "512M" }
      },
      env: {
        PHP_ENV: "production"
      }
    },
    {
      name: "web",
      image: "ghcr.io/bazo/prestashop/nginx:latest",
      subdomain: "shop",
      port: 80,
      replicas: 2,
      volumes: [
        { source: "prestashop-socket", target: "/run/php" }
      ]
    }
  ]
});
```

### Configuration Validation

```typescript
const errors = deployer.validateConfig({
  stack_name: "myapp",
  network: "traefik-public",
  containers: [
    {
      name: "web",
      image: "nginx:latest",
      subdomain: "www"
      // Missing port - validation will catch this
    }
  ]
});

if (errors.length > 0) {
  console.error("Configuration errors:", errors);
}
```

## API

### `DeployerClient`

#### Constructor

```typescript
new DeployerClient(apiKey: string, appId: string, options?: DeployerOptions)
```

**Parameters:**
- `apiKey` - API authentication token
- `appId` - Application UUID
- `options` - Optional configuration:
  - `apiEndpoint` - API base URL (default: `https://deploy.brainzdev.com`)
  - `timeout` - Request timeout in ms (default: `30000`)
  - `debug` - Enable debug logging (default: `false`)

#### Methods

##### `deploy(deployment: DeploymentConfig): Promise<DeploymentResponse>`

Deploy application with the given configuration.

**Returns:**
```typescript
{
  success: boolean;
  message?: string;
  deployment_id?: string;
  error?: string;
}
```

##### `validateConfig(deployment: DeploymentConfig): string[]`

Validate deployment configuration before deploying.

**Returns:** Array of validation error messages (empty if valid)

## Types

### `DeploymentConfig`

```typescript
interface DeploymentConfig {
  stack_name: string;
  network: string;
  containers: ContainerConfig[];
}
```

### `ContainerConfig`

```typescript
interface ContainerConfig {
  name: string;
  image: string;
  subdomain?: string;
  port?: number;
  replicas?: number;
  env?: Record<string, string>;
  volumes?: VolumeConfig[];
  resources?: ResourceConfig;
  healthCheck?: HealthCheckConfig;
  command?: string[];
  entrypoint?: string[];
}
```

See full type definitions in the source code.

## License

MIT
