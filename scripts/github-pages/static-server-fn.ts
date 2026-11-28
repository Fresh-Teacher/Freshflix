// GitHub Pages build only: runs movie-data functions in the browser because static hosting has no server.
/* eslint-disable @typescript-eslint/no-explicit-any */
export function createServerFn(_options?: unknown) {
  let validate: ((input: unknown) => any) | undefined;
  const builder: any = {
    inputValidator(fn: (input: unknown) => any) {
      validate = fn;
      return builder;
    },
    handler(fn: (ctx: { data: any }) => any) {
      return async (options?: { data?: unknown }) =>
        fn({ data: validate ? validate(options?.data) : options?.data });
    },
  };
  return builder;
}
