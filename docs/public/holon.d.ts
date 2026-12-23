export type HolonId = string | number;
export type HolonMark = "flag" | "decided" | "rejected";
export type HolonRef = HolonId | readonly HolonId[];

export interface HolonNode {
  id?: HolonId;
  name?: string;
  label?: string;
  value?: number;
  img?: string;
  href?: string;
  note?: string;
  children?: HolonNode[];
  [key: string]: unknown;
}

export interface HolonRow {
  id: HolonId;
  parent?: HolonId | null;
  name?: string;
  label?: string;
  value?: number | string | null;
  img?: string;
  href?: string;
  note?: string;
  [key: string]: unknown;
}

export interface KeifuNode {
  id: HolonId;
  name?: string;
  label?: string;
  img?: string;
  href?: string;
  note?: string;
  meta?: { note?: string; [key: string]: unknown };
  [key: string]: unknown;
}

export interface KeifuEdge {
  from: HolonId;
  to: HolonId;
  qty?: number | string | null;
  [key: string]: unknown;
}

export interface KeifuData {
  nodes: KeifuNode[];
  edges: KeifuEdge[];
}

export interface HolonStrings {
  reset: string;
  upHint: string;
  shareOfWhole: string;
  shareOfRoot: string;
  parts: string;
  focus: string;
  up: string;
  pareto: string;
  diffSummary: string;
  added: string;
  removed: string;
  changed: string;
  before: string;
  decisionList: string;
  openPage: string;
  closeBtn: string;
  quickView: string;
  markNone: string;
  markFlag: string;
  markDecided: string;
  markRejected: string;
  exportCSV: string;
  exportJSON: string;
  colon: string;
  parenOpen: string;
  parenClose: string;
  sep: string;
  midSep: string;
}

export interface HolonOptions {
  size?: number;
  palette?: string[];
  colors?: Record<string, string>;
  strings?: Partial<HolonStrings>;
  hash?: boolean;
  marks?: Record<string, HolonMark>;
  diff?: HolonNode;
  onMark?: (key: string, mark: HolonMark | null, marks: Record<string, HolonMark>) => void;
  onFocus?: (id: string, node: HolonNode) => void;
  onSelect?: (id: string, node: HolonNode) => void;
}

export interface HolonHandle {
  focus(idOrPath: HolonRef): HolonHandle;
  up(): HolonHandle;
  next(): HolonHandle;
  prev(): HolonHandle;
  reset(): HolonHandle;
  select(idOrPath: HolonRef): HolonHandle;
  getFocus(): HolonNode;
  setData(data: HolonNode): HolonHandle;
  exportSVG(): string;
  destroy(): void;
}

export interface HolonDiffSummary {
  added: number;
  removed: number;
  changed: number;
}

export interface HolonDecisionRow {
  key: string;
  name: string;
  path: string;
  mark: HolonMark;
  share: number;
}

export interface HolonApi {
  mount(el: HTMLElement, data: HolonNode, opts?: HolonOptions): HolonHandle;
  fromRows(rows: HolonRow[]): HolonNode;
  fromCSV(text: string): HolonNode;
  fromKeifu(data: KeifuData): HolonNode;
  diffTrees(a: HolonNode, b: HolonNode): { tree: HolonNode; summary: HolonDiffSummary };
  decisionList(tree: HolonNode, marks?: Record<string, HolonMark>): HolonDecisionRow[];
  marksToCSV(rows: HolonDecisionRow[]): string;
  jaStrings?: HolonStrings;
  version: string;
}

declare const holon: HolonApi;
export default holon;
