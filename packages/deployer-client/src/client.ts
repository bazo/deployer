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
export class DeployerClient {
	private apiKey: string;
	private appId: string;
	private apiEndpoint: string;
	private timeout: number;
	private debug: boolean;

	/**
	 * Create a new deployer client
	 *
	 * @param apiKey - API authentication key
	 * @param appId - Application UUID
	 * @param options - Optional configuration
	 */
	constructor(apiKey: string, appId: string, options: DeployerOptions = {}) {
		if (!apiKey) {
			throw new Error("API key is required");
		}
		if (!appId) {
			throw new Error("App ID is required");
		}

		this.apiKey = apiKey;
		this.appId = appId;
		this.apiEndpoint = options.apiEndpoint || "https://deploy.brainzdev.com";
		this.timeout = options.timeout || 30000;
		this.debug = options.debug || false;
	}

	/**
	 * Deploy application with the given configuration
	 *
	 * @param deployment - Deployment configuration
	 * @returns Deployment response
	 */
	async deploy(deployment: DeploymentRequest["deployment"]): Promise<DeploymentResponse> {
		const payload: DeploymentRequest = {
			app_id: this.appId,
			deployment,
		};

		this.log("Deploying application:", {
			appId: this.appId,
			stackName: deployment.stack_name,
			containers: deployment.containers.length,
		});

		try {
			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), this.timeout);

			const response = await fetch(`${this.apiEndpoint}/api/deployments`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${this.apiKey}`,
				},
				body: JSON.stringify(payload),
				signal: controller.signal,
			});

			clearTimeout(timeoutId);

			const data = (await response.json()) as Record<string, unknown>;

			if (!response.ok) {
				this.log("Deployment failed:", {
					status: response.status,
					data,
				});

				return {
					success: false,
					error: (data.error as string) || (data.message as string) || `HTTP ${response.status}`,
				};
			}

			this.log("Deployment successful:", data);

			return {
				success: true,
				message: data.message as string | undefined,
				deployment_id: (data.deployment_id as string) || (data.id as string),
			};
		} catch (error) {
			if (error instanceof Error) {
				if (error.name === "AbortError") {
					return {
						success: false,
						error: `Request timeout after ${this.timeout}ms`,
					};
				}

				return {
					success: false,
					error: error.message,
				};
			}

			return {
				success: false,
				error: "Unknown error occurred",
			};
		}
	}

	/**
	 * Validate deployment configuration
	 *
	 * @param deployment - Deployment configuration to validate
	 * @returns Array of validation errors (empty if valid)
	 */
	validateConfig(deployment: DeploymentRequest["deployment"]): string[] {
		const errors: string[] = [];

		if (!deployment.stack_name) {
			errors.push("stack_name is required");
		}

		if (!deployment.network) {
			errors.push("network is required");
		}

		if (!deployment.containers || deployment.containers.length === 0) {
			errors.push("At least one container is required");
		}

		deployment.containers?.forEach((container, index) => {
			if (!container.name) {
				errors.push(`Container ${index}: name is required`);
			}

			if (!container.image) {
				errors.push(`Container ${index}: image is required`);
			}

			if (container.subdomain && !container.port) {
				errors.push(`Container ${index}: port is required when subdomain is specified`);
			}
		});

		return errors;
	}

	/**
	 * Log debug messages if debug mode is enabled
	 */
	private log(message: string, data?: unknown): void {
		if (this.debug) {
			console.log(`[DeployerClient] ${message}`, data || "");
		}
	}
}
