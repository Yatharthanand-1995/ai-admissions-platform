'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle2, Circle } from 'lucide-react';

interface DocumentChecklistProps {
  documents: string[];
  programName?: string;
  deadline?: string;
}

export default function DocumentChecklist({ documents, programName, deadline }: DocumentChecklistProps) {
  // Load saved state from localStorage
  const storageKey = programName ? `docs_${programName.replace(/\s+/g, '_')}` : 'docs_checklist';
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(storageKey);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    }
    return new Set();
  });

  const handleToggle = (doc: string) => {
    const newChecked = new Set(checkedDocs);
    if (newChecked.has(doc)) {
      newChecked.delete(doc);
    } else {
      newChecked.add(doc);
    }
    setCheckedDocs(newChecked);

    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify([...newChecked]));
    }
  };

  const completionPercentage = Math.round((checkedDocs.size / documents.length) * 100);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Required Documents</CardTitle>
          </div>
          <Badge variant={completionPercentage === 100 ? 'default' : 'secondary'}>
            {checkedDocs.size}/{documents.length} Complete
          </Badge>
        </div>
        <CardDescription>
          {deadline && `Application deadline: ${new Date(deadline).toLocaleDateString()}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-gray-600">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Document List */}
        <div className="space-y-3">
          {documents.map((doc, index) => {
            const isChecked = checkedDocs.has(doc);
            return (
              <div
                key={index}
                className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                  isChecked ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Checkbox
                  id={`doc-${index}`}
                  checked={isChecked}
                  onCheckedChange={() => handleToggle(doc)}
                  className="mt-1"
                />
                <label
                  htmlFor={`doc-${index}`}
                  className="flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {isChecked ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-gray-400" />
                    )}
                    <span className={`text-sm ${isChecked ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {doc}
                    </span>
                  </div>
                </label>
              </div>
            );
          })}
        </div>

        {/* Completion Message */}
        {completionPercentage === 100 && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">All documents prepared! Ready to apply.</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
