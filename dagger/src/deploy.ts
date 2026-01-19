/**
 * Deploy Module for Dagger
 *
 * Integrates Pulumi deployments into the Dagger pipeline.
 * Enables `dagger call deploy` to provision and update infrastructure.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 * @see docs/active/tickets/S26-005-railway-cloudflare-config.md
 */
import { dag, Directory, Secret, object, func } from "@dagger.io/dagger"

/**
 * Deploy infrastructure using Pulumi
 *
 * Orchestrates Railway + Cloudflare provisioning via Pulumi stacks.
 * Works identically locally and in CI (GitHub Actions).
 */
@object()
export class Deploy {
  /**
   * Run Pulumi up for all infrastructure stacks
   *
   * Provisions Railway services (Vendure, Directus, Postgres, Redis, n8n)
   * and Cloudflare Pages (storefront hosting).
   *
   * @param source - Repository source directory
   * @param stack - Pulumi stack name (dev, prod)
   * @param pulumiToken - Pulumi access token
   * @param railwayToken - Railway API token
   * @param cloudflareToken - Cloudflare API token with Pages permissions
   */
  @func()
  async pulumi(
    source: Directory,
    stack: string,
    pulumiToken: Secret,
    railwayToken: Secret,
    cloudflareToken: Secret
  ): Promise<string> {
    const results: string[] = []

    // Railway stack - backend services
    results.push("=== Railway Infrastructure ===")
    const railwayResult = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("RAILWAY_TOKEN", railwayToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/railway")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack, "--create"])
      .withExec(["pulumi", "up", "--yes", "--skip-preview"])
      .stdout()
    results.push(railwayResult)

    // Cloudflare stack - storefront hosting
    results.push("\n=== Cloudflare Infrastructure ===")
    const cloudflareResult = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("CLOUDFLARE_API_TOKEN", cloudflareToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/cloudflare")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack, "--create"])
      .withExec(["pulumi", "up", "--yes", "--skip-preview"])
      .stdout()
    results.push(cloudflareResult)

    return results.join("\n")
  }

  /**
   * Preview infrastructure changes without applying
   *
   * Runs `pulumi preview` on both stacks to show what would change.
   * Use this before deploying to verify the expected changes.
   *
   * @param source - Repository source directory
   * @param stack - Pulumi stack name (dev, prod)
   * @param pulumiToken - Pulumi access token
   */
  @func()
  async preview(
    source: Directory,
    stack: string,
    pulumiToken: Secret
  ): Promise<string> {
    const results: string[] = []

    // Railway preview
    results.push("=== Railway Preview ===")
    const railwayPreview = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/railway")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack, "--create"])
      .withExec(["pulumi", "preview"])
      .stdout()
    results.push(railwayPreview)

    // Cloudflare preview
    results.push("\n=== Cloudflare Preview ===")
    const cloudflarePreview = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/cloudflare")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack, "--create"])
      .withExec(["pulumi", "preview"])
      .stdout()
    results.push(cloudflarePreview)

    return results.join("\n")
  }

  /**
   * Destroy infrastructure for a stack
   *
   * Tears down all resources managed by Pulumi.
   * Destroys Cloudflare first (frontend), then Railway (backend).
   *
   * @param source - Repository source directory
   * @param stack - Pulumi stack name (dev, prod)
   * @param pulumiToken - Pulumi access token
   * @param railwayToken - Railway API token
   * @param cloudflareToken - Cloudflare API token
   */
  @func()
  async destroy(
    source: Directory,
    stack: string,
    pulumiToken: Secret,
    railwayToken: Secret,
    cloudflareToken: Secret
  ): Promise<string> {
    const results: string[] = []

    // Destroy Cloudflare first (depends on nothing)
    results.push("=== Destroying Cloudflare ===")
    const cloudflareResult = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("CLOUDFLARE_API_TOKEN", cloudflareToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/cloudflare")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "destroy", "--yes"])
      .stdout()
    results.push(cloudflareResult)

    // Destroy Railway
    results.push("\n=== Destroying Railway ===")
    const railwayResult = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("RAILWAY_TOKEN", railwayToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/railway")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "destroy", "--yes"])
      .stdout()
    results.push(railwayResult)

    return results.join("\n")
  }

  /**
   * Get infrastructure outputs for a stack
   *
   * Retrieves Pulumi stack outputs (URLs, IDs, etc.) without making changes.
   *
   * @param source - Repository source directory
   * @param stack - Pulumi stack name (dev, prod)
   * @param pulumiToken - Pulumi access token
   */
  @func()
  async outputs(
    source: Directory,
    stack: string,
    pulumiToken: Secret
  ): Promise<string> {
    const results: string[] = []

    // Railway outputs
    results.push("=== Railway Outputs ===")
    const railwayOutputs = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/railway")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "stack", "output", "--json"])
      .stdout()
    results.push(railwayOutputs)

    // Cloudflare outputs
    results.push("\n=== Cloudflare Outputs ===")
    const cloudflareOutputs = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/cloudflare")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "stack", "output", "--json"])
      .stdout()
    results.push(cloudflareOutputs)

    return results.join("\n")
  }

  /**
   * Refresh infrastructure state
   *
   * Syncs Pulumi state with actual cloud resources.
   * Use this to detect drift between Pulumi state and reality.
   *
   * @param source - Repository source directory
   * @param stack - Pulumi stack name (dev, prod)
   * @param pulumiToken - Pulumi access token
   * @param railwayToken - Railway API token
   * @param cloudflareToken - Cloudflare API token
   */
  @func()
  async refresh(
    source: Directory,
    stack: string,
    pulumiToken: Secret,
    railwayToken: Secret,
    cloudflareToken: Secret
  ): Promise<string> {
    const results: string[] = []

    // Railway refresh
    results.push("=== Railway Refresh ===")
    const railwayRefresh = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("RAILWAY_TOKEN", railwayToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/railway")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "refresh", "--yes"])
      .stdout()
    results.push(railwayRefresh)

    // Cloudflare refresh
    results.push("\n=== Cloudflare Refresh ===")
    const cloudflareRefresh = await dag
      .container()
      .from("pulumi/pulumi-nodejs:latest")
      .withSecretVariable("PULUMI_ACCESS_TOKEN", pulumiToken)
      .withSecretVariable("CLOUDFLARE_API_TOKEN", cloudflareToken)
      .withMountedDirectory("/app", source)
      .withWorkdir("/app/infra/cloudflare")
      .withExec(["npm", "install"])
      .withExec(["pulumi", "stack", "select", stack])
      .withExec(["pulumi", "refresh", "--yes"])
      .stdout()
    results.push(cloudflareRefresh)

    return results.join("\n")
  }
}
