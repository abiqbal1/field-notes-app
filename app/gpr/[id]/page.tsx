"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import jsPDF from "jspdf";

type SurveyRecord = {
  id: string;
  projectName: string;
  siteLocation: string;
  surveyDate: string;
  gridNumber: string;
  gridSizeX: string;
  gridSizeY: string;
  weather: string;
  spacing: string;
  crewMembers: string[] | string;
  overallStartTime: string;
  yStartTime: string;
  yEndTime: string;
  xStartTime: string;
  xEndTime: string;
  overallEndTime: string;
  fieldNotes: string;
  status?: string;
  updatedAt?: string;
  createdAt?: string;
  latitude?: string;
  longitude?: string;
  photos?: string[];
};

export default function SurveyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [record, setRecord] = useState<SurveyRecord | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [crewMembers, setCrewMembers] = useState<string[]>([""]);

  useEffect(() => {
    const savedRecords: SurveyRecord[] = JSON.parse(
      localStorage.getItem("gprSurveys") || "[]"
    );

    const foundRecord = savedRecords.find((survey) => survey.id === id);

    if (foundRecord) {
      setRecord(foundRecord);

      if (Array.isArray(foundRecord.crewMembers)) {
        setCrewMembers(foundRecord.crewMembers.length ? foundRecord.crewMembers : [""]);
      } else {
        setCrewMembers(foundRecord.crewMembers ? [foundRecord.crewMembers] : [""]);
      }
    }
  }, [id]);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    if (!record) return;
    const { name, value } = event.target;
    setRecord({ ...record, [name]: value });
  }

  function handleCrewChange(index: number, value: string) {
    const updatedCrew = [...crewMembers];
    updatedCrew[index] = value;
    setCrewMembers(updatedCrew);
  }

  function addCrewMember() {
    setCrewMembers([...crewMembers, ""]);
  }

  function removeCrewMember(index: number) {
    const updatedCrew = crewMembers.filter((_, i) => i !== index);
    setCrewMembers(updatedCrew.length ? updatedCrew : [""]);
  }

  function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    if (!record) return;
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        setRecord((previousRecord) => {
          if (!previousRecord) return previousRecord;

          return {
            ...previousRecord,
            photos: [...(previousRecord.photos || []), reader.result as string],
          };
        });
      };

      reader.readAsDataURL(file);
    });
  }

  function removePhoto(index: number) {
    if (!record) return;

    setRecord({
      ...record,
      photos: (record.photos || []).filter((_, i) => i !== index),
    });
  }

  function saveChanges() {
    if (!record) return;

    const savedRecords: SurveyRecord[] = JSON.parse(
      localStorage.getItem("gprSurveys") || "[]"
    );

    const updatedRecord = {
      ...record,
      crewMembers: crewMembers.filter((member) => member.trim() !== ""),
      updatedAt: new Date().toISOString(),
    };

    const updatedRecords = savedRecords.map((survey) =>
      survey.id === id ? updatedRecord : survey
    );

    localStorage.setItem("gprSurveys", JSON.stringify(updatedRecords));
    setRecord(updatedRecord);
    setIsEditing(false);
  }

  function deleteRecord() {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this GPR record?"
    );

    if (!confirmDelete) return;

    const savedRecords: SurveyRecord[] = JSON.parse(
      localStorage.getItem("gprSurveys") || "[]"
    );

    const updatedRecords = savedRecords.filter((survey) => survey.id !== id);

    localStorage.setItem("gprSurveys", JSON.stringify(updatedRecords));
    router.push("/");
  }
