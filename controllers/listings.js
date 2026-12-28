const Listing = require("../models/listing.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const geocodingClient = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });

module.exports.index = async(req, res) => {
    const { category, max, where } = req.query;
    const filter = {};

    if (category) filter.category = String(category);
    if (Number(max) > 0) filter.price = { $lte: Number(max) };
    if (where) {
        const safe = String(where).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(safe, "i");
        filter.$or = [{ title: regex }, { location: regex }, { country: regex }];
    }

    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { allListings });
};
module.exports.renderNewform = async(req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async(req, res) => {
    const listing = await Listing.findById(req.params.id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

// module.exports.createListing = async(req, res) => {
//     const newListing = new Listing(req.body.listing);
//     newListing.owner = req.user._id;
//     if (req.file) {
//         newListing.image = { url: req.file.path, filename: req.file.filename };
//     }
//     await newListing.save();
//     req.flash("success", "New Listing Created");
//     res.redirect("/listings");
// };
module.exports.createListing = async(req, res) => {
    const response = await geocodingClient
        .forwardGeocode({
            query: `${req.body.listing.location}, ${req.body.listing.country}`,
            limit: 1,
        })
        .send();

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    if (req.file) {
        newListing.image = { url: req.file.path, filename: req.file.filename };
    }
    if (response.body.features.length) {
        newListing.geometry = response.body.features[0].geometry;
    }

    const saved = await newListing.save();
    console.log("Coordinates:", saved.geometry.coordinates);

    req.flash("success", "New Listing Created");
    res.redirect("/listings");
};
module.exports.editListing = async(req, res) => {
    const listing = await Listing.findById(req.params.id);
    res.render("listings/edit.ejs", { listing });
};

module.exports.updateListing = async(req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, {...req.body.listing });
    if (req.file) {
        listing.image = { url: req.file.path, filename: req.file.filename };
        await listing.save();
    }
    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async(req, res) => {
    await Listing.findByIdAndDelete(req.params.id);
    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
};