/**
 * Container configuration for Docker Swarm deployment
 */
export interface ContainerConfig {
    /** Container name */
    name: string;
    /** Docker image (e.g., "nginx:latest" or "ghcr.io/org/app:tag") */
    image: string;
    /** Subdomain for Traefik routing (optional, for web-facing containers) */
    subdomain?: string;
    /** Container port to expose */
    port?: number;
    /** Number of replicas for the service */
    replicas?: number;
    /** Environment variables */
    env?: Record<string, string>;
    /** Volume mounts */
    volumes?: VolumeConfig[];
    /** Resource limits and reservations */
    resources?: ResourceConfig;
    /** Health check configuration */
    healthCheck?: HealthCheckConfig;
    /** Container command override */
    command?: string[];
    /** Container entrypoint override */
    entrypoint?: string[];
}
/**
 * Volume mount configuration
 */
export interface VolumeConfig {
    /** Volume source name */
    source: string;
    /** Mount target path in container */
    target: string;
    /** Volume type (default: "volume") */
    type?: "volume" | "bind" | "tmpfs";
    /** Read-only mount */
    readonly?: boolean;
}
/**
 * Resource configuration for container
 */
export interface ResourceConfig {
    /** Resource limits */
    limits?: {
        cpus?: string;
        memory?: string;
    };
    /** Resource reservations */
    reservations?: {
        cpus?: string;
        memory?: string;
    };
}
/**
 * Health check configuration
 */
export interface HealthCheckConfig {
    /** Health check command */
    test: string[];
    /** Interval between checks */
    interval?: string;
    /** Timeout for each check */
    timeout?: string;
    /** Number of retries before unhealthy */
    retries?: number;
    /** Start period before checks begin */
    startPeriod?: string;
}
/**
 * Deployment configuration
 */
export interface DeploymentConfig {
    /** Stack name for Docker Swarm */
    stack_name: string;
    /** Docker network name (usually "traefik-public") */
    network: string;
    /** Array of containers to deploy */
    containers: ContainerConfig[];
}
/**
 * Complete deployment request payload
 */
export interface DeploymentRequest {
    /** Application ID from deployment service */
    app_id: string;
    /** Deployment configuration */
    deployment: DeploymentConfig;
}
/**
 * Deployment response from API
 */
export interface DeploymentResponse {
    success: boolean;
    message?: string;
    deployment_id?: string;
    error?: string;
}
/**
 * Deployer client options
 */
export interface DeployerOptions {
    /** API endpoint (default: "https://deploy.brainzdev.com") */
    apiEndpoint?: string;
    /** Request timeout in milliseconds (default: 30000) */
    timeout?: number;
    /** Enable debug logging */
    debug?: boolean;
}
