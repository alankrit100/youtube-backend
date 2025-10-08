const express = require('express');
// CRITICAL: We need mergeParams: true to access :projectId from the parent router
const projectVideoRouter = express.Router({ mergeParams: true }); 
const videoRouter = express.Router();

const {
    getVideosForProject,
    getVideoById,
    uploadVideo,
    deleteVideo,
    updateVideo // Make sure this is imported
} = require('../controllers/videos');

// Import middleware
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload'); // The file upload handler

// --- Nested Routes (under /api/projects/:projectId/videos) ---
projectVideoRouter.use(protect);

projectVideoRouter.route('/')
    .get(getVideosForProject)
    .post(upload.single('video'), uploadVideo); // Use upload middleware for a single file named 'video'

// --- Top-Level Routes (under /api/videos) ---
videoRouter.use(protect);

videoRouter.route('/:id')
    .get(getVideoById)
    .put(updateVideo)    // Added the PUT route for updating
    .delete(deleteVideo);

// Export both routers in an object
module.exports = { 
    projectVideoRouter, 
    videoRouter 
};