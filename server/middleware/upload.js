// In middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const videoStorage = './uploads/videos/';

// Ensure the directory exists
if (!fs.existsSync(videoStorage)) {
    fs.mkdirSync(videoStorage, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, videoStorage);
    },
    filename: (req, file, cb) => {
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB Limit
    fileFilter: (req, file, cb) => {
        // Allow videos and common image formats for thumbnails
        const filetypes = /mp4|mov|avi|mkv|jpeg|jpg|png|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Error: File type not supported!'));
        }
    }
});

module.exports = upload;