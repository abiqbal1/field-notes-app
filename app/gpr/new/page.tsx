"use client";
import Section from "@/components/Section";
import Field from "@/components/Field";
import GridSketch from "@/components/GridSketch";
import type { GridMarker } from "@/types/survey";
import { useState } from "react";
import { useRouter } from "next/navigation";


export default function NewGPRSurvey() {
  const router = useRouter();
  const [crewMembers, setCrewMembers] = useState([""]);

  const [formData, setFormData] = useState({
    projectName: "",
    siteLocation: "",
    surveyDate: "",
    gridNumber: "",
    gridSizeX: "",
    gridSizeY: "",
    weather: "",
    spacing: "",
    status: "Draft",
    latitude: "",
    longitude: "",
    overallStartTime: "",
    yStartTime: "",
    yEndTime: "",
    xStartTime: "",
    xEndTime: "",
    overallEndTime: "",
    fieldNotes: "",
    photos: [] as string[],
    gridMarkers: [] as { x: number; y: number; note: string }[],
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setFormData((previousData) => ({ ...previousData, [name]: value }));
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

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported on this device.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((previousData) => ({
          ...previousData,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
      },
      () => alert("Unable to retrieve location.")
    );
  }
function addGridMarker(x: number, y: number) {
  const note = window.prompt(`Add note for X:${x}m, Y:${y}m`);

  if (!note) return;

  setFormData((previousData) => ({
    ...previousData,
    gridMarkers: [
      ...previousData.gridMarkers,
      { x, y, note },
    ],
  }));
}

function removeGridMarker(index: number) {
  setFormData((previousData) => ({
    ...previousData,
    gridMarkers: previousData.gridMarkers.filter((_, i) => i !== index),
  }));
}
  function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        setFormData((previousData) => ({
          ...previousData,
          photos: [...previousData.photos, reader.result as string],
        }));
      };

      reader.readAsDataURL(file);
    });
  }

  function removePhoto(index: number) {
    setFormData((previousData) => ({
      ...previousData,
      photos: previousData.photos.filter((_, i) => i !== index),
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const existingRecords = JSON.parse(
      localStorage.getItem("gprSurveys") || "[]"
    );

    const newRecord = {
      id: crypto.randomUUID(),
      ...formData,
      crewMembers: crewMembers.filter((member) => member.trim() !== ""),
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "gprSurveys",
      JSON.stringify([newRecord, ...existingRecords])
    );

    router.push("/");
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b bg-slate-950 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
              New Field Record
            </p>
            <h1 className="mt-1 text-3xl font-bold">New GPR Survey</h1>
            <p className="mt-1 text-sm text-slate-300">
              Capture grid setup, timing, GPS, photos, crew, and observations.
            </p>
          </div>

          <a
            href="/"
            className="rounded-xl border border-slate-700 px-5 py-3 text-center font-semibold hover:bg-slate-800"
          >
            Back to Dashboard
          </a>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="mx-auto max-w-6xl space-y-6 p-6">
        <Section title="Project Information" description="Basic survey identity and status.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Project Name" name="projectName" type="text" value={formData.projectName} onChange={handleChange} />
            <Field label="Site / Location" name="siteLocation" type="text" value={formData.siteLocation} onChange={handleChange} />
            <Field label="Survey Date" name="surveyDate" type="date" value={formData.surveyDate} onChange={handleChange} />
            <Field label="Weather" name="weather" type="text" value={formData.weather} onChange={handleChange}/> 
            <div>
              <label htmlFor="status" className="mb-2 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={(event) =>
                  setFormData((previousData) => ({
                    ...previousData,
                    status: event.target.value,
                  }))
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

        <Section title="Grid Setup" description="Grid dimensions, spacing, and grid number.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
            <Field label="Grid Number" name="gridNumber" type="text" value={formData.gridNumber} onChange={handleChange} />
            <Field label="Grid Size X (m)" name="gridSizeX" type="number" value={formData.gridSizeX} onChange={handleChange} />
            <Field label="Grid Size Y (m)" name="gridSizeY" type="number" value={formData.gridSizeY} onChange={handleChange} />
            <Field label="Spacing (m)" name="spacing" type="number" value={formData.spacing} onChange={handleChange} />
          </div>
        </Section>
        <Section
          title="Grid Markings"
          description="Click a grid cell to mark observations, obstacles, or anomalies."
          >
        <GridSketch
        gridSizeX={Number(formData.gridSizeX)}
    gridSizeY={Number(formData.gridSizeY)}
    spacing={Number(formData.spacing)}
    markers={formData.gridMarkers}
    onAddMarker={addGridMarker}
    onRemoveMarker={removeGridMarker}
  />
</Section>
        <Section title="Crew Members" description="Add everyone involved in the survey.">
          <div className="space-y-3">
            {crewMembers.map((member, index) => (
              <div key={index} className="flex gap-3">
                <input
                  type="text"
                  value={member}
                  onChange={(event) => handleCrewChange(index, event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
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

        <Section title="GPS Location" description="Capture the field position for this survey record.">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <Field label="Latitude" name="latitude" type="text" value={formData.latitude} onChange={handleChange} />
            <Field label="Longitude" name="longitude" type="text" value={formData.longitude} onChange={handleChange} />

            <button
              type="button"
              onClick={getCurrentLocation}
              className="rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Use Current Location
            </button>
          </div>
        </Section>

        <Section title="Timing" description="Track survey timing for X/Y lines and total duration.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Field label="Overall Start Time" name="overallStartTime" type="time" value={formData.overallStartTime} onChange={handleChange} />
            <Field label="Y Start Time" name="yStartTime" type="time" value={formData.yStartTime} onChange={handleChange} />
            <Field label="Y End Time" name="yEndTime" type="time" value={formData.yEndTime} onChange={handleChange} />
            <Field label="X Start Time" name="xStartTime" type="time" value={formData.xStartTime} onChange={handleChange} />
            <Field label="X End Time" name="xEndTime" type="time" value={formData.xEndTime} onChange={handleChange} />
            <Field label="Overall End Time" name="overallEndTime" type="time" value={formData.overallEndTime} onChange={handleChange} />
          </div>
        </Section>

        <Section title="Photos" description="Attach setup photos, grid photos, marker photos, or screenshots.">
          <label htmlFor="photoUpload" className="block text-sm font-medium text-slate-700">
            Upload Photos
          </label>

          <input
            id="photoUpload"
            name="photoUpload"
            title="Upload field photos"
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoUpload}
            className="mt-2 block w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
          />

          {formData.photos.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {formData.photos.map((photo, index) => (
                <div key={index} className="relative overflow-hidden rounded-xl border bg-white">
                  <img src={photo} alt={`Field photo ${index + 1}`} className="h-36 w-full object-cover" />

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

        <Section title="Field Notes" description="Observations, markings, issues, obstacles, or field decisions.">
          <textarea
            id="fieldNotes"
            name="fieldNotes"
            value={formData.fieldNotes}
            onChange={handleChange}
            className="min-h-44 w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-900 placeholder:text-slate-500"
            placeholder="Write observations, markings, issues, or field notes here..."
          />
        </Section>

        <div className="sticky bottom-0 rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <p className="text-sm text-slate-500">
              Save this GPR survey record to the local field archive.
            </p>

            <button
              type="submit"
              className="rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Save GPR Survey
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
