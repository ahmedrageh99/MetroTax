exports.handler = async (event) => {
  try {
    const { payload } = JSON.parse(event.body);

    if (!payload || payload.form_name !== "consultation") {
      return { statusCode: 200, body: "Skipped" };
    }

    const data = payload.data || {};
    const email = String(data.email || "").trim();

    if (
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
      email.length > 254 ||
      data["bot-field"]
    ) {
      return { statusCode: 200, body: "Skipped" };
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return { statusCode: 500, body: "Missing configuration" };
    }

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    };

    if (payload.id) {
      headers["Idempotency-Key"] = `consultation-${payload.id}`;
    }

    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          from: "Metro Tax & Community Services <info@metrotaxmn.com>",
          to: [email],
          reply_to: "info@metrotaxmn.com",
          subject: "Consultation Request Received | Metro Tax",
          html: `
          <div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#333;border:1px solid #ddd;">
            <div style="background:#10243e;color:white;padding:25px;text-align:center;">
              <h2>METRO TAX</h2>
              <p style="color:#e5bd62;">&amp; COMMUNITY SERVICES LLC</p>
            </div>

            <div style="padding:25px;">
              <h2 style="color:#10243e;">Thank You for Contacting Us!</h2>

              <p>Dear Valued Customer,</p>

              <p>Thank you for choosing Metro Tax &amp; Community Services LLC.</p>

              <p>We have received your consultation request. Our team will review your inquiry and contact you during our regular business hours.</p>

              <p>Please note that this message confirms receipt of your request, not a confirmed appointment.</p>

              <h3>Business Hours</h3>
              <p>
                Monday - Thursday: 9:30 AM - 8:00 PM<br>
                Friday: 2:00 PM - 8:00 PM<br>
                Saturday: 9:30 AM - 8:00 PM<br>
                Sunday: Closed<br>
                Central Time
              </p>

              <h3>Contact Information</h3>
              <p>
                Phone: (763) 228-9541<br>
                Email: info@metrotaxmn.com<br>
                Website: <a href="https://metrotaxmn.com">metrotaxmn.com</a><br>
                Minneapolis, Minnesota
              </p>

              <div style="background:#f5f5f5;padding:15px;border-left:4px solid #d4af37;">
                <strong>Privacy &amp; Security Notice</strong>
                <p>Please do not send Social Security numbers, tax documents, banking information, passwords, or other sensitive personal information by email.</p>
              </div>

              <p>We look forward to serving you.</p>

              <p>Best regards,<br>
              <strong>Metro Tax &amp; Community Services LLC</strong></p>
            </div>

            <div style="background:#10243e;color:white;padding:15px;text-align:center;font-size:12px;">
              Professional Service. Community Commitment.
              <br><br>
              This is an automated confirmation email.
            </div>
          </div>
          `
        })
      }
    );

    if (!response.ok) {
      console.error("Resend delivery error:", response.status);
      return { statusCode: 502, body: "Email delivery failed" };
    }

    console.log("Confirmation email accepted by Resend");

    return {
      statusCode: 200,
      body: "Confirmation email accepted"
    };

  } catch (error) {
    console.error("Confirmation function failed");
    return {
      statusCode: 500,
      body: "Internal server error"
    };
  }
};
