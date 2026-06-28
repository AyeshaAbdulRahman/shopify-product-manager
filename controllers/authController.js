/**
 * controllers/authController.js
 * -----------------------------------------------------------------------
 * Pure REST API controller for authentication. Always responds with the
 * project's standard JSON shape: { success, message, data | errors }.
 * The server-rendered EJS dashboard talks to these endpoints from
 * public/js/main.js using fetch(); see routes/viewRoutes.js for the
 * page-rendering routes themselves.
 * -----------------------------------------------------------------------
 */

const { authService } = require('../services/authService');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');
const jwtConfig = require('../config/jwt');

/**
 * Set the JWT as an httpOnly cookie so server-rendered pages (which can't
 * read an Authorization header) stay authenticated across navigations.
 */
function setTokenCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: jwtConfig.cookieExpiresInDays * 24 * 60 * 60 * 1000,
  });
}

const authController = {
  /**
   * POST /api/auth/signup
   * Registers a new user, issues a JWT, and returns both.
   */
  async signup(req, res, next) {
    try {
      const { name, email, password, role } = req.body;
      const { user, token } = await authService.signup({ name, email, password, role });
      setTokenCookie(res, token);
      return sendSuccess(res, HTTP_STATUS.CREATED, 'Account created successfully.', { user, token });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * POST /api/auth/login
   * Authenticates a user and issues a JWT.
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { user, token } = await authService.login({ email, password });
      setTokenCookie(res, token);
      return sendSuccess(res, HTTP_STATUS.OK, 'Login successful.', { user, token });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * POST /api/auth/logout
   * Clears the auth cookie. JWTs are stateless, so logout is enforced
   * by discarding the token client-side / clearing the cookie here.
   */
  logout(req, res) {
    res.clearCookie('token');
    return sendSuccess(res, HTTP_STATUS.OK, 'Logged out successfully.');
  },

  /**
   * POST /api/auth/reset-password
   * Two modes on one endpoint:
   *   - Body has { email } only           -> request a reset token.
   *   - Body has { token, newPassword }    -> complete the reset.
   */
  async resetPassword(req, res, next) {
    try {
      const { email, token, newPassword } = req.body;

      if (token && newPassword) {
        await authService.resetPassword({ token, newPassword });
        return sendSuccess(res, HTTP_STATUS.OK, 'Password has been reset successfully.');
      }

      if (email) {
        const resetToken = await authService.requestPasswordReset(email);
        // NOTE: In a real production system this token would be emailed
        // to the user rather than returned in the response. It is
        // returned here so the full flow is testable without configuring
        // a mail provider for this assessment/demo.
        return sendSuccess(res, HTTP_STATUS.OK, 'If that email exists, a reset token has been generated.', {
          resetToken,
        });
      }

      const err = new Error('Provide either an email to request a reset, or a token + newPassword to complete one.');
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      return next(err);
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = authController;
module.exports.setTokenCookie = setTokenCookie;
