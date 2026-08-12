import type { DataFormat, ToolCategory } from './types';

export type ToolCapabilityContract = Readonly<{
  id: string;
  category: ToolCategory;
  inputFormats: readonly DataFormat[];
  outputFormats: readonly DataFormat[];
}>;

// Static contracts only. They describe future seams and contain no engine implementation.
export const toolCapabilityContracts = [
  { id: 'csv-viewer', category: 'view', inputFormats: ['csv'], outputFormats: [] },
  { id: 'csv-sql-query', category: 'query', inputFormats: ['csv'], outputFormats: [] },
  { id: 'csv-to-json', category: 'convert', inputFormats: ['csv'], outputFormats: ['json'] },
  { id: 'json-to-csv', category: 'convert', inputFormats: ['json'], outputFormats: ['csv'] },
  { id: 'csv-to-parquet', category: 'convert', inputFormats: ['csv'], outputFormats: ['parquet'] },
  { id: 'parquet-viewer', category: 'view', inputFormats: ['parquet'], outputFormats: [] },
  { id: 'sqlite-viewer', category: 'view', inputFormats: ['sqlite'], outputFormats: [] },
] as const satisfies readonly ToolCapabilityContract[];

const contractsById = new Map<string, ToolCapabilityContract>(
  toolCapabilityContracts.map((contract) => [contract.id, contract]),
);

export function getToolCapabilityContract(id: string) {
  return contractsById.get(id);
}
