import Link from 'next/link';

export type DirectoryGroup = {
  label: string;
  tools: Array<{ label: string; route: string; status?: 'planned' | 'beta' | 'ready' }>;
};

export function ToolDirectoryPreview({ groups }: { groups: DirectoryGroup[] }) {
  return <section aria-labelledby="tool-directory" className="page-section" data-section="tool-directory">
    <div className="section-heading"><p className="eyebrow">Static preview</p><h2 id="tool-directory">Tool directory</h2><p>Routes below describe planned pages. They do not indicate working data capabilities.</p></div>
    <div className="directory-grid">{groups.map((group) => <section aria-labelledby={`directory-${group.label.toLowerCase().replaceAll(' ', '-')}`} className="directory-group" key={group.label}>
      <h3 id={`directory-${group.label.toLowerCase().replaceAll(' ', '-')}`}>{group.label}</h3>
      <ul>{group.tools.map((tool) => <li key={tool.route}>
        <Link data-tool-route={tool.route} href={tool.route}>{tool.label}</Link><code>{tool.route}</code><span className="planned-label">{(tool.status ?? 'planned').replace(/^./, (letter) => letter.toUpperCase())}</span>
      </li>)}</ul>
    </section>)}</div>
  </section>;
}
