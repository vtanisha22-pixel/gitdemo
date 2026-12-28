const express = require("express");
const router = express.Router();
const multer = require("multer");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { listingSchema } = require("../schema.js");
const { isLoggedIn } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const { uploadToCloudinary } = require("../cloudconfig.js");

const upload = multer({ storage: multer.memoryStorage() });

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const message = error.details.map((el) => el.message).join(",");
        console.log("VALIDATION ERROR:", message);
        throw new ExpressError(400, message);
    }
    next();
};

const isOwner = async(req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }
    if (!listing.owner || !listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

const uploadImage = (req, res, next) => {
    console.log("STEP 1: upload shuru");
    upload.single("listing[image]")(req, res, async(err) => {
        if (err) return next(err);
        try {
            if (req.file) {
                console.log("File mili, size:", req.file.size);
                const result = await uploadToCloudinary(req.file.buffer);
                req.file.path = result.secure_url;
                req.file.filename = result.public_id;
            }
            console.log("STEP 2: upload ho gaya");
            next();
        } catch (e) {
            console.log("UPLOAD ERROR:", e);
            next(e);
        }
    });
};

router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, uploadImage, validateListing, wrapAsync(listingController.createListing));

router.get("/new", isLoggedIn, wrapAsync(listingController.renderNewform));

router
    .route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(
        isLoggedIn,
        wrapAsync(isOwner),
        uploadImage,
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    .delete(isLoggedIn, wrapAsync(isOwner), wrapAsync(listingController.deleteListing));

router.get("/:id/edit", isLoggedIn, wrapAsync(isOwner), wrapAsync(listingController.editListing));

module.exports = router;