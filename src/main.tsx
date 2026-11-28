/**
 * Browser entry point: the stylesheets, the React root, and nothing else.
 *
 * Blueprint's CSS is imported here rather than in a component so it is loaded
 * once, before anything renders, and so this site's own sheets — which
 * deliberately override Blueprint's focus and label rules — always come last.
 */

import '@blueprintjs/core/lib/css/blueprint.css';
import '@blueprintjs/icons/lib/css/blueprint-icons.css';
import 'react-cheminfo/styles/chrome.css';
import 'react-cheminfo/styles/page.css';
import './styles/global.css';
import './styles/controls.css';

import { FocusStyleManager } from '@blueprintjs/core';
import { mountSite } from 'react-cheminfo/ui';

import { App } from './App.tsx';

// A focus ring on every click makes the layer chips look broken; on Tab it is
// the only thing telling a keyboard user where they are.
FocusStyleManager.onlyShowFocusOnTabs();

mountSite(<App />, 'symmetry');
