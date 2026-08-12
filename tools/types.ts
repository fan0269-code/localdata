export type DataFormat = 'csv' | 'tsv' | 'json' | 'ndjson' | 'parquet' | 'sqlite';
export type ToolCategory = 'view' | 'query' | 'convert' | 'edit' | 'utility';
export type ReleaseWave = 'mvp' | 'v1' | 'v1.1';
export type ToolStatus = 'planned' | 'beta' | 'ready';

export type ToolStep = Readonly<{ title: string; body: string }>;
export type ToolFaq = Readonly<{ question: string; answer: string }>;
export type ToolBodyPoint = Readonly<{ title: string; body: string }>;

export interface ToolDefinition {
  readonly slug: string;
  readonly route: string;
  readonly name: string;
  readonly title: string;
  readonly h1: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly category: ToolCategory;
  readonly releaseWave: ReleaseWave;
  readonly status: ToolStatus;
  readonly searchIntent: string;
  readonly capabilityId: string;
  readonly intro: string;
  readonly inputFormats: readonly DataFormat[];
  readonly outputFormats: readonly DataFormat[];
  readonly futureCapability: string;
  readonly currentLimitations: readonly string[];
  readonly bodyPoints: readonly ToolBodyPoint[];
  readonly steps: readonly ToolStep[];
  readonly faqs: readonly ToolFaq[];
  readonly relatedToolSlugs: readonly string[];
  readonly indexable: boolean;
}
