export const handleUpload = async (file: File | null) => {
  if (!file) return;

  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = async () => {
    const base64Image = reader.result;

    await fetch("/api/process-receipt", {
      method: "POST",
      body: JSON.stringify({ image: base64Image }),
    });
  };
};
