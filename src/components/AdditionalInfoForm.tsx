"use client";

import React, { useState, useEffect } from "react";

interface AdditionalInfoFormProps {
  infoJson: string;
  setInfoJson: (value: string) => void;
  placeholders?: Record<string, string>;
}

// Default template for colleges
const defaultTemplate = {
  Stats: {
    Acceptance_Rate: "",
    Average_ACT_Score: "",
    Average_SAT_Score: "",
  },
  School_Type: "",
  Honors_College: "",
  Application_Method: {
    Common_App: "",
    Application_Fee: "",
  },
  Application_Deadlines: {
    Early_Action: "",
    Regular_Decision: "",
  },
  Religious_Affiliation: "",
  Application_Requirement: {
    Requirement_Details: "",
    "SAT/ACT_Requirement": "",
    Date: "",
  },
  Estimated_Cost_of_Education: {
    Out_of_State: "",
    In_State_Fees: "",
    In_State_Tuition: "",
    Average_Net_Price: "",
  },
};

const mergeWithTemplate = (
  existing: Record<string, unknown>
): Record<string, unknown> => {
  const result = JSON.parse(JSON.stringify(defaultTemplate));

  // collect template leaf paths like ["Application_Requirement", "Requirement_Details"]
  const templateLeaves: Array<{ parentPath: string[]; leafKey: string }> = [];
  const walkTemplate = (node: Record<string, unknown>, path: string[] = []) => {
    for (const k of Object.keys(node)) {
      const v = node[k] as unknown;
      if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        walkTemplate(v as Record<string, unknown>, [...path, k]);
      } else {
        templateLeaves.push({ parentPath: path, leafKey: k });
      }
    }
  };
  walkTemplate(defaultTemplate);

  // work on a shallow clone of existing so we can mutate safely
  const src = JSON.parse(JSON.stringify(existing || {}));

  // Normalize keys in src to match template keys (handle spaces, slashes, underscores, case)
  const normalizeKey = (k: string) =>
    k
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const normalizeRecursively = (
    srcNode: Record<string, unknown>,
    templateNode: Record<string, unknown>
  ) => {
    for (const key of Object.keys(srcNode)) {
      const normKey = normalizeKey(key);
      // find matching template child key
      const match = Object.keys(templateNode).find(
        (tk) => normalizeKey(tk) === normKey
      );
      if (match && match !== key) {
        // move value to template-named key
        (srcNode as Record<string, unknown>)[match] = srcNode[key];
        delete (srcNode as Record<string, unknown>)[key];
      }
    }
    // now recurse for children
    for (const tk of Object.keys(templateNode)) {
      if (
        tk in srcNode &&
        typeof srcNode[tk] === "object" &&
        srcNode[tk] !== null &&
        !Array.isArray(srcNode[tk]) &&
        typeof templateNode[tk] === "object" &&
        templateNode[tk] !== null &&
        !Array.isArray(templateNode[tk])
      ) {
        normalizeRecursively(
          srcNode[tk] as Record<string, unknown>,
          templateNode[tk] as Record<string, unknown>
        );
      }
    }
  };

  normalizeRecursively(
    src as Record<string, unknown>,
    defaultTemplate as Record<string, unknown>
  );

  // For every template leaf, if src has that leaf as a top-level key, move it
  // into the nested parent object within src (so merge will pick it up there)
  for (const leaf of templateLeaves) {
    const { parentPath, leafKey } = leaf;
    if (leafKey in src) {
      // ensure parent object exists in src
      let current: Record<string, unknown> = src as Record<string, unknown>;
      for (const seg of parentPath) {
        if (!(seg in current) || typeof current[seg] !== "object") {
          (current as Record<string, unknown>)[seg] = {} as Record<
            string,
            unknown
          >;
        }
        current = current[seg] as Record<string, unknown>;
      }
      // If nested is empty or missing, move the top-level value into nested
      if (
        !(leafKey in current) ||
        current[leafKey] === null ||
        current[leafKey] === ""
      ) {
        current[leafKey] = (src as Record<string, unknown>)[leafKey];
        delete (src as Record<string, unknown>)[leafKey];
      }
    }
  }

  // now deep merge src into result
  const merge = (
    target: Record<string, unknown>,
    source: Record<string, unknown>
  ) => {
    for (const key in source) {
      const sourceValue = source[key];
      if (
        typeof sourceValue === "object" &&
        sourceValue !== null &&
        !Array.isArray(sourceValue)
      ) {
        const targetValue = target[key];
        if (
          typeof targetValue === "object" &&
          targetValue !== null &&
          !Array.isArray(targetValue)
        ) {
          merge(
            targetValue as Record<string, unknown>,
            sourceValue as Record<string, unknown>
          );
        } else {
          target[key] = sourceValue;
        }
      } else {
        target[key] = sourceValue;
      }
    }
  };

  merge(result, src as Record<string, unknown>);
  return result;
};

