import React, { useState, useRef } from "react";

export default function Sidebar({
  towers = [],
  links = [],
  selectedLinkId,
  onEditTower,
  onDeleteTower,
  onShowFresnel,
  onDeleteLink,
  onExport,
  onImport,
  onClearAll,
  theme = "dark",
  setTheme = () => {}
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showImportBox, setShowImportBox] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const fileRef = useRef(null);

  function handleImport(raw) {
    try {
      const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
      onImport && onImport(obj);
      setShowImportBox(false);
      setPasteText("");
    } catch {
      alert("Invalid JSON");
    }
  }

  function manualAdd() {
    const lat = Number(prompt("Latitude"));
    const lng = Number(prompt("Longitude"));
    const freq = Number(prompt("Frequency GHz", "5"));
    const label = prompt("Label", "");
    if (!isFinite(lat) || !isFinite(lng)) return alert("Invalid");
    onImport &&
      onImport({
        towers: [...towers, { id: "manual-" + Date.now(), lat, lng, frequencyGHz: freq, label }],
        links
      });
  }

  return (
    <div className="relative h-screen">
      <aside
        className={`transition-all duration-300 h-full p-4 overflow-y-auto flex flex-col gap-4 ${
          collapsed ? "w-16" : "w-80"
        } ${
          theme === "dark"
            ? "bg-[#0a0f1b] text-white border-r border-slate-800"
            : "bg-white text-slate-900 border-r border-slate-300"
        }`}
      >
        {!collapsed && (
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 text-black font-bold rounded-md flex items-center justify-center">
                RF
              </div>
              <div>
                <div className="text-lg font-semibold leading-5">RF Link Planner</div>
                <div className="text-xs opacity-60">Towers · Links · Fresnel</div>
              </div>
            </div>

            <button
              className="px-3 py-2 rounded-md border border-white/20"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>
        )}

        {!collapsed && (
          <>
            <div className="bg-white/5 p-3 rounded-md">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm font-semibold">Towers</div>
                <div className="text-xs opacity-70">{towers.length}</div>
              </div>

              <div className="flex flex-col gap-2 max-h-48 overflow-auto pr-1">
                {towers.map((t) => (
                  <div key={t.id} className="flex justify-between p-2 rounded-md bg-white/5 hover:bg-white/10">
                    <div>
                      <div className="text-sm font-semibold">{t.label || t.id.slice(0, 6)}</div>
                      <div className="text-xs opacity-70">{t.lat.toFixed(4)}, {t.lng.toFixed(4)}</div>
                      <div className="text-xs opacity-70">{t.frequencyGHz} GHz</div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={t.frequencyGHz}
                        className="w-20 text-xs px-2 py-1 rounded bg-white text-slate-900"
                        onChange={(e) => onEditTower(t.id, { frequencyGHz: Number(e.target.value) })}
                      />

                      <button className="px-2 py-1 text-xs bg-rose-600 rounded" onClick={() => onDeleteTower(t.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/5 p-3 rounded-md">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm font-semibold">Links</div>
                <div className="text-xs opacity-70">{links.length}</div>
              </div>

              <div className="flex flex-col gap-2 max-h-48 overflow-auto pr-1">
                {links.map((l) => (
                  <div
                    key={l.id}
                    className={`p-3 rounded-md flex justify-between items-center ${
                      selectedLinkId === l.id ? "bg-amber-600/20 ring-1 ring-amber-400" : "bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{l.id.slice(0, 6)}</div>
                      <div className="text-xs opacity-70">{(l.distanceMeters / 1000).toFixed(2)} km • {l.frequencyGHz} GHz</div>
                    </div>

                    <div className="flex gap-2">
                      <button className="px-2 py-1 text-xs bg-emerald-600 rounded" onClick={() => onShowFresnel(l.id)}>
                        Show
                      </button>
                      <button className="px-2 py-1 text-xs bg-rose-600 rounded" onClick={() => onDeleteLink(l.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/5 p-3 rounded-md flex flex-col gap-3">
              <button className="w-full px-3 py-2 bg-emerald-600 rounded text-sm" onClick={manualAdd}>
                Add Tower
              </button>

              <button className="w-full px-3 py-2 bg-amber-500 rounded text-sm" onClick={onExport}>
                Export JSON
              </button>

              <button className="w-full px-3 py-2 bg-slate-700 rounded text-sm" onClick={() => fileRef.current.click()}>
                Import JSON File
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => handleImport(reader.result);
                  reader.readAsText(file);
                }}
              />

              <button className="w-full px-3 py-2 bg-slate-800 rounded text-sm" onClick={() => setShowImportBox(!showImportBox)}>
                Paste JSON
              </button>

              {showImportBox && (
                <div>
                  <textarea
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    className="w-full h-24 p-2 text-sm bg-white rounded text-slate-900"
                  />
                  <button className="w-full mt-2 px-3 py-2 bg-emerald-600 rounded text-sm" onClick={() => handleImport(pasteText)}>
                    Import
                  </button>
                </div>
              )}

              <button className="w-full px-3 py-2 bg-rose-700 rounded text-sm" onClick={onClearAll}>
                Clear All
              </button>
            </div>
          </>
        )}

        {!collapsed && (
          <div className="text-xs opacity-60 mt-auto"></div>
        )}

        <div className="absolute right-4 bottom-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`w-10 h-10 rounded-full shadow-lg border flex items-center justify-center ${
              theme === "dark" ? "bg-white text-slate-900" : "bg-slate-900 text-white"
            }`}
            aria-label="Toggle sidebar"
          >
            {collapsed ? "›" : "‹"}
          </button>
        </div>
      </aside>
    </div>
  );
}
