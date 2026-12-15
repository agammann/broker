# Broker

**Agent access. Your rules.**

**[See the saved invoice result and how to revoke access](docs/saved-result.md)** · Read-only, no setup or replay required.

**[Fictional demo](https://broker-access.alx21.chatgpt.site/) · No private vaults on this site** · [Self-hosted v1.0.3](https://github.com/agammann/broker/releases/tag/v1.0.3) · [Installation](docs/INSTALL.md) · [Documentation](docs/README.md)

Broker is a service you run yourself to give AI agents narrowly scoped account access. You enroll credentials privately and choose the allowed operation. Broker checks permission, handles authentication and the browser session, and returns structured invoice records through MCP.

**Version 1.0.3: a self-hosted account-access service for a single owner.** Run the complete owner, vault, policy and MCP workflow against the bundled synthetic invoice portal, then build a separately verified adapter for your own integration. Only that bundled portal is implemented. The public website is a fictional browser simulation maintained separately; it does not host private vaults.

## From the sample to a real account

The public sample uses fictional invoices. It cannot connect a real account. For a local walkthrough, use the [bundled test portal](docs/INSTALL.md#try-the-bundled-test-portal) with fixture credentials only.

Before using real data, you need an owner-controlled installation isolated from agents, permission to access the specific portal and a separately implemented adapter. [Review the integration prerequisites](docs/ADAPTERS.md#add-a-real-integration) with the portal owner, starting with scoped API or delegated access. Keep unattended access disabled until the adapter and account identity have been verified. No real adapter ships with Broker.

## Start here

| You want to…                                       | Start with…                                                                          |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Understand the idea without installing anything    | [Public website and interactive sample](https://broker-access.alx21.chatgpt.site/)   |
| Run the owner dashboard locally                    | [Windows installation](docs/INSTALL.md#windows-first-run)                            |
| Exercise the complete account and invoice workflow | [Bundled test portal walkthrough](docs/INSTALL.md#try-the-bundled-test-portal)       |
| Run the services in containers                     | [Docker Compose](docs/INSTALL.md#docker-compose)                                     |
| Connect an MCP client                              | [MCP setup and first invoice read](docs/MCP.md)                                      |
| Review implementation and limitations              | [Security model](docs/SECURITY.md) and [verification evidence](docs/VERIFICATION.md) |

## What Broker does

1. **You define access.** Enroll an account privately, register an agent, and grant a specific operation with dates, expiration, and optional approval.
2. **Broker enforces it.** The trusted service checks policy before authentication, before reads, and before returning results.
3. **The agent gets the result.** The MCP interface returns invoice records. It does not export account passwords, authenticator secrets, or cookies.
4. **You can stop access.** Revoke a grant or an account, rotate an agent credential, or lock the vault. Revoking an account also revokes its grants; after reconnecting it, create grants deliberately. Replacing credentials on a connected account stops current work but preserves grants. A previously disabled account requires new grants when recovered, including after an interrupted replacement. Information already returned cannot be recalled.

The application includes an owner dashboard, an encrypted SQLite vault, a separate agent gateway, six MCP tools, temporary Chromium sessions, activity history, and encrypted backup and restore.

## Get the source

Download `broker_1.0.3_source.zip`, `release-manifest.json` and `SHA256SUMS` from [v1.0.3](https://github.com/agammann/broker/releases/tag/v1.0.3). Check the ZIP with `Get-FileHash -Algorithm SHA256` on Windows or `sha256sum` on Linux, compare the filename and hash with `SHA256SUMS`, and extract into a new directory. The manifest records the exact source commit, tree and container inputs. The extracted `broker-1.0.3` directory includes the frozen lockfile, MIT license, migrations and all installation guides.

Developers can also clone the release:

```sh
git clone --branch v1.0.3 https://github.com/agammann/broker.git
cd broker
```

For the published v1.0.3 archive and this checkout, use Node **24.19.0 or newer within 24.x**, or Node **26.13.1 or newer within 26.x**, and pnpm **11.19.0**. The older v1.0.1 archive requires Node 24.19.0 or newer within 24.x. Continue with the [installation guide](docs/INSTALL.md), which covers private initialization, filesystem permissions, service startup, and expected results. No AI API key is needed for the bundled workflow.

A default installation has an empty, locked vault and no enabled adapter. That is expected. Use the opt-in test portal instructions to retrieve synthetic invoices.

## Repository map

| Location                                                      | Purpose                                                  |
| ------------------------------------------------------------- | -------------------------------------------------------- |
| [src/ui](src/ui)                                              | Owner dashboard                                          |
| [src/core](src/core)                                          | Vault, database, policy, and session lifecycle           |
| [src/server](src/server)                                      | Owner service and agent gateway                          |
| [src/mcp](src/mcp)                                            | MCP bridge and example client                            |
| [src/adapters](src/adapters) and [src/fixtures](src/fixtures) | Restricted browser adapter and synthetic portal          |
| [tests](tests)                                                | Unit, integration, browser, and manual Compose checks    |
| [deploy](deploy) and [compose.yaml](compose.yaml)             | Container configuration and sandbox policy               |
| [docs](docs/README.md)                                        | Setup, operation, compatibility, and verification guides |

The public visitor website is maintained separately from this application checkout. [Development instructions](CONTRIBUTING.md) explain the local checks and test artifacts. [Release notes](CHANGELOG.md) and the [implementation checklist](PLAN.md) record status and remaining integration work.

See [v1 verification](docs/verification-v1.md) for the tested newcomer and recovery workflow. [Historical verification](docs/verification-2026-10-02.md) retains the October 2 malformed-token regression. [GitHub Actions](https://github.com/agammann/broker/actions/workflows/check.yml) checks Windows, Linux, fresh source extraction and disposable Compose.

## Deployment boundary

Run Broker under an owner-controlled OS account or dedicated host. Agents must not have access to its administrator account, vault files, internal credentials, owner browser, or Docker socket. Running every component under one OS identity is a development topology, not filesystem isolation.

Delegating both password and TOTP removes the independence of a human-held second factor. Read the [security model](docs/SECURITY.md) before changing deployment boundaries. Passing tests is not an independent security certification.

## Licensing

Broker’s original source is available under the [MIT license](LICENSE). You can use, modify and distribute it with the license notice. Third-party components retain their own licenses; the Playwright-derived sandbox profile and notice are in [deploy/NOTICE.md](deploy/NOTICE.md).
