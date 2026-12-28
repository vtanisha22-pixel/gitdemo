const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const { isLoggedIn, isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

const validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        throw new ExpressError(400, error.details.map((el) => el.message).join(","));
    }
    next();
};

router
    .route("/")
    .post(isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

router
    .route("/:reviewId")
    .delete(isLoggedIn, wrapAsync(isReviewAuthor), wrapAsync(reviewController.deleteReview));

module.exports = router;