"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiFileText, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface Article {
  id: number;
  title: string;
  image_url?: string;
  description?: string;
  link?: string;
  info_json?: Record<string, unknown>;
  created_datetime?: string;
  updated_datetime?: string;
}

export default function ArticleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;
  const isNew = articleId === "new";

  const [article, setArticle] = useState<Article | null>(null);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileUploading, setFileUploading] = useState(false);
  const [link, setLink] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const fetchArticle = useCallback(async () => {
    try {
      const response = await fetch(`/api/masters/articles/${articleId}`);
      if (!response.ok) throw new Error("Failed to fetch article");
      const data = await response.json();
      setArticle(data);
      setTitle(data.title || "");
      setImageUrl(data.image_url || "");
      if (
        data.image_url &&
        process.env.NEXT_PUBLIC_S3_BUCKET &&
        process.env.NEXT_PUBLIC_S3_REGION
      ) {
        // Construct full URL from S3 key stored in DB
        const fullUrl = `https://${process.env.NEXT_PUBLIC_S3_BUCKET}.s3.${process.env.NEXT_PUBLIC_S3_REGION}.amazonaws.com/${data.image_url}`;
        setPreviewUrl(fullUrl);
      }
      setLink(data.link || "");
      setDescription(data.description || "");
      // no additional info field in DB; ignore any info_json
    } catch (error) {
      toast.error("Failed to load article details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    if (!isNew) fetchArticle();
  }, [articleId, isNew, fetchArticle]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/articles"
        : `/api/masters/articles/${articleId}`;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          image_url: imageUrl,
          description,
          link,
        }),
      });

      if (!response.ok) throw new Error("Failed to save article");

      toast.success(isNew ? "Article created" : "Article updated");
      router.push("/masters/articles");
    } catch (error) {
      toast.error("Failed to save article");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <div className="flex-1 p-8 flex items-center justify-center">
            <div className="text-gray-500">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 p-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/masters/articles"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiFileText /> {isNew ? "Add New Article" : "Edit Article"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Article title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image (upload)
                </label>

                {previewUrl && (
                  <div className="mb-2">
                    <img
                      src={previewUrl}
                      alt="preview"
                      className="h-32 object-contain"
                    />
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setFileUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append("file", f);

                      const uploadRes = await fetch("/api/upload", {
                        method: "POST",
                        body: fd,
                      });

                      if (!uploadRes.ok) {
                        const errBody = await uploadRes
                          .json()
                          .catch(() => null);
                        const msg =
                          errBody?.error ||
                          `Upload failed (status ${uploadRes.status})`;
                        console.error(
                          "Upload error:",
                          uploadRes.status,
                          errBody
                        );
                        toast.error(msg);
                        setFileUploading(false);
                        return;
                      }

                      const { key } = await uploadRes.json();
                      // Store only the key in DB
                      setImageUrl(key);
                      // Construct full URL for preview
                      if (
                        process.env.NEXT_PUBLIC_S3_BUCKET &&
                        process.env.NEXT_PUBLIC_S3_REGION
                      ) {
                        const fullUrl = `https://${process.env.NEXT_PUBLIC_S3_BUCKET}.s3.${process.env.NEXT_PUBLIC_S3_REGION}.amazonaws.com/${key}`;
                        setPreviewUrl(fullUrl);
                      }
                      toast.success("Image uploaded");
                    } catch (err) {
                      console.error("Upload error:", err);
                      toast.error("Image upload failed");
                    } finally {
                      setFileUploading(false);
                    }
                  }}
                  className="w-full"
                />
                {fileUploading && (
                  <p className="text-sm text-gray-500 mt-1">Uploading...</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Uploaded image public URL will be saved in the DB.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link
                </label>
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Article description"
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Additional info removed — not present in DB */}

              {article && (
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <p className="font-medium">Created</p>
                    <p>
                      {article.created_datetime
                        ? new Date(article.created_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Updated</p>
                    <p>
                      {article.updated_datetime
                        ? new Date(article.updated_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
                >
                  <FiSave size={18} />
                  {saving ? "Saving..." : "Save"}
                </button>

                <Link
                  href="/masters/articles"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
