const cloudinary = require("cloudinary");

cloudinary.v2.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

const uploadToCloudinary = (buffer) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.v2.uploader.upload_stream({
                folder: "major_project_DEV",
                allowed_formats: ["png", "jpg", "jpeg"],
                timeout: 60000,
            },
            (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(buffer);
    });

module.exports = { cloudinary, uploadToCloudinary };