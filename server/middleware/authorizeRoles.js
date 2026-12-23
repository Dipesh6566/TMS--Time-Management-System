export const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        // 1. Check whether user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Please log in first!"
            });
        }


        // 2. Check whether user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action!"
            });
        }


        // 3. Allow request to continue
        next();

    };

};