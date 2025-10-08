const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true
    },
    description: {
        type: String
    },
    videoUrl: {
        type: String,
        required: [true, 'Video path is required']
    },
    thumbnailUrl: {
        type: String
    },
    youtubeVideoId: {
        type: String
    },
    status: {
        type: String,
        enum: ['pending', 'uploading', 'processing', 'uploaded', 'failed'],
        default: 'pending'
    }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            delete ret.__v;
        }
    }
});

module.exports = mongoose.model('Video', VideoSchema);