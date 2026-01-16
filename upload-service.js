// GANTI INI DENGAN DATA CLOUDINARY ANDA
const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dkugj9x7m/image/upload";
const UPLOAD_PRESET = "krenkass_upload"; // Contoh: moderne_upload


export async function uploadImageToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    formData.append("folder", "krenkass_products"); // Opsional: nama folder di Cloudinary

    try {
        const response = await fetch(CLOUDINARY_URL, {
            method: "POST",
            body: formData
        });

        if (!response.ok) throw new Error("Gagal upload gambar");

        const data = await response.json();
        return data.secure_url; // Ini URL gambar https yang siap dipakai
    } catch (error) {
        console.error("Error uploading image:", error);
        alert("Gagal mengupload gambar. Cek koneksi internet.");
        return null;
    }
}