
"use client";

import { useState } from "react";

export default function UserShortcutForm() {
  const [formData, setFormData] = useState({
    usercode: "",
    shortcut: "",
    url: "",
    url2: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Form Data:", formData);

    alert("Shortcut Saved Successfully!");
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow">

      <h2 className="text-2xl font-bold mb-6">
        User Shortcut Form
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label>User Code</label>
          <input
            type="text"
            name="usercode"
            value={formData.usercode}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label>Shortcut</label>
          <input
            type="text"
            name="shortcut"
            value={formData.shortcut}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label>URL</label>
          <input
            type="text"
            name="url"
            value={formData.url}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label>URL 2</label>
          <input
            type="text"
            name="url2"
            value={formData.url2}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          Save Shortcut
        </button>

      </form>
    </div>
  );
}
