'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Education, CreateEducationInput } from '@/lib/api/education';

interface EducationFormProps {
  education?: Education;
  onSubmit: (data: CreateEducationInput) => Promise<void>;
  onCancel: () => void;
}

export default function EducationForm({ education, onSubmit, onCancel }: EducationFormProps) {
  const [formData, setFormData] = useState<CreateEducationInput>({
    institutionName: education?.institutionName || '',
    degree: education?.degree || 'bachelors',
    fieldOfStudy: education?.fieldOfStudy || '',
    startDate: education?.startDate ? education.startDate.split('T')[0] : '',
    endDate: education?.endDate ? education.endDate.split('T')[0] : '',
    isCurrent: education?.isCurrent || false,
    gpa: education?.gpa || undefined,
    gpaScale: education?.gpaScale || 4.0,
    country: education?.country || '',
    city: education?.city || '',
    achievements: education?.achievements || [],
    coursework: education?.coursework || [],
  });

  const [loading, setLoading] = useState(false);
  const [achievementInput, setAchievementInput] = useState('');
  const [courseworkInput, setCourseworkInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const addAchievement = () => {
    if (achievementInput.trim()) {
      setFormData({
        ...formData,
        achievements: [...(formData.achievements || []), achievementInput.trim()],
      });
      setAchievementInput('');
    }
  };

  const removeAchievement = (index: number) => {
    setFormData({
      ...formData,
      achievements: formData.achievements?.filter((_, i) => i !== index) || [],
    });
  };

  const addCoursework = () => {
    if (courseworkInput.trim()) {
      setFormData({
        ...formData,
        coursework: [...(formData.coursework || []), courseworkInput.trim()],
      });
      setCourseworkInput('');
    }
  };

  const removeCoursework = (index: number) => {
    setFormData({
      ...formData,
      coursework: formData.coursework?.filter((_, i) => i !== index) || [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Institution Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            Institution Name *
          </label>
          <input
            type="text"
            required
            value={formData.institutionName}
            onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Harvard University"
          />
        </div>

        {/* Degree */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Degree *
          </label>
          <select
            required
            value={formData.degree}
            onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="high_school">High School</option>
            <option value="diploma">Diploma</option>
            <option value="bachelors">Bachelor's</option>
            <option value="masters">Master's</option>
            <option value="phd">PhD</option>
          </select>
        </div>

        {/* Field of Study */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Field of Study
          </label>
          <input
            type="text"
            value={formData.fieldOfStudy || ''}
            onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Computer Science"
          />
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Start Date *
          </label>
          <input
            type="date"
            required
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-medium mb-2">
            End Date
          </label>
          <input
            type="date"
            value={formData.endDate || ''}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value, isCurrent: false })}
            disabled={formData.isCurrent}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <label className="flex items-center mt-2">
            <input
              type="checkbox"
              checked={formData.isCurrent}
              onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked, endDate: '' })}
              className="mr-2"
            />
            <span className="text-sm">Currently studying here</span>
          </label>
        </div>

        {/* GPA */}
        <div>
          <label className="block text-sm font-medium mb-2">
            GPA
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.gpa || ''}
            onChange={(e) => {
              const value = e.target.value ? parseFloat(e.target.value) : undefined;
              setFormData({ ...formData, gpa: isNaN(value as number) ? undefined : value });
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="3.8"
          />
        </div>

        {/* GPA Scale */}
        <div>
          <label className="block text-sm font-medium mb-2">
            GPA Scale
          </label>
          <select
            value={formData.gpaScale || 4.0}
            onChange={(e) => {
              const value = parseFloat(e.target.value);
              setFormData({ ...formData, gpaScale: isNaN(value) ? 4.0 : value });
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="4.0">4.0</option>
            <option value="5.0">5.0</option>
            <option value="10.0">10.0</option>
            <option value="100.0">100.0</option>
          </select>
        </div>

        {/* Country */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Country
          </label>
          <input
            type="text"
            value={formData.country || ''}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="United States"
          />
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-medium mb-2">
            City
          </label>
          <input
            type="text"
            value={formData.city || ''}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Cambridge"
          />
        </div>
      </div>

      {/* Achievements */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Achievements & Honors
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={achievementInput}
            onChange={(e) => setAchievementInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAchievement())}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Dean's List, Research Publication, etc."
          />
          <Button type="button" onClick={addAchievement} variant="outline">
            Add
          </Button>
        </div>
        {formData.achievements && formData.achievements.length > 0 && (
          <div className="space-y-1">
            {formData.achievements.map((achievement, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                <span className="text-sm">{achievement}</span>
                <button
                  type="button"
                  onClick={() => removeAchievement(index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Relevant Coursework */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Relevant Coursework
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={courseworkInput}
            onChange={(e) => setCourseworkInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCoursework())}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Data Structures, Machine Learning, etc."
          />
          <Button type="button" onClick={addCoursework} variant="outline">
            Add
          </Button>
        </div>
        {formData.coursework && formData.coursework.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {formData.coursework.map((course, index) => (
              <div key={index} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                <span>{course}</span>
                <button
                  type="button"
                  onClick={() => removeCoursework(index)}
                  className="text-blue-900 hover:text-red-600 ml-1"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3">
        <Button type="button" onClick={onCancel} variant="outline" disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : education ? 'Update' : 'Add'} Education
        </Button>
      </div>
    </form>
  );
}
