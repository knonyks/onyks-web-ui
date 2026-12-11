// Must run before 'prismjs' is evaluated: stops Prism from highlighting every
// <code class="language-…"> on the host page by itself.
const scope = globalThis as { Prism?: { manual?: boolean } };

scope.Prism ??= {};
scope.Prism.manual = true;
