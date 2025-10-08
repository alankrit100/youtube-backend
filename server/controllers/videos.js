const Video = require('../models/Video');
const Project = require('../models/Project');

// @desc    Get all videos for a specific project
// @route   GET /api/projects/:projectId/videos
// @access  Private
const getVideosForProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.projectId);
        if (!project || project.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        const videos = await Video.find({ project: req.params.projectId });
        res.status(200).json({ success: true, count: videos.length, data: videos });
    } catch (err) {
        next(err);
    }
};

// @desc    Get a single video
// @route   GET /api/videos/:id
// @access  Private
const getVideoById = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, error: 'Video not found' });
        }
        if (video.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        res.status(200).json({ success: true, data: video });
    } catch (err) {
        next(err);
    }
};

// @desc    Upload a video for a project
// @route   POST /api/projects/:projectId/videos
// @access  Private
const uploadVideo = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.projectId);
        if (!project || project.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload a video file' });
        }
        
        const { title, description } = req.body;
        const video = await Video.create({
            user: req.user.id,
            project: req.params.projectId,
            title,
            description,
            videoUrl: req.file.path
        });

        res.status(201).json({ success: true, data: video });
    } catch (err) {
        next(err);
    }
};

// @desc    Update a video
// @route   PUT /api/videos/:id
// @access  Private
const updateVideo = async (req, res, next) => {
    try {
        let video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, error: 'Video not found' });
        }
        if (video.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        video = await Video.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: video });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete a video
// @route   DELETE /api/videos/:id
// @access  Private
const deleteVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, error: 'Video not found' });
        }
        if (video.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }
        
        // You can add logic here to delete the physical file `fs.unlink(video.videoUrl)`

        await video.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getVideosForProject,
    getVideoById,
    uploadVideo,
    updateVideo,
    deleteVideo
};