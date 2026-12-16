
import {
    SESClient,
    SendEmailCommand,
    VerifyEmailIdentityCommand,
    GetIdentityVerificationAttributesCommand,
} from "@aws-sdk/client-ses";

const sesClient = new SESClient({
    region: process.env.AWS_REGION,
});

export async function sendEmail(
    to: string,
    subject: string,
    body: string
): Promise<void> {

    const command = new SendEmailCommand({
        Source: process.env.SES_FROM_EMAIL,

        Destination: {
            ToAddresses: [to],
        },

        Message: {
            Subject: {
                Data: subject,
                Charset: "UTF-8",
            },
            Body: {
                Text: {
                    Data: body,
                    Charset: "UTF-8",
                },
            },
        },
    });

    await sesClient.send(command);
}

export async function requestEmailVerification(
    email: string
): Promise<void> {

    const command = new VerifyEmailIdentityCommand({
        EmailAddress: email,
    });

    await sesClient.send(command);
}

export async function checkEmailVerification(
    email: string
): Promise<boolean> {

    const command = new GetIdentityVerificationAttributesCommand({
        Identities: [email],
    });

    const response = await sesClient.send(command);

    return response.VerificationAttributes?.[email]
        ?.VerificationStatus === "Success";
}
