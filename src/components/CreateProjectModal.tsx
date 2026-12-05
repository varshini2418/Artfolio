"use client";

import { useState } from "react";
import { CATS } from "@/lib/artfolio/data";
import { useArtfolio } from "@/context/ArtfolioContext";

export function CreateProjectModal() {
  const { createModalOpen, closeCreateProject, createProject } = useArtfolio();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(0);
  const [tools, setTools] = useState("");
  const [desc, setDesc] = useState("");
  const [steps, setSteps] = useState("");
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [bfFile, setBfFile] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [bfPreview, setBfPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!createModalOpen) return null;

  const readPreview = (
    file: File | undefined,
    setFile: (f: File | null) => void,
    setPreview: (p: string | null) => void
  ) => {
    if (!file) {
      setFile(null);
      setPreview(null);
      return;
    }
    setFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const resetAndClose = () => {
    setTitle("");
    setCategory(0);
    setTools("");
    setDesc("");
    setSteps("");
    setImgFile(null);
    setBfFile(null);
    setImgPreview(null);
    setBfPreview(null);
    closeCreateProject();
  };

  const handlePublish = async () => {
    setSaving(true);
    const created = await createProject({
      t: title,
      c: category,
      tools: tools
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      ds: desc,
      st: steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      imgFile,
      bfFile,
      imgPreview,
      bfPreview,
    });
    setSaving(false);
    if (created) {
      setTitle("");
      setCategory(0);
      setTools("");
      setDesc("");
      setSteps("");
      setImgFile(null);
      setBfFile(null);
      setImgPreview(null);
      setBfPreview(null);
    }
  };

  return (
    <div
      className="ov"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) resetAndClose();
      }}
    >
      <div className="card md" role="dialog" aria-modal="true">
        <h2>Create project</h2>
        <label className="l" htmlFor="pt">
          Title
        </label>
        <input
          id="pt"
          className="in"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="l" htmlFor="pc">
          Category
        </label>
        <select
          id="pc"
          className="in"
          value={category}
          onChange={(e) => setCategory(Number(e.target.value))}
        >
          {CATS.map((c, i) => (
            <option key={c} value={i}>
              {c}
            </option>
          ))}
        </select>
        <label className="l" htmlFor="ptl">
          Tools used (comma separated)
        </label>
        <input
          id="ptl"
          className="in"
          placeholder="Figma, Illustrator"
          value={tools}
          onChange={(e) => setTools(e.target.value)}
        />
        <label className="l" htmlFor="pd">
          Short description
        </label>
        <input
          id="pd"
          className="in"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <label className="l" htmlFor="ps">
          Design process (one step per line)
        </label>
        <textarea
          id="ps"
          className="in"
          rows={4}
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
        />
        <label className="l" htmlFor="fi">
          Final design image
        </label>
        <input
          id="fi"
          type="file"
          accept="image/*"
          className="in"
          onChange={(e) =>
            readPreview(e.target.files?.[0], setImgFile, setImgPreview)
          }
        />
        <label className="l" htmlFor="fb">
          Before image (optional)
        </label>
        <input
          id="fb"
          type="file"
          accept="image/*"
          className="in"
          onChange={(e) =>
            readPreview(e.target.files?.[0], setBfFile, setBfPreview)
          }
        />
        <div className="row" style={{ marginTop: 18 }}>
          <button
            type="button"
            className="btn p"
            disabled={saving}
            onClick={handlePublish}
          >
            {saving ? "Publishing..." : "Publish project"}
          </button>
          <button
            type="button"
            className="btn"
            disabled={saving}
            onClick={resetAndClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
