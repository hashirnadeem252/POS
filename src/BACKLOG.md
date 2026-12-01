# Backlog — Deferred Items

## Password reset email deployment
- **Status:** Partially complete
- [x] Password-reset database security script created
- [x] Password-reset stored procedures updated
- [ ] Configure a Resend account for the production or staging environment
- [ ] Verify the Resend sender domain and from-address
- [ ] Configure `Resend__ApiKey`, `Resend__FromEmail`, `PasswordReset__FrontendBaseUrl`, and `VITE_API_BASE_URL` outside source control
- [ ] Deploy the Resend email sender and test an end-to-end password-reset email
- [ ] Test expired, reused, and invalid reset links
- [ ] Implement signup email verification before public launch
- [ ] Send a verification email after account signup
- [ ] Add a verification-token expiry and one-time-use flow
- [ ] Prevent unverified accounts from using password reset until email ownership is verified
- [ ] Use HTTPS for the production frontend and verified Resend sender domain
- Never put provider credentials or reset tokens in application logs or source control