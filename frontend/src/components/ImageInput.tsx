import { Label } from "@heroui/react";
import { Edit2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { coverSchema } from "../schema/course";

function ImageInput({
  label,
  image,
  setImage,
}: {
  label: ReactNode;
  image: File | null;
  setImage: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    const result = coverSchema.safeParse(file);
    if (result.success) {
      const uri = URL.createObjectURL(file);
      setPreview(uri);
      setError(null);
    } else {
      setError(result.error.issues[0].message);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="cover">{label}</Label>
      {preview && (
        <button
          className="overflow-hidden rounded-xl group relative cursor-pointer"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <div className="group-hover:flex hidden opacity-0 hover:opacity-100 transition bg-black/50 z-10 w-full h-20 absolute top-0 left-0 items-center justify-center gap-2">
            <Edit2 /> Edit
          </div>
          <img
            className="w-full h-20 object-cover rounded-xl object-center group-hover:scale-105 transition"
            src={preview}
          />
        </button>
      )}
      <input
        id="cover"
        className={image ? "opacity-0 w-0 h-0 absolute" : "input"}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        ref={inputRef}
        onChange={handleFile}
      />
      {error && <p className="text-danger text-xs">{error}</p>}
    </div>
  );
}

export default ImageInput;
