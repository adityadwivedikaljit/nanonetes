// packages/mindlink/regions/BA10FrontopolarLeft/FrontopolarCortexLeft.ts — THE BA 10 - FRONTOPOLAR (L) CLASS OF RECORD.
// One brain part, one folder: the class lives here; the region's downloaded
// Neurosynth / NiMare / NeuroQuery evidence lives beside it (nimare/,
// neurosynth/, neuroquery/ — filled alphabetically by
// scripts/fetch_region_evidence.py from the corpora of record).
//
// Region of record: BA 10 - frontopolar (id ba10-l, Frontal lobe, Mai pp. per the atlas of record)
export { FrontopolarCortexLeft } from "../generated.ts"; // class re-export carries value + type

/** The evidence manifest this folder's downloader fills (typed seam — the
    implementation lands with the campaign; the DATA lands first). */
export interface RegionEvidenceManifest {
  readonly regionId: "ba10-l";
  readonly corpus: { readonly neurosynth: string; readonly neuroquery: string };
  readonly nimareDataset: "./nimare/";
  readonly studies: number;
  readonly peaksInRegion: number;
  readonly decodedTerms: number;
  readonly candidateModulators: number;
}
