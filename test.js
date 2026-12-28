require("dotenv").config();
const { cloudinary } = require("./cloudconfig.js");

cloudinary.v2.uploader
    .upload("test.jpg", { folder: "major_project_DEV", timeout: 30000 })
    .then((res) => console.log("Upload OK:", res.secure_url))
    .catch((err) => console.log("Upload Error:", err));