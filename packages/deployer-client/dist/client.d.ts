import type { DeployerOptions, DeploymentRequest, DeploymentResponse } from "./types.ts";
/**
 * Deployer API Client
 *
 * Simple client for deploying applications to Docker Swarm via deployment API
 *
 * @example
 * ```typescript
 * const deployer = new DeployerClient("your-api-key", "app-uuid");
 *
 * const response = await deployer.deploy({
 *   stack_name: "myapp-prod",
 *   network: "traefik-public",
 *   containers: [
 *     {
 *       name: "web",
 *       image: "nginx:latest",
 *       subdomain: "www",
 *       port: 80,
 *       replicas: 2
 *     }
 *   ]
 * });
 * ```
 */
export declare class DeployerClient {
    private apiKey;
    private appId;
    private apiEndpoint;
    private timeout;
    private debug;
    /**
     * Create a new deployer client
     *
     * @param apiKey - API authentication key
     * @param appId - Application UUID
     * @param options - Optional configuration
     */
    constructor(apiKey: string, appId: string, options?: DeployerOptions);
    /**
     * Deploy application with the given configuration
     *
     * @param deployment - Deployment configuration
     * @returns Deployment response
     */
    deploy(deployment: DeploymentRequest["deployment"]): Promise<DeploymentResponse>;
    /**
     * Validate deployment configuration
     *
     * @param deployment - Deployment configuration to validate
     * @returns Array of validation errors (empty if valid)
     */
    validateConfig(deployment: DeploymentRequest["deployment"]): string[];
    /**
     * Log debug messages if debug mode is enabled
     */
    private log;
}
