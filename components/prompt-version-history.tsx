'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Prompt } from '@/lib/types';
import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Check, History } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PromptVersionHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompt: Prompt | null;
}

export function PromptVersionHistory({ open, onOpenChange, prompt }: PromptVersionHistoryProps) {
  const { revertPromptToVersion } = useApp();

  if (!prompt) return null;

  const sortedVersions = [...prompt.versions].sort((a, b) => b.versionNumber - a.versionNumber);
  const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);

  const handleRevert = (versionId: string, versionNumber: number) => {
    revertPromptToVersion(prompt.id, versionId);
    toast.success(`Reverted to version ${versionNumber}`);
    onOpenChange(false);
  };

  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Version History: {prompt.title}
          </DialogTitle>
          <DialogDescription>
            View and manage all versions of this prompt. You can revert to any previous version.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4 py-4">
            {sortedVersions.map((version, index) => {
              const isCurrentVersion = version.id === prompt.currentVersionId;
              const previousVersion = index < sortedVersions.length - 1 ? sortedVersions[index + 1] : null;

              // Calculate what changed from previous version
              const changes: string[] = [];
              if (previousVersion) {
                if (version.promptText !== previousVersion.promptText) {
                  changes.push('Prompt text');
                }
                if (version.codeContext !== previousVersion.codeContext) {
                  changes.push('Code context');
                }
                if (version.rating !== previousVersion.rating) {
                  changes.push('Rating');
                }
                if (version.reviewNotes !== previousVersion.reviewNotes) {
                  changes.push('Review notes');
                }
              }

              return (
                <Card
                  key={version.id}
                  className={isCurrentVersion ? 'border-primary shadow-md' : ''}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          Version {version.versionNumber}
                          {isCurrentVersion && (
                            <Badge variant="default" className="flex items-center gap-1">
                              <Check className="h-3 w-3" />
                              Current
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription>
                          Created {format(new Date(version.createdAt), 'MMM d, yyyy \'at\' h:mm a')}
                        </CardDescription>
                        {changes.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {changes.map(change => (
                              <Badge key={change} variant="outline" className="text-xs">
                                Modified: {change}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      {!isCurrentVersion && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRevert(version.id, version.versionNumber)}
                        >
                          Revert to this version
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <StarRating rating={version.rating} />
                        <span className="text-xs text-muted-foreground">({version.rating}/5)</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Prompt Text:</h4>
                      <div className="p-3 bg-muted rounded text-sm whitespace-pre-wrap">
                        {version.promptText}
                      </div>
                    </div>

                    {version.codeContext && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Code Context:</h4>
                        <div className="p-3 bg-muted rounded text-sm font-mono whitespace-pre-wrap">
                          {version.codeContext}
                        </div>
                      </div>
                    )}

                    {version.reviewNotes && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Review Notes:</h4>
                        <div className="p-3 bg-muted rounded text-sm italic">
                          {version.reviewNotes}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>

        {sortedVersions.length > 0 && (
          <div className="border-t pt-4 mt-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Total Versions: {sortedVersions.length}</span>
              <span>Current: v{currentVersion?.versionNumber}</span>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
