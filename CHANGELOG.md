# Release notes

## 1.0.4

- At the exact expiration time, the dashboard marks the agent expired and disables credential rotation.

## 1.0.3

- Show access grants and revocation controls in Approvals and explain what is required to connect a real account.

## 1.0.2

- Deliver the previously unreleased Node 26 support, Node 24 declaration and vault/backup compatibility checks, request-state UI recovery and polling/rate-limit regressions. Node 24.19+ within 24.x remains supported; Node 26 requires 26.13.1+ within 26.x. Migration 001, vault and backup formats, and the six-tool interface are unchanged.
- Patch Vite 8.3.3 to 8.3.7 with patched Rolldown. The upstream advisory concerns explicitly network-exposed development servers; Broker’s development configuration binds loopback and production serves built assets. No production exploitation is claimed.
- Align source downloads and MCP metadata with this delivery and clarify consumer tool paths and the distinction between Node-runtime compatibility and unverified cross-schema migration.

## 1.0.1

- Preserve owner account access decisions across recovery and grant changes, and clarify recovery in the dashboard.

## 1.0.0

- Release the self-hosted owner dashboard, encrypted vault, policy-controlled gateway and six-tool stdio MCP workflow as a developer starter. The bundled synthetic invoice portal is the only implemented adapter; the public website remains a separate fictional sample.
- Keep Sign out available on narrow screens, including 320px layouts.
- Clear cached dashboard state after restore or sign-out, return the next login to Overview, and avoid requesting protected state after those actions invalidate the owner session.
- Leave a cancelled restore unchanged without displaying a restoration success message.
- Update compatible dependencies, including the MCP SDK and patchable transitive packages, and pin the tested direct versions.
- Add the MIT license, exact source ZIP and manifest/checksums, fresh extraction checks, and a guarded immutable release workflow.
- Clarify installation, supported platforms, encrypted recovery and same-version update boundaries. Migration 001 remains the only database schema; no third-party integration or cross-schema upgrade is included.

## Earlier release-candidate changes

- Close the current delivery scope as a tested self-hosted release candidate with the bundled synthetic portal. Real external account integration is deferred; no additional provider is included.

- Fix MCP gateway URLs with a trailing slash producing a route-not-found response. The regression exercises both URL forms through the actual MCP and browser workflow.
- Make tests portable to a fresh checkout by using OS temporary directories and Playwright's artifact directory.
- Expand the disposable Compose check to enforce owner approval, denial and blocked access after revocation.
- Reorganize installation, MCP and troubleshooting instructions, and add a documentation index and development guide. Record the September 19 website, native and container verification with explicit real-service limitations.

## 0.1.0-rc.1

Initial self-hosted Broker core for a single owner, multiple accounts and multiple agents. Includes private enrollment, wrapped-key encrypted vault, owner administration, strict six-tool MCP bridge, authenticated gateway, trusted policy enforcement, single-use approvals, ephemeral browser sessions, fixed-destination networking, invoice retrieval, revocation, local audit/metrics, encrypted backup/restore, migration and deployment documentation.

The included adapter is **the bundled synthetic test portal only**. Real compatibility has not been implemented or inferred. The default installation does not enable fixture mode.

### Historical release-candidate integration goals

Version 1.0.0 above intentionally ships the supported developer starter. The following goals belonged to the earlier real-portal release plan and remain outside its scope.

- Owner must select a real invoice portal. Review official API/delegated-access options before implementing browser login.
- At least one real integration must be implemented and verified through privately enrolled, authorized access before calling the first usable release complete.
- A second owner-selected integration remains the next compatibility milestone.
- Private remote HTTPS deployment requires verification in the owner's network and certificate environment.
- No independent security audit or penetration test has been performed. Public repository visibility does not establish production security.
- Licensing and commercial distribution terms remain the owner's decision.

### Operational limitations

- Owner unlock is required after every restart. Lock cancels work and closes local sessions; remote logout is separately reported.
- No local QR decoding in this candidate. Use private base32 or otpauth URI enrollment.
- No external telemetry, scheduler, chatbot, cookie-export or arbitrary browser/fetch tools.
- Browser and vault share the trusted service boundary; host administrator compromise or a trusted worker compromise can expose secrets.
- Same-version restart/migration and encrypted recovery are tested. Cross-version database downgrade is not claimed tested because this is the first schema version.

See [verification evidence](docs/VERIFICATION.md) for exact checks and platform status.
