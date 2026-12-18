import emailjs from '@emailjs/browser';

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || '';
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || '';
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '';

export const isEmailJSConfigured = Boolean(
  serviceId &&
    templateId &&
    publicKey &&
    !serviceId.includes('your-emailjs') &&
    !templateId.includes('your-emailjs') &&
    !publicKey.includes('your-emailjs')
);

/**
 * Send an inquiry notification via EmailJS free tier.
 * Never throws ungracefully to block DB persistence — caller handles email status separately.
 */
export async function sendInquiryNotification({
  client_name,
  email,
  project_type,
  budget,
  message,
}) {
  if (!isEmailJSConfigured) {
    return {
      sent: false,
      skipped: true,
      reason: 'EmailJS environment variables are not configured.',
    };
  }

  try {
    const response = await emailjs.send(
      serviceId,
      templateId,
      {
        from_name: client_name,
        from_email: email,
        reply_to: email,
        project_type,
        budget,
        message,
        brand_name: 'PRANAY EDITS',
      },
      { publicKey }
    );

    return {
      sent: response.status >= 200 && response.status < 300,
      skipped: false,
      status: response.status,
    };
  } catch (error) {
    return {
      sent: false,
      skipped: false,
      reason: error?.text || error?.message || 'Email delivery failed.',
    };
  }
}
