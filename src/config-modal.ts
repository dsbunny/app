// vim: tabstop=8 softtabstop=0 noexpandtab shiftwidth=8 nosmarttab

import { AppBaseParams } from './app-params.js';

export type ConfigShowModalFunction = (params: AppBaseParams) => Promise<AppBaseParams>;

// Bespoke preview of a configuration, shown when hovering the player's
// "Configure" button.  Returns text or DOM to display.
export type ConfigPreviewFunction = (params: AppBaseParams) => Node | string | Promise<Node | string>;
