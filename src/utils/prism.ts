import './prism-manual';
import Prism from 'prismjs';

// Language files from 'prismjs/components' extend the global Prism
(globalThis as { Prism?: typeof Prism }).Prism = Prism;

export default Prism;
