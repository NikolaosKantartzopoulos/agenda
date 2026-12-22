import { translate as tr } from '@/i18n/translate';
export default function getSignupErrorMessage(error: any): string {
    if (!error?.message) return tr("Signup failed. Please try again.");
    if (error.message.includes("username")) {
        if (error.message.includes("must not be blank")) return tr("Username is required.");
        if (error.message.includes("size must be")) return tr("Username must be at most 32 characters.");
    }
    if (error.message.includes("password")) {
        if (error.message.includes("must not be blank")) return tr("Password is required.");
        if (error.message.includes("size must be between")) return tr("Password must be between 8 and 16 characters.");
    }
    if (error.message.includes("displayName")) {
        if (error.message.includes("size must be")) return tr("Display name must be at most 80 characters.");
    }
    if (error.message.includes("email")) {
        if (error.message.includes("must not be blank")) return tr("Email is required.");
        if (error.message.includes("must be a well-formed email address")) return tr("Please enter a valid email address.");
        if (error.message.includes("size must be")) return tr("Email must be at most 254 characters.");
    }
    if (error.message.includes("timezone")) {
        if (error.message.includes("must not be blank")) return tr("Timezone is required.");
        if (error.message.includes(tr("Invalid timezone"))) return tr("Please select a valid timezone.");
    }
    if (error.message.includes("auth_username_exists")) {
        return tr("An account with this username already exists.");
    }
    if (error.message.includes("auth_email_exists")) {
        return tr("An account with this email already exists.");
    }
    return tr("Signup failed. Please check your details and try again.");
}
