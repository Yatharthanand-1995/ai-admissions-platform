'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EducationForm from './EducationForm';
import {
  getEducationHistory,
  createEducation,
  updateEducation,
  deleteEducation,
  type Education,
  type CreateEducationInput,
} from '@/lib/api/education';
import { Plus, Edit, Trash2, GraduationCap, Calendar, MapPin, Award } from 'lucide-react';

export default function EducationList() {
  const [educations, setEducations] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  useEffect(() => {
    fetchEducations();
  }, []);

  const fetchEducations = async () => {
    try {
      const data = await getEducationHistory();
      setEducations(data);
    } catch (error) {
      console.error('Failed to fetch education history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: CreateEducationInput) => {
    try {
      await createEducation(data);
      await fetchEducations();
      setShowForm(false);
    } catch (error) {
      console.error('Failed to create education:', error);
      throw error;
    }
  };

  const handleUpdate = async (data: CreateEducationInput) => {
    if (!editingEducation) return;
    try {
      await updateEducation(editingEducation.id, data);
      await fetchEducations();
      setEditingEducation(null);
      setShowForm(false);
    } catch (error) {
      console.error('Failed to update education:', error);
      throw error;
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this education record?')) return;
    try {
      await deleteEducation(id);
      await fetchEducations();
    } catch (error) {
      console.error('Failed to delete education:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  const getDegreeLabel = (degree: string) => {
    const labels: Record<string, string> = {
      high_school: 'High School',
      diploma: 'Diploma',
      bachelors: "Bachelor's Degree",
      masters: "Master's Degree",
      phd: 'PhD',
    };
    return labels[degree] || degree;
  };

  if (loading) {
    return <div className="text-center py-8">Loading education history...</div>;
  }

  if (showForm || editingEducation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            {editingEducation ? 'Edit Education' : 'Add Education'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EducationForm
            education={editingEducation || undefined}
            onSubmit={editingEducation ? handleUpdate : handleCreate}
            onCancel={() => {
              setShowForm(false);
              setEditingEducation(null);
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Education History
        </h3>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Education
        </Button>
      </div>

      {educations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <GraduationCap className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No education records yet.</p>
            <p className="text-sm mt-1">Add your educational background to improve recommendations.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {educations.map((education) => (
            <Card key={education.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <GraduationCap className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{education.institutionName}</h4>
                        <p className="text-gray-700 mt-1">
                          {getDegreeLabel(education.degree)}
                          {education.fieldOfStudy && ` in ${education.fieldOfStudy}`}
                        </p>

                        <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {formatDate(education.startDate)} -{' '}
                              {education.isCurrent ? 'Present' : formatDate(education.endDate!)}
                            </span>
                          </div>

                          {education.country && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span>
                                {education.city && `${education.city}, `}{education.country}
                              </span>
                            </div>
                          )}

                          {education.gpa && (
                            <div className="flex items-center gap-1">
                              <Award className="h-4 w-4" />
                              <span>GPA: {education.gpa}/{education.gpaScale}</span>
                            </div>
                          )}
                        </div>

                        {education.achievements && education.achievements.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-1">Achievements:</p>
                            <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                              {education.achievements.map((achievement, idx) => (
                                <li key={idx}>{achievement}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {education.coursework && education.coursework.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">Relevant Coursework:</p>
                            <div className="flex flex-wrap gap-2">
                              {education.coursework.map((course, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded"
                                >
                                  {course}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingEducation(education);
                        setShowForm(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(education.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
