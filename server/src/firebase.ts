// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import admin from 'firebase-admin';
import { type ServiceAccount} from 'firebase-admin/app';
import {Buffer} from "buffer";

const privateKey = process.env.SERVER_FIREBASE_CREDS_PRIVATE_KEY ? Buffer.from(process.env.SERVER_FIREBASE_CREDS_PRIVATE_KEY, 'base64').toString().replace(/\\n/g, '\n') : undefined;

const serviceAccount: ServiceAccount = {
    type: process.env.SERVER_FIREBASE_CREDS_TYPE,
    projectId: process.env.SERVER_FIREBASE_CREDS_PROJECT_ID,
    privateKeyId: process.env.SERVER_FIREBASE_CREDS_PRIVATE_KEY_ID,
    privateKey,
    clientEmail: process.env.SERVER_FIREBASE_CREDS_CLIENT_EMAIL,
    clientId: process.env.SERVER_FIREBASE_CREDS_CLIENT_ID,
    authUri: process.env.SERVER_FIREBASE_CREDS_AUTH_URI,
    tokenUri: process.env.SERVER_FIREBASE_CREDS_TOKEN_URI,
    authProviderX509CertUrl: process.env.SERVER_FIREBASE_CREDS_AUTH_PROVIDER_X509_CERT_URL,
    clientX509CertUrl: process.env.SERVER_FIREBASE_CREDS_CLIENT_X509_CERT_URL,
    universeDomain: process.env.SERVER_FIREBASE_CREDS_UNIVERSE_DOMAIN
} as ServiceAccount;


if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    }); // uses ADC on Cloud Run
}
export const db = admin.firestore();