export function AdditionalInfoForm({
  infoJson,
  setInfoJson,
  placeholders = {},
}: AdditionalInfoFormProps) {
  const [parsed, setParsed] = useState<Record<string, unknown>>({});
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    const updateParsed = () => {
      if (infoJson.trim()) {
        try {
          const parsedData = JSON.parse(infoJson);
          const merged = mergeWithTemplate(parsedData);
          setParsed(merged);
        } catch {
          setParsed(mergeWithTemplate({}));
        }
      } else {
        setParsed(mergeWithTemplate({}));
      }
    };
    updateParsed();
  }, [infoJson]);

  const handleValueChange = (path: string[], value: unknown) => {
    const newParsed = JSON.parse(JSON.stringify(parsed));
    let current: Record<string, unknown> = newParsed;
    for (let i = 0; i < path.length - 1; i++) {
      if (!(path[i] in current)) {
        current[path[i]] = {};
      }
      current = current[path[i]] as Record<string, unknown>;
    }
    current[path[path.length - 1]] = value;
    setParsed(newParsed);
    setInfoJson(JSON.stringify(newParsed, null, 2));
  };

  const renderField = (key: string, value: unknown, path: string[] = []) => {
    const currentPath = [...path, key];
    const isObject =
      typeof value === "object" && value !== null && !Array.isArray(value);

    // Check if field name suggests it's a date field
    const isDateField =
      key.toLowerCase().includes("date") ||
      key.toLowerCase().includes("_at") ||
      key === "Date";

    // Convert date string to date input format (YYYY-MM-DD)
    const getDateInputValue = () => {
      const strValue = String(value ?? "");
      if (!strValue) return "";
      // Handle ISO date format (YYYY-MM-DD) or similar
      const match = strValue.match(/(\d{4}-\d{2}-\d{2})/);
      return match ? match[1] : strValue;
    };

    if (isObject) {
      return (
        <div
          key={key}
          className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
        >
          <div className="mb-3">
            <label className="block text-sm font-semibold text-gray-800">
              {key}
            </label>
          </div>
          <div className="ml-4 space-y-3">
            {Object.entries(value as Record<string, unknown>).map(
              ([nestedKey, nestedValue]) =>
                renderField(nestedKey, nestedValue, currentPath)
            )}
          </div>
        </div>
      );
    }

    return (
      <div key={key} className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {key}
        </label>
        <input
          type={isDateField ? "date" : "text"}
          value={isDateField ? getDateInputValue() : String(value ?? "")}
          onChange={(e) => handleValueChange(currentPath, e.target.value)}
          placeholder={placeholders[key] || ""}
          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>
    );
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setShowRaw(false)}
          className={`flex-1 py-2 px-3 text-sm font-medium transition-colors ${
            !showRaw
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Form View
        </button>
        <button
          onClick={() => setShowRaw(true)}
          className={`flex-1 py-2 px-3 text-sm font-medium transition-colors ${
            showRaw
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          JSON View
        </button>
      </div>

      {showRaw ? (
        <textarea
          value={infoJson}
          readOnly
          placeholder='{"key": "value", "nested": {"key": "value"}}'
          rows={12}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm bg-gray-50 cursor-not-allowed"
        />
      ) : (
        <div className="p-4">
          {Object.keys(parsed).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No additional info data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(parsed).map(([key, value]) =>
                renderField(key, value)
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
