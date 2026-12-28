const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const User = require("./models/user.js");

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/WanderLust");
    const user = await User.findOne({ username: process.argv[2] });
    if (!user) {
        const users = await User.find({});
        console.log("Saare username:", users.map((u) => u.username));
    } else {
        const result = await Listing.updateMany({}, { owner: user._id });
        console.log("Updated:", result.modifiedCount);
    }
    await mongoose.disconnect();
}

main().catch(console.log);
