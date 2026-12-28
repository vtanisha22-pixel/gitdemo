const mongoose = require("mongoose");
const User = require("./models/user.js");

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/WanderLust");
    const [username, password] = process.argv.slice(2);
    const user = await User.findOne({ username });

    if (!user || !password) {
        const users = await User.find({});
        console.log("Saare username:", users.map((u) => u.username));
    } else {
        await user.setPassword(password);
        await user.save();
        console.log("Password badal gaya:", username);
    }
    await mongoose.disconnect();
}

main().catch(console.log);
