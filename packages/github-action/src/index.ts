import * as core from "@actions/core";
import { DeployerClient } from "@bazo/deployer-client";
import type { ContainerConfig } from "@bazo/deployer-client";

/**
 * Main GitHub Action entrypoint
 */
async function run(): Promise<void> {
	try {
		// Get inputs
		const apiToken = core.getInput("api-token", { required: true });
		const appId = core.getInput("app-id", { required: true });
		const stackName = core.getInput("stack-name", { required: true });
		const network = core.getInput("network", { required: false }) || "traefik-public";
		const containersJson = core.getInput("containers", { required: true });
		const apiEndpoint = core.getInput("api-endpoint", { required: false }) || "https://deploy.brainzdev.com";
		const timeout = parseInt(core.getInput("timeout", { required: false }) || "30000", 10);
		const debug = core.getInput("debug", { required: false }) === "true";

		core.info("🚀 Starting deployment...");
		core.info(`Stack: ${stackName}`);
		core.info(`Network: ${network}`);
		core.info(`API: ${apiEndpoint}`);

		// Parse containers configuration
		let containers: ContainerConfig[];
		try {
			containers = JSON.parse(containersJson);
			core.info(`Deploying ${containers.length} container(s)`);

			containers.forEach((container, index) => {
				core.info(`  ${index + 1}. ${container.name} (${container.image})`);
			});
		} catch (error) {
			throw new Error(
				`Failed to parse containers JSON: ${error instanceof Error ? error.message : String(error)}`
			);
		}

		// Create deployer client
		const deployer = new DeployerClient(apiToken, appId, {
			apiEndpoint,
			timeout,
			debug,
		});

		// Validate configuration
		core.info("✓ Validating configuration...");
		const validationErrors = deployer.validateConfig({
			stack_name: stackName,
			network,
			containers,
		});

		if (validationErrors.length > 0) {
			core.error("Configuration validation failed:");
			validationErrors.forEach((error) => core.error(`  - ${error}`));
			throw new Error("Configuration validation failed");
		}

		// Deploy
		core.info("📦 Deploying to Docker Swarm...");
		const response = await deployer.deploy({
			stack_name: stackName,
			network,
			containers,
		});

		// Set outputs
		core.setOutput("success", response.success.toString());

		if (response.success) {
			core.info("✅ Deployment successful!");

			if (response.deployment_id) {
				core.setOutput("deployment-id", response.deployment_id);
				core.info(`Deployment ID: ${response.deployment_id}`);
			}

			if (response.message) {
				core.info(response.message);
			}
		} else {
			const errorMessage = response.error || "Unknown deployment error";
			core.setFailed(`❌ Deployment failed: ${errorMessage}`);
		}
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		core.setFailed(`❌ Action failed: ${errorMessage}`);

		if (error instanceof Error && error.stack) {
			core.debug(error.stack);
		}
	}
}

// Run the action
run();
