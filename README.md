# React 19 Product Management Dashboard

Interview-ready CRUD app: React 19, Vite, Redux Toolkit, Axios (with token refresh), React Hook Form + Zod, Tailwind CSS v4, react-data-table-component. JavaScript only.

## Run it
```bash
npm install
cp .env.example .env     # already included as .env
npm run dev              # http://localhost:5173
npm run build            # production build
```
Requires Node 20+.

## Environment variables
| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API root (`https://dummyjson.com`) |
| `VITE_AUTH_ENABLED` | `true` = demo login on startup; `false` = no auth |
| `VITE_DEMO_USERNAME` / `VITE_DEMO_PASSWORD` | DummyJSON's public test user (not a real credential) |

## Folder structure
```
src/
  app/store.js                 configureStore
  redux/products/productSlice.js   state, 5 thunks, extraReducers
  services/                    axiosInstance (interceptors), authService, productService, tokenDemo
  schemas/productSchema.js     one Zod schema for add + edit
  hooks/useDebounce.js
  components/common|layout|products
  pages/                       Dashboard, ProductDetails, NotFound
  routes/AppRoutes.jsx
  utils/                       constants, helpers, tokenManager
```
Data flow: **component -> dispatch(thunk) -> productService -> axiosInstance -> API**. Components never call Axios.

## Key design points (good interview talking points)
- **Server-side pagination**: page, page size and search live in Redux. A `useEffect` in `Dashboard` dispatches `fetchProducts` when they change; the thunk computes `limit` and `skip` from state. The table uses `paginationServer` with the API's `total`.
- **Debounced search**: input is local state, `useDebounce(search, 500)` clears its timer on cleanup, and the result goes to Redux via `setSearchQuery`. The reducer resets `currentPage` to 1 only when the query actually changes. Empty query fetches `/products`.
- **Stale requests**: the effect cleanup calls `request.abort()`, and the signal is passed to Axios. Aborted rejections are ignored in the reducer, so a slow old response can't overwrite a newer one (also avoids duplicate calls under StrictMode).
- **Add/Edit share one `ProductForm`**: `mode` switches labels and behaviour. Edit uses `isDirty` to disable Update when nothing changed and submits only `dirtyFields`. `reset()` re-syncs when `initialData` changes. Validation runs `onChange` so `isValid` drives the button.
- **Zod numbers**: form inputs are strings, so a `preprocess` turns empty -> `undefined` (gives "required") and others -> `Number`.
- **Row click vs buttons**: action column uses `ignoreRowClick: true`.
- **Loading flags**: `loading` (list), `detailsLoading` (details), `mutationLoading` (add/update/delete). Fetch errors use `error`; mutation errors use `mutationError`, so only one message shows per request.

## DummyJSON does not save changes
Add/update/delete return a fake success but nothing persists, so a refetch would bring back the original data. To keep the demo coherent the slice keeps a small overlay in Redux:
- `created`: products added locally (given a unique id; update/delete/details for them never hit the API)
- `edits`: changed fields re-applied to every server response
- `deletedIds`: server products hidden after deletion

This survives navigation and refetches but not a page reload. With a real backend you would delete this overlay and refetch after mutations. The total count is approximate while the overlay is in use.

Products with no `brand` in DummyJSON show `—`; the form requires a brand, so fill it in to save an edit.

## Token refresh (`services/axiosInstance.js`)
1. Request interceptor adds `Authorization: Bearer <token>` from `tokenManager`.
2. Response interceptor: no `response` (network error) -> rejected untouched. On 401 (or 403 with a "token" message) and `_retry` not set -> set `_retry = true`.
3. A shared `refreshPromise` ensures simultaneous 401s trigger **one** refresh call.
4. New token stored -> original request retried -> result returned to the original caller.
5. Refresh failure -> tokens cleared, error rejected.
6. The refresh call uses a separate plain Axios client in `authService`, so it is never intercepted (no loops).

**Simulate an expired token**: DummyJSON product endpoints ignore auth, so click **Test token refresh** in the header. It stores a bad access token, calls `/auth/me` (which enforces auth), gets 401, refreshes, retries, and shows the result. Watch the Network tab: 401 -> `/auth/refresh` -> retried `/auth/me` 200.

## Manual test checklist
Page through the table and change rows per page; search "phone" (one request after 500ms, back on page 1); clear search; search nonsense (empty state); add a product (appears at top of page 1); open it and edit (Update disabled until a field changes); delete from the details page (returns to dashboard, item gone); visit `/products/999` and `/products/abc`; visit `/nope`.
