import dotenv from 'dotenv';
dotenv.config();


if (!process.env.PORT) {
    throw new Error("PORT is not defined in enviroment varriables")
}
if(!process.env.NODE_ENV){
    throw new Error("NODE_ENV is not defined in enviroment varriables")
}
if(!process.env.MONGO_URI){
    throw new Error("MONGO_URI is not defined in enviroment varriables")
}
if(!process.env.CLIENT_URLS){
    throw new Error("CLIENT_URL is not defined in enviroment varriables")
}
if (!process.env.JWT_SECRET){
    throw new Error("JWT_SECRET is not defined in enviroment varriables")
}

if(!process.env.ACCESS_TOKEN_SECRET){
    throw new Error("ACCESS_TOKEN_SECRET is not defined in enviroment varriables")
}

if(!process.env.REFRESH_TOKEN_SECRET){
    throw new Error("REFRESH_TOKEN_SECRET is not defined in enviroment varriables")
}

if(!process.env.ACCESS_TOKEN_EXPIRE_IN){
    throw new Error("ACCESS_TOKEN_EXPIRE_IN is not defined in enviroment varriables")
}

if(!process.env.REFRESH_TOKEN_EXPIRE_IN){
    throw new Error("REFRESH_TOKEN_EXPIRE_IN is not defined in enviroment varriables")
}

if (!process.env.IMAGEKIT_PUBLIC_KEY){
        throw new Error("IMAGEKIT_API_KEY is not defined in enviroment varriables")
    }
    if (!process.env.IMAGEKIT_PRIVATE_KEY){
        throw new Error("IMAGEKIT_PRIVATE_KEY is not defined in enviroment varriables")
    }
if (!process.env.IMAGEKIT_URL_ENDPOINT) {
    throw new Error("IMAGEKIT_URL_ENDPOINT is not defined in enviroment varriables")
}

if (!process.env.BREVO_API_KEY){
    throw new Error("BREVO_API_KEY is not defined in enviroment varriables")
}

if(!process.env.BREVO_EMAIL){    
    throw new Error("BREVO_SENDER_EMAIL is not defined in enviroment varriables")
}
if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not defined in environment variables");
}

export const configs={
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    MONGO_URI: process.env.MONGO_URI,
    CLIENT_URL: process.env.CLIENT_URLS,
    JWT_SECRET: process.env.JWT_SECRET,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRE_IN: process.env.ACCESS_TOKEN_EXPIRE_IN,
    REFRESH_TOKEN_EXPIRE_IN: process.env.REFRESH_TOKEN_EXPIRE_IN,
    IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY,
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
    IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT,
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    BREVO_EMAIL: process.env.BREVO_EMAIL,
    REDIS_URL: process.env.REDIS_URL
}