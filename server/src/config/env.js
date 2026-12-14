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

export const configs={
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    MONGO_URI: process.env.MONGO_URI,
    CLIENT_URL: process.env.CLIENT_URLS,
    JWT_SECRET: process.env.JWT_SECRET,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRE_IN: process.env.ACCESS_TOKEN_EXPIRE_IN,
    REFRESH_TOKEN_EXPIRE_IN: process.env.REFRESH_TOKEN_EXPIRE_IN

}