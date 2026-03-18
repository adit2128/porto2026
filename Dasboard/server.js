const express = require('express');
const fileUpload = require('express-fileupload');
const fs = require('fs-extra');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Update Path: Dari 'Porto' menjadi 'dokumentasi'
const BASE_PATH = 'D:/Belajar_html/dokumentasi/feeds';

app.use(cors());
app.use(express.json());
app.use(fileUpload());

// Endpoint untuk Upload Feed
app.post('/upload-feed', async (req, res) => {
    try {
        const { folderName, caption } = req.body;
        
        // Bersihkan nama folder dari karakter aneh
        const cleanFolderName = folderName.replace(/[^a-zA-Z0-9_-]/g, '_');
        const targetDir = path.join(BASE_PATH, cleanFolderName);

        // 1. Buat Folder di Drive D
        await fs.ensureDir(targetDir);

        // 2. Simpan file caption.txt
        await fs.writeFile(path.join(targetDir, 'caption.txt'), caption);

        // 3. Simpan Foto-foto sesuai urutan yang dikirim client
        if (req.files && req.files.photos) {
            // Jika cuma 1 foto, jadikan array agar bisa di-loop
            let photos = Array.isArray(req.files.photos) ? req.files.photos : [req.files.photos];
            
            for (let i = 0; i < photos.length; i++) {
                const photo = photos[i];
                // Kita beri prefix angka agar urutan file di folder konsisten (01_foto.jpg, dst)
                const fileName = `${String(i + 1).padStart(2, '0')}_${photo.name}`;
                await photo.mv(path.join(targetDir, fileName));
            }
        }

        res.json({ success: true, message: `Berhasil! Folder ${cleanFolderName} tercipta di Drive D.` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});
// Endpoint Baru untuk Manajemen Karya
app.post('/upload-karya', async (req, res) => {
    try {
        const { folderName, customNames } = req.body; // customNames adalah array nama file baru
        const BASE_KARYA = 'D:/Belajar_html/dokumentasi/karya';
        const targetDir = path.join(BASE_KARYA, folderName);

        await fs.ensureDir(targetDir);

        if (req.files && req.files.photos) {
            let photos = Array.isArray(req.files.photos) ? req.files.photos : [req.files.photos];
            let names = JSON.parse(customNames); // Ambil list nama dari dashboard

            for (let i = 0; i < photos.length; i++) {
                const photo = photos[i];
                const extension = path.extname(photo.name);
                // Gunakan nama kustom dari input dashboard
                const newFileName = `${names[i]}${extension}`;
                await photo.mv(path.join(targetDir, newFileName));
            }
        }

        res.json({ success: true, message: `Karya berhasil disimpan di folder /karya/${folderName}` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server Admin Aktif: http://localhost:${PORT}`);
    console.log(`📂 Folder Tujuan: ${BASE_PATH}`);
});

// Endpoint untuk Upload Skill (PNG Aplikasi)
app.post('/upload-skill', async (req, res) => {
    try {
        const { skillName } = req.body;
        const BASE_SKILLS = 'D:/Belajar_html/dokumentasi/skills';
        await fs.ensureDir(BASE_SKILLS);

        if (req.files && req.files.photo) {
            const photo = req.files.photo;
            // Simpan dengan nama skill (misal: Photoshop.png)
            const fileName = `${skillName}${path.extname(photo.name)}`;
            await photo.mv(path.join(BASE_SKILLS, fileName));
            res.json({ success: true, message: `Skill ${skillName} berhasil diunggah!` });
        }
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Endpoint untuk Upload Foto Profil
app.post('/upload-profile', async (req, res) => {
    try {
        const BASE_PROFILE = 'D:/Belajar_html/dokumentasi/profile';
        await fs.ensureDir(BASE_PROFILE);

        if (req.files && req.files.photo) {
            const photo = req.files.photo;
            // Selalu simpan dengan nama 'my-profile.jpg' agar mudah dipanggil di frontend
            await photo.mv(path.join(BASE_PROFILE, 'my-profile.jpg'));
            res.json({ success: true, message: "Foto profil berhasil diperbarui!" });
        }
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});