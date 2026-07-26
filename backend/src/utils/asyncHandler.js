// Wraps an async Express route/controller so any rejected promise (thrown
// error) is forwarded to `next(err)` automatically — no repetitive
// try/catch in every controller. Usage (from Phase 3 onward):
//
//   router.post('/login', asyncHandler(loginController))
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next)
}