function exportPDF() {
  if (!record) return;

  const pdf = new jsPDF("p", "mm", "a4");

  let y = 15;

  function line(label: string, value?: string) {
    pdf.setFont("helvetica", "bold");
    pdf.text(`${label}:`, 15, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(value || "-", 55, y);
    y += 8;
  }

  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("GPR Field Survey Record", 15, y);
  y += 12;

  pdf.setFontSize(11);
  line("Project", record.projectName);
  line("Site", record.siteLocation);
  line("Date", record.surveyDate);
  line("Status", record.status || "Draft");
  line("Grid", record.gridNumber);
  line("Grid Size X", record.gridSizeX);
  line("Grid Size Y", record.gridSizeY);
  line("Spacing", record.spacing);
  line("Weather", record.weather);
  line("Latitude", record.latitude);
  line("Longitude", record.longitude);

  const crewText = Array.isArray(record.crewMembers)
    ? record.crewMembers.join(", ")
    : record.crewMembers || "-";

  line("Crew", crewText);

  y += 4;
  pdf.setFont("helvetica", "bold");
  pdf.text("Timing", 15, y);
  y += 8;

  line("Overall Start", record.overallStartTime);
  line("Y Start", record.yStartTime);
  line("Y End", record.yEndTime);
  line("X Start", record.xStartTime);
  line("X End", record.xEndTime);
  line("Overall End", record.overallEndTime);

  y += 4;
  pdf.setFont("helvetica", "bold");
  pdf.text("Field Notes", 15, y);
  y += 8;

  pdf.setFont("helvetica", "normal");
  const notes = pdf.splitTextToSize(record.fieldNotes || "-", 180);
  pdf.text(notes, 15, y);

  const fileName = `${record.projectName || "GPR_Survey"}_${record.gridNumber || "Grid"}_${record.surveyDate || "Date"}.pdf`;
  pdf.save(fileName);
}
  if (!record) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow">
          <h1 className="text-2xl font-bold text-slate-900">Record Not Found</h1>
          <a href="/" className="mt-4 inline-block rounded-xl border px-4 py-2">
            Back Home
          </a>
        </div>
      </main>
    );
  }

  const crewText = Array.isArray(record.crewMembers)
    ? record.crewMembers.join(", ")
    : record.crewMembers || "—";

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b bg-slate-950 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
              GPR Survey Record
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold">
                {record.projectName || "Untitled GPR Survey"}
              </h1>

              <StatusBadge status={record.status || "Draft"} />
            </div>

            <p className="mt-2 text-sm text-slate-300">
              {record.siteLocation || "No location"} · Grid{" "}
              {record.gridNumber || "—"} · {record.surveyDate || "No date"}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/"
              className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-800"
            >
              Back
            </a>

            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 hover:bg-slate-200"
              >
                Edit
              </button>
            ) : (
              <button
                onClick={saveChanges}
                className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 hover:bg-slate-200"
              >
                Save Changes
              </button>
            )}

            <button
              onClick={deleteRecord}
              className="rounded-xl border border-red-400 px-5 py-3 font-semibold text-red-200 hover:bg-red-950"
            >
              Delete
            </button>
            <button
  type="button"
  onClick={exportPDF}
  className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-800"
>
  Export PDF
