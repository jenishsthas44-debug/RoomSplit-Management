import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import { useAuth } from "../context/useAuth";
import { formatDateTime, formatRole } from "../utils/formatters";

export default function Profile() {
  const { user, saveProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setSelectedFile(file);
    setRemovePicture(false);
    setStatusMessage(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setStatusMessage({
        type: "error",
        text: "Full name must be at least 2 characters.",
      });
      return;
    }

    const body = new FormData();
    body.append("full_name", fullName.trim());
    if (selectedFile) {
      body.append("profile_picture", selectedFile);
    } else if (removePicture && user?.role === "admin") {
      body.append("remove_picture", "true");
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      const data = await saveProfile(body);
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setRemovePicture(false);
      setStatusMessage({
        type: "success",
        text: data.message || "Profile updated successfully.",
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
          Account Settings
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
          Profile &amp; Picture
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Update your display name and profile picture. Regular users must keep
          a profile picture; for Admins it is optional.
        </p>
      </div>

      <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

      <Card>
        <div className="flex flex-col gap-5 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              src={removePicture ? null : previewUrl || user?.profile_picture}
              name={user?.full_name}
              size="xl"
            />
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                {user?.full_name}
              </h2>
              <p className="text-xs text-stone-500">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="brand">{formatRole(user?.role)}</Badge>
                <span className="text-xs text-stone-500">
                  Created {formatDateTime(user?.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
          <Input
            id="profileFullName"
            label="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <div className="rounded-xl border border-stone-200 bg-canvas p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="profilePhotoInput"
                className="text-sm font-medium text-stone-800"
              >
                Upload new profile picture
              </label>
              <Badge variant={isAdmin ? "neutral" : "warning"}>
                {isAdmin ? "Optional for Admin" : "Mandatory for Users"}
              </Badge>
            </div>

            <input
              id="profilePhotoInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="mt-3 block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-stone-800 hover:file:bg-stone-100"
            />

            {isAdmin && user?.profile_picture && (
              <label className="mt-3 flex items-center gap-2 text-xs text-stone-600">
                <input
                  type="checkbox"
                  checked={removePicture}
                  onChange={(e) => setRemovePicture(e.target.checked)}
                  className="h-4 w-4 accent-brand-600"
                />
                <span>Remove current profile picture (allowed for Admin)</span>
              </label>
            )}
          </div>

          <div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving changes..." : "Save profile"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
