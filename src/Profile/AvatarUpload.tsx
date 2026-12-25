import { type ChangeEvent } from "react";
import Avatar from "./Avatar";

interface AvatarUploadProps {
  id: number;
  name: string;
  onSelect: (file: Blob | null) => void;
}

function AvatarUpload({ id, name, onSelect }: AvatarUploadProps) {
  // Smanjuje svaku fotografiju na najviše 400 px prije slanja
  const choose = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const chosen = input.files?.[0];
    onSelect(null);
    if (!chosen) return;

    try {
      const image = await createImageBitmap(chosen);
      const scale = Math.min(1, 400 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext("2d")!;
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(onSelect, "image/jpeg", 0.85);
    } catch {
      input.value = "";
      alert("Ovaj fajl se ne može otvoriti kao slika.");
    }
  };

  return (
    <div>
      <Avatar id={id} name={name} />
      <p>
        <label>
          Profilna slika (JPG, PNG ili WEBP)
          <br />
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} />
        </label>
      </p>
    </div>
  );
}

export default AvatarUpload;