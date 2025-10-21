'use client';

import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface PromptVersion {
  id: string;
  versionNumber: number;
  rating: number;
}

interface Prompt {
  id: string;
  title: string;
  currentVersionId: string;
  versions: PromptVersion[];
}

interface PromptVersionSelectorProps {
  prompt: Prompt;
  selectedVersionId?: string;
  onVersionChange: (versionId: string) => void;
}

export function PromptVersionSelector({
  prompt,
  selectedVersionId,
  onVersionChange,
}: PromptVersionSelectorProps) {
  const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);
  const sortedVersions = [...prompt.versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <div className="space-y-1.5">
      <Label className="text-xs">Prompt Version (Optional)</Label>
      <Select
        value={selectedVersionId || 'latest'}
        onValueChange={(value) => onVersionChange(value === 'latest' ? '' : value)}
      >
        <SelectTrigger className="h-9" aria-label="Select prompt version">
          <SelectValue placeholder="Use latest version" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="latest">
            Latest (always current) - v{currentVersion?.versionNumber}
          </SelectItem>
          {sortedVersions.map(version => (
            <SelectItem key={version.id} value={version.id}>
              Pin to v{version.versionNumber} (Rating: {version.rating}/5)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedVersionId && (
        <p className="text-xs text-muted-foreground">
          This step will always use the selected version, even if the prompt is updated.
        </p>
      )}
    </div>
  );
}
