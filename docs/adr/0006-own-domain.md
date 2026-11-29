# 0006: The site moves to its own domain

Status: accepted, 29 November 2026.

## Context

The site first went live on 28 November 2026 at the Worker's workers.dev address, marked so that search engines would leave it alone (record 0005). Its intended address, alexandria.milux.co.uk, was still serving an earlier paid service. The owner has since dealt with that service's customer and decided the address moves to this site.

## Decision

- `wrangler.jsonc` binds alexandria.milux.co.uk to the Worker as a custom domain. The workers.dev address stays on, because pull request previews use it.
- The `noindex` tag is removed from every page and `robots.txt` allows everything. Each page carries a canonical link to its address on alexandria.milux.co.uk, so the workers.dev copy is not treated as a second site.
- After each production deploy the pipeline runs the deploy check against alexandria.milux.co.uk as well as the workers.dev address.

## Consequences

- The earlier service no longer answers at this address. Closing it down is the owner's and is not done from this repository.
- The connector's address is https://alexandria.milux.co.uk/mcp. The workers.dev connector address keeps working.
- The first binding of the domain replaces the DNS records that pointed at the earlier service. If the deploy cannot replace them, they are removed in the Cloudflare dashboard by the owner and the deploy is run again.
