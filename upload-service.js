import { cloudinaryConfig } from './config.js';

export async function uploadImageToCloudinary(file) {
    // Validasi ukuran: 10MB = 10 * 1024 * 1024 bytes
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
        alert("Ukuran gambar terlalu besar! Maksimal adalah 10 MB.");
        return null;
    }

    const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`;
    const UPLOAD_PRESET = cloudinaryConfig.uploadPreset;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
        const response = await fetch(CLOUDINARY_URL, { method: "POST", body: formData });
        const data = await response.json();

        if (!response.ok) {
            console.error("Cloudinary Detail Error:", data.error.message);
            return null;
        }

        return data.secure_url;
    } catch (error) {
        console.error("Gagal total upload:", error);
        return null;
    }
}