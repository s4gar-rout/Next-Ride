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


export const configs={
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    MONGO_URI: process.env.MONGO_URI,
    CLIENT_URL: process.env.CLIENT_URLS
}