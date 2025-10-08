const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

module.exports = function(passport) {
    //Google Strategy 
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
        const newUser = {
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
        };
        try {
            // find user by googleId
            let user = await User.findOne({ googleId: profile.id });
            if (user) {
                done(null, user);
            } else {
                user = await User.create(newUser);
                done(null, user);
            }   

        } catch (err) {
            console.error(err);
            done(err, null);
        }

    }));
    passport.use(
        new GitHubStrategy(
            {
                clientID: process.env.GITHUB_CLIENT_ID,
                clientSecret: process.env.GITHUB_CLIENT_SECRET,
                callbackURL: '/api/auth/github/callback'
            },
        async (accessToken, refreshToken, profile, done) => {
            const newUser = {
                githubId: profile.id,
                name: profile.displayName || profile.username,
                // GitHub emails can be null, handle this case
                email: profile.emails && profile.emails[0] ? profile.emails[0].value : null,
            };

            try {
                let user = await User.findOne({ githubId: profile.id });
                if (user) {
                    return done(null, user);
                }
                
                // If email exists, link accounts
                if (newUser.email) {
                    user = await User.findOne({ email: newUser.email });
                    if (user) {
                        user.githubId = profile.id;
                        await user.save();
                        return done(null, user);
                    }
                }

                // Create new user if no match
                user = await User.create(newUser);
                done(null, user);
            } catch (err) {
                console.error(err);
                done(err, null);
            }
        }
    )
  );
};
