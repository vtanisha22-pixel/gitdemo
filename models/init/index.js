const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const initData = require("./data.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/Nestora";

async function initDB() {
    const owner = await User.findOne({});
    if (!owner) {
        console.log("Koi user nahi mila. Pehle website par signup karo.");
        return;
    }

    await Listing.deleteMany({});
    const data = initData.data.map((obj) => ({...obj, owner: owner._id }));
    await Listing.insertMany(data);

    console.log("Seed done. Count:", await Listing.countDocuments());
}

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to db");
    await initDB();
    await mongoose.disconnect();
}

main().catch((err) => console.log(err));