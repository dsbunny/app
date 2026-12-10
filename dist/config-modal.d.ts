import { AppBaseParams } from './app-params.js';
export type ConfigShowModalFunction = (params: AppBaseParams) => Promise<AppBaseParams>;
export type ConfigPreviewFunction = (params: AppBaseParams) => Node | string | Promise<Node | string>;
