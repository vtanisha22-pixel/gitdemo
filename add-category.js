const mongoose = require("mongoose");
const Listing = require("./models/listing.js");

const categories = ["Bed & breakfasts", "Camping", "Castles", "Top of the world", "Arctic", "Vineyards", "Domes", "Design", "A-frames"];

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/WanderLust");
    const listings = await Listing.find({ category: { $in: [null, ""] } });

    for (let i = 0; i < listings.length; i++) {
        await Listing.updateOne({ _id: listings[i]._id }, { category: categories[i % categories.length] });
    }

    console.log("Updated:", listings.length);
    await mongoose.disconnect();
}

main().catch(console.log);
