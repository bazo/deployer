// src/client.ts
class DeployerClient {
  apiKey;
  appId;
  apiEndpoint;
  timeout;
  debug;
  constructor(apiKey, appId, options = {}) {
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
  async deploy(deployment) {
    const payload = {
      app_id: this.appId,
      deployment
    };
    this.log("Deploying application:", {
      appId: this.appId,
      stackName: deployment.stack_name,
      containers: deployment.containers.length
    });
    try {
      const controller = new AbortController;
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);
      const response = await fetch(`${this.apiEndpoint}/api/deployments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const data = await response.json();
      if (!response.ok) {
        this.log("Deployment failed:", {
          status: response.status,
          data
        });
        return {
          success: false,
          error: data.error || data.message || `HTTP ${response.status}`
        };
      }
      this.log("Deployment successful:", data);
      return {
        success: true,
        message: data.message,
        deployment_id: data.deployment_id || data.id
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === "AbortError") {
          return {
            success: false,
            error: `Request timeout after ${this.timeout}ms`
          };
        }
        return {
          success: false,
          error: error.message
        };
      }
      return {
        success: false,
        error: "Unknown error occurred"
      };
    }
  }
  validateConfig(deployment) {
    const errors = [];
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
  log(message, data) {
    if (this.debug) {
      console.log(`[DeployerClient] ${message}`, data || "");
    }
  }
}
export {
  DeployerClient
};
