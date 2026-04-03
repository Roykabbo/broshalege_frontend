'use client';
import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { useMyInstitution, useUpdateStructure } from '@/hooks/use-institutions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InstitutionStructure, Faculty, Department, Grade } from 'shared/src/types';

export default function InstitutionSettingsPage() {
  const { data: institution, isLoading } = useMyInstitution();
  const { mutate: updateStructure, isPending } = useUpdateStructure(institution?.id ?? '');
  const [structure, setStructure] = useState<InstitutionStructure>({});
  // Track per-grade section input values
  const [sectionInputs, setSectionInputs] = useState<Record<number, string>>({});

  useEffect(() => {
    if (institution?.structure) {
      setStructure(institution.structure);
    }
  }, [institution]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="h-40 rounded-xl bg-white border border-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <p className="text-stone-400">No institution found. Create one from the Dashboard first.</p>
      </div>
    );
  }

  const isUniversity = ['UNIVERSITY', 'COLLEGE'].includes(institution.type);
  const isSchool = institution.type === 'SCHOOL';

  const faculties: Faculty[] = structure.faculties ?? [];
  const depts: Department[] = structure.departments ?? [];
  const grades: Grade[] = structure.grades ?? [];

  // ── Faculty helpers ──────────────────────────────────────────
  const addFaculty = () =>
    setStructure({ ...structure, faculties: [...faculties, { name: '', departments: [] }] });

  const updateFacultyName = (fi: number, name: string) => {
    const updated = [...faculties];
    updated[fi] = { ...updated[fi], name };
    setStructure({ ...structure, faculties: updated });
  };

  const removeFaculty = (fi: number) =>
    setStructure({ ...structure, faculties: faculties.filter((_, i) => i !== fi) });

  const addDeptToFaculty = (fi: number) => {
    const updated = [...faculties];
    updated[fi] = {
      ...updated[fi],
      departments: [...updated[fi].departments, { name: '', programs: [] }],
    };
    setStructure({ ...structure, faculties: updated });
  };

  const updateFacultyDept = (fi: number, di: number, name: string) => {
    const updated = [...faculties];
    const deps = [...updated[fi].departments];
    deps[di] = { ...deps[di], name };
    updated[fi] = { ...updated[fi], departments: deps };
    setStructure({ ...structure, faculties: updated });
  };

  const removeFacultyDept = (fi: number, di: number) => {
    const updated = [...faculties];
    updated[fi] = {
      ...updated[fi],
      departments: updated[fi].departments.filter((_, i) => i !== di),
    };
    setStructure({ ...structure, faculties: updated });
  };

  // ── Flat department helpers ───────────────────────────────────
  const addDept = () =>
    setStructure({ ...structure, departments: [...depts, { name: '', programs: [] }] });

  const updateDept = (i: number, name: string) => {
    const updated = [...depts];
    updated[i] = { ...updated[i], name };
    setStructure({ ...structure, departments: updated });
  };

  const removeDept = (i: number) =>
    setStructure({ ...structure, departments: depts.filter((_, idx) => idx !== i) });

  // ── Grade helpers ─────────────────────────────────────────────
  const addGrade = () =>
    setStructure({ ...structure, grades: [...grades, { name: '', sections: [] }] });

  const updateGradeName = (gi: number, name: string) => {
    const updated = [...grades];
    updated[gi] = { ...updated[gi], name };
    setStructure({ ...structure, grades: updated });
  };

  const removeGrade = (gi: number) =>
    setStructure({ ...structure, grades: grades.filter((_, i) => i !== gi) });

  const addSection = (gi: number) => {
    const val = (sectionInputs[gi] ?? '').trim();
    if (!val) return;
    const updated = [...grades];
    updated[gi] = { ...updated[gi], sections: [...updated[gi].sections, val] };
    setStructure({ ...structure, grades: updated });
    setSectionInputs({ ...sectionInputs, [gi]: '' });
  };

  const removeSection = (gi: number, si: number) => {
    const updated = [...grades];
    updated[gi] = {
      ...updated[gi],
      sections: updated[gi].sections.filter((_, i) => i !== si),
    };
    setStructure({ ...structure, grades: updated });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-lg font-semibold text-stone-800">Institution Settings</h1>

      {/* Read-only info card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Institution Info</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-stone-400">Name</dt>
              <dd className="font-medium">{institution.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Type</dt>
              <dd className="font-medium">{institution.type}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Location</dt>
              <dd className="font-medium">
                {institution.city}, {institution.country}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Contact Email</dt>
              <dd className="font-medium">{institution.contact_email}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Structure Editor */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Academic Structure</CardTitle>
          <CardDescription>
            Define the{' '}
            {isUniversity
              ? 'faculties and departments'
              : isSchool
              ? 'grades and sections'
              : 'departments'}{' '}
            of your institution. Students select from these when requesting membership.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* UNIVERSITY / COLLEGE: faculties → departments */}
          {isUniversity && (
            <div className="space-y-3">
              {faculties.map((faculty, fi) => (
                <div key={fi} className="border border-stone-200 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={faculty.name}
                      onChange={(e) => updateFacultyName(fi, e.target.value)}
                      placeholder="Faculty name (e.g. Faculty of Engineering)"
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 shrink-0"
                      onClick={() => removeFaculty(fi)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="pl-3 space-y-1.5">
                    <Label className="text-xs text-stone-500">Departments</Label>
                    {faculty.departments.map((dept, di) => (
                      <div key={di} className="flex items-center gap-2">
                        <Input
                          value={dept.name}
                          onChange={(e) => updateFacultyDept(fi, di, e.target.value)}
                          placeholder="Department name"
                          className="flex-1 h-8 text-sm"
                        />
                        <button
                          onClick={() => removeFacultyDept(fi, di)}
                          className="text-stone-400 hover:text-red-500 shrink-0"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addDeptToFaculty(fi)}
                      className="text-xs text-[#cc7722] hover:underline flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Add Department
                    </button>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addFaculty}>
                <Plus className="h-4 w-4 mr-1.5" /> Add Faculty
              </Button>
            </div>
          )}

          {/* SCHOOL: grades → sections */}
          {isSchool && (
            <div className="space-y-3">
              {grades.map((grade, gi) => (
                <div key={gi} className="border border-stone-200 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={grade.name}
                      onChange={(e) => updateGradeName(gi, e.target.value)}
                      placeholder="Grade name (e.g. Grade 10)"
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 shrink-0"
                      onClick={() => removeGrade(gi)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="pl-3 space-y-2">
                    <Label className="text-xs text-stone-500">Sections</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {grade.sections.map((section, si) => (
                        <span
                          key={si}
                          className="flex items-center gap-1 text-xs bg-stone-100 px-2 py-0.5 rounded-full"
                        >
                          {section}
                          <button
                            onClick={() => removeSection(gi, si)}
                            className="text-stone-400 hover:text-red-500"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        value={sectionInputs[gi] ?? ''}
                        onChange={(e) =>
                          setSectionInputs({ ...sectionInputs, [gi]: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSection(gi);
                          }
                        }}
                        placeholder="Type section name, press Enter"
                        className="h-8 text-sm flex-1"
                      />
                      <Button size="sm" variant="outline" onClick={() => addSection(gi)}>
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addGrade}>
                <Plus className="h-4 w-4 mr-1.5" /> Add Grade
              </Button>
            </div>
          )}

          {/* COLLEGE / OTHER: flat departments */}
          {!isUniversity && !isSchool && (
            <div className="space-y-2">
              {depts.map((dept, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={dept.name}
                    onChange={(e) => updateDept(i, e.target.value)}
                    placeholder="Department name"
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 shrink-0"
                    onClick={() => removeDept(i)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addDept}>
                <Plus className="h-4 w-4 mr-1.5" /> Add Department
              </Button>
            </div>
          )}

          <div className="pt-2 border-t border-stone-100">
            <Button onClick={() => updateStructure(structure)} disabled={isPending}>
              {isPending ? 'Saving...' : 'Save Structure'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
