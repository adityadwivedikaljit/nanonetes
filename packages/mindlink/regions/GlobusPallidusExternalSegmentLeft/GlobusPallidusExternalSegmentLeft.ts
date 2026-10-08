// packages/mindlink/regions/GlobusPallidusExternalSegmentLeft/GlobusPallidusExternalSegmentLeft.ts — THE GLOBUS PALLIDUS, EXTERNAL SEGMENT (L) CLASS OF RECORD.
// One brain part, one folder: the class lives here; the region's downloaded
// Neurosynth / NiMare / NeuroQuery evidence lives beside it (nimare/,
// neurosynth/, neuroquery/ — filled alphabetically by
// scripts/fetch_region_evidence.py from the corpora of record).
//
// Region of record: Globus pallidus, external segment (id egp-l, Frontal lobe, Mai pp. per the atlas of record)
export { GlobusPallidusExternalSegmentLeft } from "../generated.ts"; // class re-export carries value + type

/** The evidence manifest this folder's downloader fills (typed seam — the
    implementation lands with the campaign; the DATA lands first). */
export interface RegionEvidenceManifest {
  readonly regionId: "egp-l";
  readonly corpus: { readonly neurosynth: string; readonly neuroquery: string };
  readonly nimareDataset: "./nimare/";
  readonly studies: number;
  readonly peaksInRegion: number;
  readonly decodedTerms: number;
  readonly candidateModulators: number;
}