</button>
          </div>
        </div>
      </header>

      <section 
      id="record-export"
      className="mx-auto max-w-6xl space-y-6 p-6">
        {!isEditing ? (
          <>
            <Section title="Survey Overview" description="Core survey metadata.">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Detail label="Project Name" value={record.projectName} />
                <Detail label="Site / Location" value={record.siteLocation} />
                <Detail label="Survey Date" value={record.surveyDate} />
                <Detail label="Grid Number" value={record.gridNumber} />
                <Detail label="Grid Size X (m)" value={record.gridSizeX} />
                <Detail label="Grid Size Y (m)" value={record.gridSizeY} />
                <Detail label="Weather" value={record.weather} />
                <Detail label="Spacing (m)" value={record.spacing} />
                <Detail label="Crew Members" value={crewText} />
              </div>
            </Section>

            <Section title="GPS Location" description="Stored field coordinates.">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Detail label="Latitude" value={record.latitude || ""} />
                <Detail label="Longitude" value={record.longitude || ""} />
              </div>
            </Section>

            <Section title="Timing" description="Survey timing for X/Y lines and total field time.">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Detail label="Overall Start Time" value={record.overallStartTime} />
                <Detail label="Y Start Time" value={record.yStartTime} />
                <Detail label="Y End Time" value={record.yEndTime} />
                <Detail label="X Start Time" value={record.xStartTime} />
                <Detail label="X End Time" value={record.xEndTime} />
                <Detail label="Overall End Time" value={record.overallEndTime} />
              </div>
            </Section>

            <Section title="Field Notes" description="Observations, markings, obstacles, or decisions.">
              <p className="whitespace-pre-wrap rounded-xl border bg-slate-50 p-5 text-slate-700">
                {record.fieldNotes || "No notes added."}
              </p>
            </Section>

            {record.photos && record.photos.length > 0 && (
              <Section title="Photos" description="Field photos attached to this survey.">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {record.photos.map((photo, index) => (
                    <img
                      key={index}
                      src={photo}
                      alt={`Field photo ${index + 1}`}
                      className="h-40 w-full rounded-xl border object-cover"
                    />
                  ))}
                </div>
              </Section>
            )}
          </>
        ) : (
          <>
            <Section title="Project Information" description="Edit survey identity and status.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Project Name" name="projectName" type="text" value={record.projectName} onChange={handleChange} />
                <Field label="Site / Location" name="siteLocation" type="text" value={record.siteLocation} onChange={handleChange} />
                <Field label="Survey Date" name="surveyDate" type="date" value={record.surveyDate} onChange={handleChange} />

                <div>
                  <label htmlFor="status" className="mb-2 block text-sm font-medium text-slate-700">
                    Status
                  </label>

                  <select
                    id="status"
                    name="status"
                    value={record.status || "Draft"}
                    onChange={(event) =>
                      setRecord({ ...record, status: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
                  >
                    <option>Draft</option>
                    <option>Completed</option>
                    <option>Needs Review</option>
                    <option>Processed</option>
                  </select>
                </div>
              </div>
            </Section>

            <Section title="Grid Setup" description="Edit grid details.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                <Field label="Grid Number" name="gridNumber" type="text" value={record.gridNumber} onChange={handleChange} />
                <Field label="Grid Size X (m)" name="gridSizeX" type="number" value={record.gridSizeX} onChange={handleChange} />
                <Field label="Grid Size Y (m)" name="gridSizeY" type="number" value={record.gridSizeY} onChange={handleChange} />
                <Field label="Spacing (m)" name="spacing" type="number" value={record.spacing} onChange={handleChange} />
              </div>
            </Section>

            <Section title="Crew Members" description="Edit survey crew.">
              <div className="space-y-3">
                {crewMembers.map((member, index) => (
                  <div key={index} className="flex gap-3">
                    <input
                      type="text"
                      value={member}
                      onChange={(event) => handleCrewChange(index, event.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
                      placeholder={`Crew member ${index + 1}`}
                    />

                    <button
                      type="button"
                      onClick={() => removeCrewMember(index)}
                      className="rounded-xl border px-4 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addCrewMember}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                + Add Member
              </button>
            </Section>

            <Section title="GPS Location" description="Edit field coordinates.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Latitude" name="latitude" type="text" value={record.latitude || ""} onChange={handleChange} />
                <Field label="Longitude" name="longitude" type="text" value={record.longitude || ""} onChange={handleChange} />
              </div>
            </Section>

            <Section title="Timing" description="Edit survey timing.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <Field label="Overall Start Time" name="overallStartTime" type="time" value={record.overallStartTime} onChange={handleChange} />
                <Field label="Y Start Time" name="yStartTime" type="time" value={record.yStartTime} onChange={handleChange} />
                <Field label="Y End Time" name="yEndTime" type="time" value={record.yEndTime} onChange={handleChange} />
                <Field label="X Start Time" name="xStartTime" type="time" value={record.xStartTime} onChange={handleChange} />
                <Field label="X End Time" name="xEndTime" type="time" value={record.xEndTime} onChange={handleChange} />
                <Field label="Overall End Time" name="overallEndTime" type="time" value={record.overallEndTime} onChange={handleChange} />
              </div>
            </Section>

            <Section title="Photos" description="Add or remove field photos.">
              <label htmlFor="editPhotoUpload" className="block text-sm font-medium text-slate-700">
                Upload More Photos
              </label>

              <input
                id="editPhotoUpload"
                name="editPhotoUpload"
                title="Upload more field photos"
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
              />

              {record.photos && record.photos.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {record.photos.map((photo, index) => (
                    <div key={index} className="relative overflow-hidden rounded-xl border bg-white">
                      <img
                        src={photo}
                        alt={`Field photo ${index + 1}`}
                        className="h-40 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute right-2 top-2 rounded bg-black/70 px-2 py-1 text-xs text-white"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Field Notes" description="Edit observations and markings.">
              <textarea
  id="fieldNotes"
  name="fieldNotes"
  title="Field notes"
  placeholder="Write observations, markings, issues, or field notes here..."
  value={record.fieldNotes}
  onChange={handleChange}
  className="min-h-44 w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-900 placeholder:text-slate-500"
/>
            </Section>

            <div className="sticky bottom-0 rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <p className="text-sm text-slate-500">
                  Save changes to update this field record.
                </p>

                <button
                  type="button"
                  onClick={saveChanges}
                  className="rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-950">{value || "—"}</p>
    </div>
  );
}

function Field({
  label,
  name,
  type,
  value,
  onChange,
}: {
  label: string;
  name: string;
  type: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <div className="w-full">
      <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value || ""}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Draft: "border-slate-500 bg-slate-800 text-slate-100",
    Completed: "border-emerald-400 bg-emerald-950 text-emerald-100",
    "Needs Review": "border-amber-400 bg-amber-950 text-amber-100",
    Processed: "border-blue-400 bg-blue-950 text-blue-100",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-sm font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      {status}
    </span>
  );
}