import { db, doc, getDoc } from './firebase-config.js';

export async function loadStoreInfo() {
    try {
        const storeDoc = await getDoc(doc(db, "settings", "store"));
        if (storeDoc.exists()) {
            const data = storeDoc.data();
            // Update footer elements
            const footerStoreName = document.getElementById('footerStoreName');
            const footerStoreDesc = document.getElementById('footerStoreDesc');
            const footerEmail = document.getElementById('footerEmail');
            const footerPhone = document.getElementById('footerPhone');
            const footerAddress = document.getElementById('footerAddress');
            const footerCopyrightName = document.getElementById('footerCopyrightName');

            if (footerStoreName) footerStoreName.textContent = data.storeName || 'KRENKASS';
            if (footerStoreDesc) footerStoreDesc.textContent = data.storeDescription || 'Fashion modern untuk gaya hidup kontemporer. Kualitas premium, desain timeless.';
            if (footerEmail) footerEmail.textContent = data.storeEmail || 'info@krenkass.com';
            if (footerPhone) footerPhone.textContent = data.storePhone || '+62 123 456 789';
            if (footerAddress) footerAddress.innerHTML = (data.storeAddress || 'Jl. Fashion No. 123<br>Jakarta, Indonesia').replace(/\n/g, '<br>');
            if (footerCopyrightName) footerCopyrightName.textContent = data.storeName || 'KRENKASS';
        }
    } catch (error) {
        console.error("Gagal memuat informasi toko:", error);
    }
}
