import ImageKit from 'imagekit';
import { configs } from './env.js';

const imagekit = new ImageKit({
    publicKey: configs.IMAGEKIT_PUBLIC_KEY,
    privateKey: configs.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: configs.IMAGEKIT_URL_ENDPOINT
});

export default imagekit;