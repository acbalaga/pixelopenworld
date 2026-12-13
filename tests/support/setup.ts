import { registerBootPacks } from './packs';

// Region content (POW-M8-00): tests register the packs the way boot does, before any test runs.
registerBootPacks();
