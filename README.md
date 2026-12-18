![ONYKS WebUI](https://github.com/knonyks/onyks-web-ui/blob/main/src/assets/banner.png?raw=true)

> A lightweight, fast, and modern UI component library built with **Web Components** and **Lit**.

**ONYKS WebUI** is a set of ready-made interface elements (buttons, form fields, dialogs, navigation, tables…) that you use like ordinary HTML tags:

```html
<onyks-button variant="outline">Cancel</onyks-button>
<onyks-textfield label="E-mail" type="email" required></onyks-textfield>
```

The elements are native Web Components, so they work in plain HTML and in any framework (React, Vue, Angular, Svelte…).

The project is created by the ONYKS Student Scientific Club from Warsaw University of Technology. More about the club: [https://www.onyks.elka.pw.edu.pl/](https://www.onyks.elka.pw.edu.pl/).

**📘 Documentation and live examples: [knonyks.github.io/onyks-web-ui](https://knonyks.github.io/onyks-web-ui/)**

## ✨ Features

* **⚡ Fast and small:** built on [Lit](https://lit.dev/), which updates only the parts of the page that changed.
* **🌐 Framework agnostic:** the elements are standard HTML tags, so they work everywhere.
* **📝 Work in forms:** form fields (text field, textarea, checkbox, select, calendar, file upload) send their values with `<form>`, support validation (`required`, `minlength`, `pattern`…) and `form.reset()`, like native inputs.
* **🎨 Themes:** five ready themes (dark, light, blue, green, pink), switched with one attribute, and CSS variables to adjust them.
* **⌨️ Keyboard support:** elements can be used without a mouse, and describe their state to screen readers.
* **📘 TypeScript:** written in TypeScript, with type definitions included.

## 📦 Installation

Install the package from GitHub:

```bash
npm install https://github.com/knonyks/onyks-web-ui
# or
yarn add https://github.com/knonyks/onyks-web-ui
```

## 🚀 Quick start

**1. Load the components and the stylesheet** in your JavaScript entry file:

```js
import 'onyks-web-ui';
import 'onyks-web-ui/onyks-web-ui.css';
```

Without a bundler, add the stylesheet in HTML instead:

```html
<link href="./node_modules/onyks-web-ui/dist/onyks-web-ui.css" rel="stylesheet" />
```

**2. Pick a theme** on `<body>`. It also gives the page the theme's background, text colour and font:

```html
<body data-onyks-theme="dark">  <!-- dark, light, blue, green, pink -->
```

**3. Use the elements:**

```html
<onyks-header size="2xl">Sign in</onyks-header>

<form id="sign-in">
    <onyks-textfield name="email" label="E-mail" type="email" required></onyks-textfield>
    <onyks-textfield name="password" label="Password" type="password" password-toggle required></onyks-textfield>
    <onyks-checkbox name="remember">Remember me</onyks-checkbox>
    <onyks-button type="submit">Sign in</onyks-button>
</form>

<script type="module">
    document.getElementById('sign-in').addEventListener('submit', (e) =>
    {
        e.preventDefault();
        console.log(Object.fromEntries(new FormData(e.target)));
    });
</script>
```

Elements are set with attributes, like in plain HTML, and send events you can listen to with `addEventListener`. Objects and arrays are set from JavaScript:

```js
const field = document.querySelector('onyks-textfield');
field.options = [{ label: 'Poland', value: 'PL' }, { label: 'Germany', value: 'DE' }];
field.addEventListener('option-selected', (e) => console.log(e.detail.value));
```

The attributes, events and methods of every element are described in the [documentation](https://knonyks.github.io/onyks-web-ui/).

### Using a framework

* **React 19+**: use the tags directly in JSX. Older React versions pass objects and arrays and listen to events only through a `ref`.
* **Vue**: tell the compiler the tags are custom elements: `compilerOptions.isCustomElement = (tag) => tag.startsWith('onyks-')`.
* **Angular**: add `CUSTOM_ELEMENTS_SCHEMA` to the component or module that uses the tags.

## 🧩 Components

| Component | Tag | What it is |
|---|---|---|
| [Alert](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-alert--docs) | `<onyks-alert>` | A message box for feedback: info, success, warning, error |
| [Avatar](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-avatar--docs) | `<onyks-avatar>` | A user picture, emoji or icon |
| [Button](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-button--docs) | `<onyks-button>` | A button, also for submitting and resetting forms |
| [Calendar](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-calendar--docs) | `<onyks-calendar>` | A date picker |
| [Card](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-card--docs) | `<onyks-card>` | Content about one subject, with media, header and footer |
| [Checkbox](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-checkbox--docs) | `<onyks-checkbox>` | A checkbox |
| [Code](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-code--docs) | `<onyks-code-block>` | Highlighted code with line numbers and a copy button |
| [Container](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-container--docs) | `<onyks-container>` | A layout for stacks, groups and grids |
| [Dialog](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-dialog--docs) | `<onyks-dialog>` | A modal window |
| [File Explorer](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-file-explorer--docs) | `<onyks-file-explorer>` | Files and folders in a list or a grid |
| [File Upload](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-file-upload--docs) | `<onyks-file-upload>` | A drop zone for choosing files |
| [Header](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-header--docs) | `<onyks-header>` | A section heading |
| [Loader](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-loader--docs) | `<onyks-loader>` | A loading spinner, for an element or the whole page |
| [Loading Bar](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-loading-bar--docs) | `<onyks-loading-bar>` | A progress bar |
| [Navigation](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-navigation--docs) | `<onyks-nav>` | A top navigation bar that collapses on mobile |
| [Pagination Nav](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-pagination-nav--docs) | `<onyks-pagination-nav>` | Page numbers for long lists |
| [Panel](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-panel--docs) | `<onyks-panel>` | A surface for grouping content |
| [Path](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-path--docs) | `<onyks-path>` | Breadcrumb navigation |
| [Select](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-select--docs) | `<onyks-select>` | A list of options to pick one or many from |
| [Tag](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-tag--docs) | `<onyks-tag>` | A short label for a status or category |
| [Text](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-text--docs) | `<onyks-text>` | Text with a size, colour and weight |
| [Textarea](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-textarea--docs) | `<onyks-textarea>` | A multi-line text field |
| [Textfield](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-textfield--docs) | `<onyks-textfield>` | A one-line text field, also with suggestions |
| [Tile](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-tile--docs) | `<onyks-tile>` | A clickable or selectable box |

Still in progress, so they may change: [Table](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-unstable-or-unverified-table--docs) (`<onyks-table>`), [Toast](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-unstable-or-unverified-toast--docs) (`<onyks-toast>`) and [Window Bar & Buttons](https://knonyks.github.io/onyks-web-ui/?path=/docs/onyks-webui-unstable-or-unverified-window-bar-buttons--docs) (`<onyks-window-bar>`).

## 🎨 Themes and styling

Every colour, size and spacing comes from CSS variables, so a theme can be adjusted without touching the components:

```css
[data-onyks-theme="dark"]
{
    --onyks-accent: #7940ff;
    --onyks-radius-md: 4px;
}
```

The same variables can be used in your own CSS, so that your elements match the library: `--onyks-font`, `--onyks-size-*`, `--onyks-spacing-*`, `--onyks-radius-*`, `--onyks-control-height-*` (height of buttons and text fields) and the colours. The full list is in [Installation and usage](https://knonyks.github.io/onyks-web-ui/?path=/docs/installation-and-usage--docs).

Icons come from [Bootstrap Icons](https://icons.getbootstrap.com/). Elements that show an icon take its code point, e.g. `<onyks-tag icon="F5AF">`; it is on each icon's page.

## 🖼️ Logos

The package includes the ONYKS logo (`logo.png`) and the WebUI icon (`icon.png`), e.g. for an app header or an "About" page. With a bundler (Vite, webpack, Angular CLI…) import them like any other image:

```js
import logo from 'onyks-web-ui/assets/logo.png';
import icon from 'onyks-web-ui/assets/icon.png';

document.querySelector('#logo').src = logo;
```

Without a bundler, link to the files in `node_modules/onyks-web-ui/dist/assets/`. The logo is light, made for dark backgrounds; on a light background use `filter: invert(1)`.

## 🌍 Browser support

The current versions of Chrome, Edge, Firefox and Safari.

## 🛠️ Development

```bash
git clone https://github.com/knonyks/onyks-web-ui
cd onyks-web-ui
npm install
npm run storybook    # documentation with live reload at http://localhost:6006
```

How to write a component and its stories, the code style, testing and templates to copy are described in [Development](https://knonyks.github.io/onyks-web-ui/?path=/docs/development--docs).

## Used software

This project uses among others:
* **Lit** (BSD 3-Clause License) 
  Copyright (c) 2017 Google LLC
* **Vite** (MIT License) 
  Copyright (c) 2019-present Yuxi (Evan) You and Vite contributors
* **Storybook** (MIT License) 
  Copyright (c) 2017-present Storybook Contributors
* **Bootstrap Icons** (MIT License) 
  Copyright (c) 2019-present The Bootstrap Authors
* **Prism.js** (MIT License) 
  Copyright (c) 2012 Lea Verou
* **Inter Font** (SIL Open Font License 1.1) 
  Copyright (c) 2016 The Inter Project Authors
* **[Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans)** (SIL Open Font License 1.1), the font of the "ONYKS WebUI" text in the banner and the logo 
  Copyright (c) 2021 The Pixelify Sans Project Authors

## 📄 License

MIT © 2026 ONYKS Student Scientific Club – Warsaw University of Technology. The full text is in [LICENSE.md](https://github.com/knonyks/onyks-web-ui/blob/main/LICENSE.md).
