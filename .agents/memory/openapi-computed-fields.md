---
name: OpenAPI-derived response fields must be computed server-side
description: A required field in a generated Zod response schema that has no backing DB column will 500 at request time, not fail at build/typecheck time.
---

When an OpenAPI schema marks a field as required on a list/detail response, and codegen produces a Zod schema from it (e.g. via `@workspace/api-zod`), every route handler that returns that shape must supply the field — even if it's derived (a count, an aggregate, a join) rather than a stored column.

**Why:** TypeScript/tsc has no way to catch this — the route handler compiles fine passing a plain DB row through `.parse()`. The failure only surfaces at runtime as a Zod `ZodError: invalid_type ... Required` wrapped in a 500, which the frontend sees as a generic failed request/blank UI, not a schema mismatch.

**How to apply:** After adding or changing a required field in `openapi.yaml`, grep the route handler for every place that response shape is returned and confirm the field is either a real column or explicitly computed (e.g. a `groupBy` count query) before `.parse()`. Don't just trust that codegen + typecheck passing means the endpoint works — hit it with `curl` once per changed endpoint.
